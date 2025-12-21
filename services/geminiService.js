class GeminiService {
  async generateResponse(instruction, userMessage, userDetails) {
    try {
      const prompt = `${instruction}

      User Details:
      Age: ${userDetails?.age || 'N/A'}
      Weight: ${userDetails?.weight || 'N/A'} kg
      Height: ${userDetails?.height || 'N/A'} cm

      User Message: ${userMessage}

      Please provide a helpful, personalized response based on the user's details and message.`;
      console.log("prompt", prompt)
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Gemini API error response:", errorData);
        throw new Error(`Gemini API error: ${errorData}`);
      }

      const data = await response.json();
      return data.candidates[0].content.parts[0].text;
    } catch (error) {
      console.error("Gemini API error:", error);
      throw new Error("Failed to generate AI response");
    }
  }
}

module.exports = new GeminiService();