
import { useState, useEffect } from "react";
import "./App.css";

const API = "";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! Welcome to your English Learning Assistant. 😊 Let's learn English together!"
    }
  ]);
  const [loading, setLoading] = useState(false);

  // Load previous chat history
  useEffect(() => {
    fetch(`${API}/history`)
      .then((res) => {
        if (!res.ok) throw new Error("Unable to load history");
        return res.json();
      })
      .then((data) => {
        if (data.length > 0) {
          setMessages(
            data.flatMap((item) => [
              { sender: "user", text: item.user_message },
              { sender: "bot", text: item.bot_reply }
            ])
          );
        }
      })
      .catch((error) => console.error("History error:", error));
  }, []);

  // Send message to backend
  const sendMessage = async (text = message) => {
    if (!text.trim() || loading) return;

    setMessages((prev) => [
      ...prev,
      { sender: "user", text }
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: text })
      });

      if (!response.ok) {
        throw new Error("Server error: " + response.status);
      }

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: data.reply || "Sorry, I could not understand." }
      ]);

    } catch (error) {
      console.error("Chat error:", error);

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Sorry! Unable to connect to the server. Please check whether the backend is running."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const topics = [
    "Daily Conversation",
    "Grammar Lessons",
    "Vocabulary",
    "Sentence Correction",
    "English Quiz",
    "Speaking Practice"
  ];

  return (
    <div className="app">

      <header>
        <h1>🌍 English Learning Assistant</h1>
        <p>Your friendly English teacher</p>
      </header>

      <main>

        <aside>
          <h2>Learning Topics</h2>

          {topics.map((topic) => (
            <button
              key={topic}
              onClick={() => sendMessage(topic)}
              disabled={loading}
            >
              {topic}
            </button>
          ))}
        </aside>

        <section className="chat">

          <div className="chat-title">
            <h2>💬 Chat with your English Teacher</h2>
            <span>● Online</span>
          </div>

          <div className="messages">

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`message ${msg.sender}`}
              >
                {msg.text}
              </div>
            ))}

            {loading && (
              <div className="message bot">
                Typing...
              </div>
            )}

          </div>

          <div className="input-area">

            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
              placeholder="Type your English question..."
              disabled={loading}
            />

            <button
              onClick={() => sendMessage()}
              disabled={loading || !message.trim()}
            >
              Send ➤
            </button>

          </div>

        </section>

      </main>

    </div>
  );
}

export default App;
