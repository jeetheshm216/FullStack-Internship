import { useEffect, useRef, useState } from "react";
import { ArrowUp, Plus } from "lucide-react";
import { useChat } from "./context/ChatContext.jsx";

function Composer({ onSend, isLoading }) {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);
  const canSend = value.trim().length > 0 && value.trim().length <= 4000 && !isLoading;

  function submitMessage(event) {
    event.preventDefault();
    if (!canSend) return;

    onSend(value);
    setValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  function handleChange(event) {
    setValue(event.target.value);
    event.target.style.height = "auto";
    event.target.style.height = `${Math.min(event.target.scrollHeight, 160)}px`;
  }

  return (
    <form className="composer" onSubmit={submitMessage}>
      <label className="sr-only" htmlFor="chat-message">Message</label>
      <textarea
        ref={textareaRef}
        id="chat-message"
        rows={1}
        maxLength={4000}
        placeholder="Send a message"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={isLoading}
      />
      <div className="composer-footer">
        <span className="composer-hint">
          {value.length > 0 ? `${value.length}/4000` : "Shift + Enter for a new line"}
        </span>
        <button className="send-button" type="submit" disabled={!canSend} aria-label="Send message">
          {isLoading ? <span className="button-spinner" /> : <ArrowUp size={19} />}
          <span>Send</span>
        </button>
      </div>
    </form>
  );
}

function App() {
  const { messages, isLoading, error, sendMessage, startNewChat } = useChat();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <main className="chat-app">
      <header className="chat-header">
        <h1>Gemini Chat</h1>
        <button className="new-chat-button" type="button" onClick={startNewChat}>
          <Plus size={17} />
          New chat
        </button>
      </header>

      <section className="chat-content" aria-live="polite">
        {messages.length === 0 && !isLoading && !error && (
          <div className="empty-state">
            <h2>How can I help?</h2>
          </div>
        )}

        <div className="messages-list">
          {messages.map((message, index) => (
            <article
              className={`message-row ${message.role === "user" ? "message-user" : "message-assistant"}`}
              key={`${index}-${message.role}`}
            >
              <p>{message.content}</p>
            </article>
          ))}
          {isLoading && (
            <p className="loading-message" role="status">Thinking...</p>
          )}
          {error && <p className="error-message" role="alert">{error}</p>}
          <div ref={messagesEndRef} />
        </div>
      </section>

      <footer className="composer-area">
        <Composer onSend={sendMessage} isLoading={isLoading} />
      </footer>
    </main>
  );
}

export default App;
