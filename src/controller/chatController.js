const { askGemini } = require("../services/geminiService");
const { getContextForMessage } = require("../utils/contextEngine");
const { buildMetaPrompt } = require("../utils/metaPrompt");
const ChatHistory = require("../models/ChatHistory");
const Subscription = require("../models/Subscription");
const CourseEnquiry = require("../models/CourseEnquiry");
const FormCollection = require("../models/FormCollection");
const redis = require("../utils/redisClient"); // your redis instance

// TTL in seconds for user conversation context (e.g., 1 day)
const CONTEXT_TTL = 24 * 60 * 60;
const HISTORY_MAX_LENGTH = 10; // Max number of Q&A turns to keep in Redis list

/**
 * Checks for existing data and modifies the reply if a duplicate is found.
 * @param {string} intent The intent being processed.
 * @param {object} formData The collected data.
 * @param {string} userInfoId The current user ID.
 * @param {string} clientId The current client ID.
 * @param {string} originalResponse The response from Gemini.
 * @returns {Promise<{isDuplicate: boolean, newResponse: string}>}
 */
const checkAndHandleDuplicate = async (intent, formData, userInfoId, clientId, originalResponse) => {
  let isDuplicate = false;
  let newResponse = originalResponse;

  try {
    switch (intent) {
      case "subscribe":
        if (formData.email) {
          const existing = await Subscription.findOne({ email: formData.email });
          if (existing) {
            isDuplicate = true;
            newResponse = `Thanks for your interest, but it looks like the email **${formData.email}** is already subscribed! Is there anything else I can help you with regarding Xavirgin's services?`;
          }
        }
        break;

      case "course_enquiry":
        // Check for an existing enquiry by email or user ID within a short period (e.g., to prevent double submission)
        if (formData.email && formData.course) {
          const existing = await CourseEnquiry.findOne({ 
            email: formData.email, 
            course: formData.course 
          });
          if (existing) {
            isDuplicate = true;
            newResponse = `We have already received your enquiry for the **${formData.course}** course! Our team will reach out to you shortly. Feel free to ask more general questions or check out our project portfolio.`;
          }
        }
        break;
        
      // Add logic for other form_collection types if necessary
    }
  } catch (error) {
    console.error("Duplicate check error:", error);
    // Continue with original response on error
  }

  return { isDuplicate, newResponse };
};


exports.handleChat = async (req, res) => {
  try {
    const { message } = req.body;
    const { userInfoId, clientId } = req;

    if (!message) {
      return res.status(400).json({ success: false, error: "Message required" });
    }

    const userKey = `chat:${userInfoId}`; // Hash for form data
    const historyKey = `chat:${userInfoId}:history`; // List for conversation history

    // 1. Fetch existing context & form_data from Redis
    const stored = await redis.hGetAll(userKey);
    let context = stored.context || "";
    let formData = stored.formData ? JSON.parse(stored.formData) : {};
    let requiredFields = stored.requiredFields ? JSON.parse(stored.requiredFields) : [];

    // 2. Build context and get Gemini reply
    const fullContext = await getContextForMessage(message, userInfoId);
    context = fullContext;

    const finalPrompt = buildMetaPrompt(message, context, formData, requiredFields);
    const reply = await askGemini(finalPrompt);

    // 3. Parse Gemini reply
    let parsedReply;
    try {
      const cleaned = reply.replace(/^```json\s*/, '').replace(/```$/, '');
      parsedReply = JSON.parse(cleaned);
    } catch (err) {
      console.error("Failed to parse Gemini reply:", err.message);
      parsedReply = { intent: "general", response: "Sorry, I couldn't understand that." };
    }

    // 4. Merge form data and update required fields list
    if (parsedReply.form_data) {
      formData = { ...formData, ...parsedReply.form_data };
    }
    requiredFields = parsedReply.requiredFields || [];

    let finalResponse = parsedReply.response;
    let successfulSubmission = false;


    // 5. AUTO-SAVE and VALIDATION LOGIC 
    if (parsedReply.intent) {
      
      const { isDuplicate, newResponse } = await checkAndHandleDuplicate(
        parsedReply.intent, 
        formData, 
        userInfoId, 
        clientId, 
        parsedReply.response
      );

      if (isDuplicate) {
        finalResponse = newResponse;
        // Do not attempt to save or clear form data if it's a duplicate
      } else {
        switch (parsedReply.intent) {
          case "subscribe":
            if (formData.email) {
              await Subscription.create({ email: formData.email, userInfoId, clientId });
              successfulSubmission = true;
            }
            break;

          case "course_enquiry":
            // Required fields: name, email, course (per your schema)
            const courseRequired = formData.name && formData.email && formData.course;
            if (courseRequired) {
              await CourseEnquiry.create({ ...formData, userInfoId, clientId });
              successfulSubmission = true;
            }
            // If not all fields are collected, the prompt must handle asking for the missing data.
            // No action needed here if not successful, as we wait for the next turn.
            break;
            
          case "form_collection":
            // Example for a generic "Business Enquiry" which needs multiple fields
            // Assuming formName is captured in formData if it was an explicit request
            const businessEnquiryRequired = formData.name && formData.email && formData.phone && formData.business_size;

            if (businessEnquiryRequired) {
               // Assuming formName is "BusinessEnquiry" or similar
               const formName = formData.formName || parsedReply.intent; 
               await FormCollection.create({ 
                   formName, 
                   formData, // Save the entire collected object
                   userInfoId, 
                   clientId 
               });
               successfulSubmission = true;
            }
            break;
        }
      }
    }


    // 6. Conditional Form State Reset after successful submission
    if (successfulSubmission) {
        formData = {};
        requiredFields = [];
    }


    // 7. Save Q&A to Redis List for the next message's context retrieval
    const chatEntry = JSON.stringify({
      question: message,
      reply: finalResponse, // Use the potentially modified response
    });
    await redis.lPush(historyKey, chatEntry); // Add to the front
    await redis.lTrim(historyKey, 0, HISTORY_MAX_LENGTH - 1); // Trim to keep the last N turns
    await redis.expire(historyKey, CONTEXT_TTL);

    // 8. Update Redis HASH for form state (clear if successful, maintain if not)
    await redis.hSet(userKey, {
      context: finalResponse, // Store the final response as the last context
      formData: JSON.stringify(formData),
      requiredFields: JSON.stringify(requiredFields),
    });
    await redis.expire(userKey, CONTEXT_TTL);

    // 9. Save chat history (to MongoDB)
    await ChatHistory.create({
      userInfoId,
      clientId,
      question: message,
      reply: finalResponse,
    });

    // 10. Respond with conversational text
    res.json({ success: true, reply: finalResponse });

  } catch (error) {
    console.error("handleChat error:", error);
    res.status(500).json({ success: false, error: "Server error" });
  }
};