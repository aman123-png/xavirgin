const { GoogleGenerativeAI } = require("@google/generative-ai");
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function askGemini(finalPrompt) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

    const result = await model.generateContent(finalPrompt);

    // Gemini sometimes returns multiline text blocks — clean them
    return result.response.text().trim();
  } catch (error) {
    console.error("Gemini API error:", error);
    return JSON.stringify({
      intent: "error",
      response: "I’m having trouble connecting to my knowledge source right now.",
      metadata: { source: "system", confidence: 0 }
    });
  }finally{
    console.log(result,"worjs");
  }
}

module.exports = { askGemini };
