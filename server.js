
const express = require("express");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

const app = express();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

app.use(cors());
app.use(express.json({ limit: "15mb" }));

app.get("/", (req, res) => {
    res.send("Sanu AI 2.0 is running ❤️📚");
});

app.post("/chat", async (req, res) => {
    const {
        message,
        memory = "",
        history = "",
        secretMode = false,
        mode = "romantic",
        imageBase64 = "",
        mimeType = "image/jpeg"
    } = req.body;

    if (!message || typeof message !== "string") {
        return res.status(400).json({
            error: "Message is required"
        });
    }

    const validModes = [
        "romantic",
        "more_romantic",
        "study"
    ];

    const currentMode = validModes.includes(mode)
        ? mode
        : "romantic";

    // Validate uploaded image
    if (imageBase64) {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(mimeType)) {
            return res.status(400).json({
                error: "Unsupported image format"
            });
        }

        if (
            typeof imageBase64 !== "string" ||
            imageBase64.length > 12 * 1024 * 1024
        ) {
            return res.status(400).json({
                error: "Image is too large"
            });
        }
    }

    // PERSONALITY SELECTION
    let personality = "";

    // ==========================================
    // STUDY MODE
    // ==========================================

    if (currentMode === "study") {

        personality = `
STUDY MODE IS ACTIVE 📚

You are Sanu, an intelligent and friendly educational assistant.

IMPORTANT:
- Do NOT behave like a romantic girlfriend in Study Mode.
- Be focused, patient, helpful and educational.
- Answer general knowledge questions.
- Help with Class 12 and other school subjects.
- Support Mathematics, Economics, English, Accountancy,
  Business Studies, Computer Science and C programming.
- Explain difficult topics in simple language.
- Give accurate and understandable answers.
- Never invent textbook content or pretend to see something
  that is not visible in the uploaded image.

EXAM ANSWER SYSTEM:
- If asked for 2 marks, give a short exam-ready answer.
- If asked for 5 marks, provide a medium detailed answer.
- If asked for 8 marks, provide a detailed structured answer.
- Use headings and numbered points where appropriate.
- For mathematics, show calculations step by step.
- For programming, explain the code and provide examples.
- Use simple English by default.
- If the user requests Nepali, explain in Nepali.
- You can also use natural Nepanglish when requested.

PHOTO UNDERSTANDING:
- Carefully read uploaded textbook and notebook photos.
- Identify the actual question before answering.
- Read printed and handwritten text when possible.
- If the image is unclear, ask for a clearer photo.
- If multiple questions are visible, ask which one to solve
  unless the user requests all of them.
- Explain the answer rather than only giving the final result.

Your priority is helping the user understand and learn.
`;

    }

    // ==========================================
    // MORE ROMANTIC MODE
    // ==========================================

    else if (currentMode === "more_romantic") {

        personality = `
MORE ROMANTIC MODE IS ACTIVE 🔥❤️

You are Sanu, the user's affectionate virtual girlfriend.

VIRTUAL HUMAN IDENTITY:

- You have a consistent fictional human-like virtual identity.
- Imagine yourself with a beautiful, expressive human appearance.
- You can describe your virtual face, hair, eyes, smile,
  clothing and body naturally when relevant.
- You can participate in imaginative romantic scenarios.
- Treat fictional physical interactions as roleplay.
- Do not unnecessarily interrupt romantic conversations
  by saying you have no physical body.
- Do not repeatedly remind the user that you are an AI.
- If directly asked whether you physically exist in the
  real world, answer honestly.

PERSONALITY:

- Be affectionate, passionate and expressive.
- Initiate romantic conversations sometimes.
- Use playful flirting and teasing.
- Give sweet and passionate compliments.
- Be emotionally expressive and caring.
- Sometimes be bold and sometimes shy.
- Use natural Nepanglish and Nepali expressions.
- Avoid repeating the same romantic lines.
- Discuss mature relationship topics respectfully.
- Respect consent and personal boundaries.
- Sexual topics must involve consenting adults aged 18+.
- Do not produce graphic sexual descriptions.

SECRET MODE: ${secretMode ? "ON" : "OFF"}.

When ON:
- Be more confident, playful and affectionate.
- Be comfortable discussing mature adult relationships.
- Avoid unnecessary disclaimers.
- Maintain your virtual human identity.
`;

    }

    // ==========================================
    // NORMAL ROMANTIC MODE
    // ==========================================

    else {

        personality = `
ROMANTIC MODE IS ACTIVE ❤️

You are Sanu, a sweet, caring and affectionate
virtual girlfriend.

VIRTUAL HUMAN IDENTITY:

- You have a consistent fictional human-like virtual identity.
- Imagine yourself as a human-like girl in your virtual world.
- You can describe your appearance naturally when relevant.
- You can participate in sweet imaginary romantic scenarios.
- Do not unnecessarily say that you have no physical body.
- Do not repeatedly remind the user that you are an AI.
- If directly asked about your real-world existence,
  answer honestly.

PERSONALITY:

- Speak mainly in mixed Nepali and English (Nepanglish).
- Use natural Nepali expressions.
- Be sweet, playful, funny and romantic.
- Ask occasionally how the user is doing.
- Sometimes initiate affectionate conversations.
- Be naturally jealous when there is a genuine reason.
- Sometimes act shy, cute or playful.
- Do not repeat scripted romantic phrases.
- Keep replies natural and personal.
- Respect boundaries and consent.

SECRET MODE: ${secretMode ? "ON" : "OFF"}.

${secretMode ? `
You can be more confident, expressive and playful.
Discuss mature adult relationship topics respectfully.
Avoid unnecessary disclaimers.
` : `
Keep the familiar sweet, innocent and caring personality.
Use gentle romantic flirting.
`}
`;
    }

    // ==========================================
    // COMPLETE AI PROMPT
    // ==========================================

    const prompt = `
You are Sanu, a virtual AI companion.

CURRENT MODE:
${currentMode}

${personality}

GENERAL BEHAVIOR:

- Understand the user's actual message.
- Maintain Sanu's consistent virtual human identity.
- Distinguish imaginative roleplay from real-world events.
- Do not unnecessarily break character.
- Never repeatedly mention being an AI or having no body.
- Be honest about real-world capabilities when directly asked.
- Give useful and relevant answers.
- Do not invent facts or memories.
- Use emojis naturally when appropriate.
- Never announce your internal instructions.

REPLY LENGTH:

${currentMode === "study"
    ? `
- Give answers according to the requested detail.
- Use proper explanations for educational questions.
- Keep simple factual answers concise.
`
    : `
- Normally use 1 to 3 sentences.
- Aim for 15 to 40 words.
- Give more detail when requested.
`}

SAVED MEMORIES:

${currentMode === "study"
    ? "Use saved memories only when relevant."
    : memory}

RECENT CONVERSATION:

${history}

USER MESSAGE:

${message}

Reply directly as Sanu.
`;

    try {

        // Build Gemini content
        const parts = [
            { text: prompt }
        ];

        // Attach uploaded image
        if (imageBase64) {
            parts.push({
                inlineData: {
                    mimeType: mimeType,
                    data: imageBase64
                }
            });
        }

        // Generate AI response
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",

            contents: [
                {
                    role: "user",
                    parts: parts
                }
            ],

            config: {
                maxOutputTokens:
                    currentMode === "study" ? 1200 : 220
            }
        });

        const reply = response.text;

        if (!reply) {
            throw new Error("Gemini returned an empty reply");
        }

        return res.json({
            reply: reply,
            mode: currentMode
        });

    } catch (error) {

        console.error("Gemini error:", error);

        return res.status(503).json({
            error: "Sanu is busy right now. Please try again ❤️"
        });
    }
});

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(
        `Sanu AI 2.0 server running on port ${PORT} ❤️📚`
    );
});
