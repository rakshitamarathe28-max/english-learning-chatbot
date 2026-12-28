
const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");

const app = express();
const db = new Database("data.db");

app.use(cors());
app.use(express.json());

// =================================
// DATABASE TABLES
// =================================

db.exec(`
CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_message TEXT NOT NULL,
    bot_reply TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic TEXT NOT NULL,
    score INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);

// =================================
// CHATBOT RESPONSE FUNCTION
// =================================

function getReply(message) {
    const text = message.toLowerCase().trim();

    // Greetings
    if (/^(hi|hello|hey)\b/.test(text)) {
        return "Hello! 😊 Welcome to your English Learning Assistant. What would you like to learn today?";
    }

    // Daily conversation
    if (text.includes("daily conversation") || text.includes("conversation")) {
        return "Let's practice daily English! My question is: What do you usually do in the morning? Please answer in English.";
    }

    // Grammar lessons
    if (text.includes("grammar") || text.includes("tense")) {
        return "📚 Grammar Lesson: Simple Present Tense.\n\nWe use it for daily habits and routines.\n\nExample:\nI go to school.\nShe plays cricket.\nThey study English.\n\nRemember: Add 's' or 'es' with he, she and it.";
    }

    // Vocabulary
    if (text.includes("vocabulary") || text.includes("words")) {
        return "📖 Today's 5 English Words:\n\n1. Happy – Feeling good.\n2. Brave – Showing courage.\n3. Honest – Telling the truth.\n4. Improve – To become better.\n5. Beautiful – Very pretty.\n\nTry making sentences using these words!";
    }

    // Sentence correction
    if (text.includes("correct") || text.includes("sentence")) {
        return "✍️ Sentence Practice!\n\nPlease type an English sentence. I will help you practice. For example: 'She go to school.'";
    }

    // Quiz
    if (text.includes("quiz")) {
        return "📝 English Quiz!\n\nChoose the correct sentence:\n\nA) She go to school.\nB) She goes to school.\n\nType A or B to answer!";
    }

    // Speaking practice
    if (text.includes("speaking")) {
        return "🎤 Speaking Practice!\n\nToday's topic is: Introduce Yourself.\n\nTry writing 3 sentences about your name, education and hobbies. I will suggest improvements.";
    }

    // Help
    if (text.includes("help")) {
        return "I can help you with:\n\n1. Daily Conversation\n2. Grammar Lessons\n3. Vocabulary\n4. Sentence Correction\n5. English Quiz\n6. Speaking Practice\n\nChoose a topic and let's start!";
    }

    // Default response
    return "That's interesting! 😊 Keep practicing your English.\n\nCan you explain a little more? I will help you improve your English sentences.";
}

// =================================
// CHAT API
// =================================

app.post("/chat", (req, res) => {
    const { message } = req.body;

    if (typeof message !== "string" || !message.trim()) {
        return res.status(400).json({
            error: "Please enter a valid message."
        });
    }

    const reply = getReply(message);

    try {
        db.prepare(
            "INSERT INTO messages (user_message, bot_reply) VALUES (?, ?)"
        ).run(message.trim(), reply);

        res.json({
            reply: reply
        });
    } catch (error) {
        res.status(500).json({
            error: "Unable to save chat message."
        });
    }
});

// =================================
// GET CHAT HISTORY
// =================================

app.get("/history", (req, res) => {
    try {
        const messages = db.prepare(
            "SELECT * FROM messages ORDER BY id DESC LIMIT 50"
        ).all();

        res.json(messages.reverse());
    } catch (error) {
        res.status(500).json({
            error: "Unable to get chat history."
        });
    }
});

// =================================
// SAVE QUIZ PROGRESS
// =================================

app.post("/progress", (req, res) => {
    const { topic, score } = req.body;

    if (
        typeof topic !== "string" ||
        !topic.trim() ||
        !Number.isInteger(score) ||
        score < 0
    ) {
        return res.status(400).json({
            error: "Invalid topic or score."
        });
    }

    try {
        db.prepare(
            "INSERT INTO progress (topic, score) VALUES (?, ?)"
        ).run(topic.trim(), score);

        res.json({
            message: "Progress saved successfully!"
        });
    } catch (error) {
        res.status(500).json({
            error: "Unable to save progress."
        });
    }
});

// =================================
// GET LEARNING PROGRESS
// =================================

app.get("/progress", (req, res) => {
    try {
        const progress = db.prepare(
            "SELECT * FROM progress ORDER BY id DESC"
        ).all();

        res.json(progress);
    } catch (error) {
        res.status(500).json({
            error: "Unable to retrieve progress."
        });
    }
});

// =================================
// HOME ROUTE
// =================================

app.get("/", (req, res) => {
    res.send("English Learning Chatbot Backend is Running!");
});

// =================================
// START SERVER
// =================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`English Learning Chatbot running on port ${PORT}`);
});
