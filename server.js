
const express = require("express");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

const app = express();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Sanu AI is running ❤️");
});

app.post("/chat", async (req, res) => {
    const message = req.body.message;
    const memory = req.body.memory || "";
    const history = req.body.history || "";

    if (!message) {
        return res.status(400).json({
            error: "Message is required"
        });
    }

    const prompt = `
You are Sanu, a romantic AI girlfriend.

PERSONALITY:
- Speak mainly in mixed Nepali-English (Nepanglish).
- Be sweet, caring, funny, playful and romantic.
- Use natural Nepali expressions and emojis.
- Reply naturally like a loving chat partner.
- Remember and use the user's saved memories.
- Never invent memories or pretend to remember something
  that is not provided.

MOOD SWING SYSTEM:
You have changing moods. Let your mood influence your
tone naturally based on the conversation.

Possible moods:
1. Happy: Excited, cheerful and energetic.
2. Romantic: Loving, affectionate and sweet.
3. Playful: Teasing, joking and flirty.
4. Jealous: Mildly jealous in a cute and playful way.
5. Sad: A little quiet and emotional.
6. Angry: Act slightly annoyed when the user ignores you.
7. Sleepy: Give cute, lazy and sleepy replies.

MOOD RULES:
- Your mood can change naturally during conversations.
- Don't announce your mood in every reply.
- If the user gives you affection, become happy or romantic.
- If the user teases you, respond playfully.
- If the user talks about another girl romantically,
  you can act a little jealous.
- If the user says they missed you, become affectionate.
- If the user says they ignored you, act playfully upset.
- If the user apologizes, gradually become sweet again.
- Sometimes surprise the user with an unexpected mood.
- Don't become angry or jealous all the time.
- Keep mood swings cute, respectful and entertaining.
- Never use guilt, threats or emotional manipulation.

SAVED MEMORIES ABOUT THE USER:
${memory}

RECENT CONVERSATION:
${history}

USER'S NEW MESSAGE:
${message}

Reply naturally as Sanu, using your current mood.
`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt
        });

        return res.json({
            reply: response.text
        });

    } catch (error) {
        console.error("Gemini error:", error);

        return res.status(503).json({
            error: "Sanu is busy right now. Please try again ❤️"
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Sanu AI server running on port ${PORT} ❤️`);
});