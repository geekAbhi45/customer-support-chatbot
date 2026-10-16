import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
function App() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I’m your support executive. Ask me about an order or request a human agent.",
    },
  ]);
  const [text, setText] = useState("");
  const [conversationId, setConversationId] = useState(null);
  const [loading, setLoading] = useState(false);
  async function send() {
    if (!text.trim() || loading) return;
    const m = text.trim();
    setText("");
    setMessages((x) => [...x, { role: "user", content: m }]);
    setLoading(true);
    try {
      const r = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: m,
          conversationId,
          userId: "demo-user-1",
        }),
      });
      const d = await r.json();
      if (!r.ok) throw Error(d.message || "Request failed");
      setConversationId(d.conversationId);
      setMessages((x) => [...x, { role: "assistant", content: d.answer }]);
    } catch (e) {
      setMessages((x) => [
        ...x,
        { role: "assistant", content: `Error: ${e.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="app">
      <header>
        <div>
          <h1>Support Executive</h1>
          <p>AI-powered customer support</p>
        </div>
        <span className="live">● Online</span>
      </header>
      <main>
        {messages.map((m, i) => (
          <div key={i} className={`row ${m.role}`}>
            <div className="bubble">{m.content}</div>
          </div>
        ))}
        {loading && (
          <div className="row assistant">
            <div className="bubble">Thinking…</div>
          </div>
        )}
      </main>
      <footer>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask about your order..."
        />
        <button onClick={send}>Send</button>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
