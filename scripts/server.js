
import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is missing from .env");
}

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

app.use(express.json({ limit: "30kb" }));
app.use(express.static("public"));

app.use("/api/chat", rateLimit({
    windowMs: 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false
}));

app.post("/api/chat", async (req, res) => {
    try {
        const { messages } = req.body;

        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({
                error: "Please send a message."
            });
        }

        // Keep only the latest conversation messages.
        const history = messages.slice(-20);

        const validMessages = history.every(message =>
            message &&
            ["user", "assistant"].includes(message.role) &&
            typeof message.content === "string" &&
            message.content.trim().length > 0 &&
            message.content.length <= 10000
        );

        if (!validMessages || history.at(-1).role !== "user") {
            return res.status(400).json({
                error: "Invalid conversation messages."
            });
        }

        const response = await openai.responses.create({
            model: "gpt-6.3-astra",

            instructions: `
                You are a helpful AI assistant on a website.
                Answer clearly, naturally and accurately.
                Be friendly and helpful.
            `,

            input: history.map(message => ({
                role: message.role,
                content: message.content
            })),

            max_output_tokens: 1000
        });

        res.json({
            reply: response.output_text
        });

    } catch (error) {
        console.error("OpenAI request failed:", error.message);

        res.status(500).json({
            error: "The AI could not respond. Please try again."
        });
    }
});

app.listen(PORT, () => {
    console.log(`AI chatbot running at http://localhost:${PORT}`);
});
