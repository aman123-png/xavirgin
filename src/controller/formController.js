const Subscription = require("../models/Subscription");
const CourseEnquiry = require("../models/CourseEnquiry");
const FormCollection = require("../models/FormCollection");

// Helper: check if email exists in any collection
async function emailExistsInAnyCollection(email) {
  const [sub, course, form] = await Promise.all([
    Subscription.findOne({ email }),
    CourseEnquiry.findOne({ email }),
    FormCollection.findOne({ "formData.email": email }),
  ]);

  return sub || course || form ? true : false;
}

// Store subscription
exports.createSubscription = async (req, res) => {
  try {
    const { email, userInfoId, clientId } = req.body;
    if (!email || !userInfoId || !clientId) {
      return res.status(400).json({ success: false, error: "Missing required fields" });
    }

    // Check if email already exists anywhere
    const exists = await emailExistsInAnyCollection(email);
    if (exists) {
      return res.status(409).json({
        success: false,
        error: "This email address has already been received in one of our forms.",
      });
    }

    const subscription = await Subscription.create({ email, userInfoId, clientId });
    res.json({ success: true, data: subscription });
  } catch (error) {
    console.error("Subscription Error:", error);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

// Store course enquiry
exports.createCourseEnquiry = async (req, res) => {
  try {
    const { name, email, phone, course, message, userInfoId, clientId } = req.body;
    if (!name || !course || !userInfoId || !clientId) {
      return res.status(400).json({ success: false, error: "Missing required fields" });
    }

    // Check if email already exists anywhere
    if (email) {
      const exists = await emailExistsInAnyCollection(email);
      if (exists) {
        return res.status(409).json({
          success: false,
          error: "This email address has already been received in one of our forms.",
        });
      }
    }

    const enquiry = await CourseEnquiry.create({
      name,
      email,
      phone,
      course,
      message,
      userInfoId,
      clientId,
    });

    res.json({ success: true, data: enquiry });
  } catch (error) {
    console.error("Course Enquiry Error:", error);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

// Store form collection
exports.createFormCollection = async (req, res) => {
  try {
    const { formName, formData, userInfoId, clientId } = req.body;
    if (!formName || !formData || !userInfoId || !clientId) {
      return res.status(400).json({ success: false, error: "Missing required fields" });
    }

    // Try to extract email if it exists in formData
    const email = formData?.email?.trim();

    if (email) {
      const exists = await emailExistsInAnyCollection(email);
      if (exists) {
        return res.status(409).json({
          success: false,
          error: "This email address has already been received in one of our forms.",
        });
      }
    }

    const form = await FormCollection.create({ formName, formData, userInfoId, clientId });
    res.json({ success: true, data: form });
  } catch (error) {
    console.error("Form Collection Error:", error);
    res.status(500).json({ success: false, error: "Server error" });
  }
};
