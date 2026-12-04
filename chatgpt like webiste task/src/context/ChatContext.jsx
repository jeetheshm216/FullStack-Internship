import { createContext, useContext, useState } from "react";

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [theme, setTheme] = useState("dark");

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeConversationId,
  );
  const messages = activeConversation?.messages ?? [];

  function startNewChat() {
    setActiveConversationId(null);
    setError("");
  }

  function selectConversation(id) {
    setActiveConversationId(id);
    setError("");
  }

  function toggleTheme() {
    setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
  }

  async function sendMessage(message) {
    const text = message.trim();

    if (!text || text.length > 4000 || isLoading) {
      return;
    }

    const previousMessages = activeConversation?.messages ?? [];
    const conversationId = activeConversationId ?? String(Date.now());
    const userMessage = { role: "user", content: text };
    const title = activeConversation?.title ?? text.slice(0, 40);

    setActiveConversationId(conversationId);
    setError("");
    setIsLoading(true);
    setConversations((current) => [
      {
        id: conversationId,
        title,
        messages: [...previousMessages, userMessage],
      },
      ...current.filter((conversation) => conversation.id !== conversationId),
    ]);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: previousMessages.slice(-12),
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "The assistant could not respond. Please try again.");
      }

      if (typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error("The assistant returned an empty response. Please try again.");
      }

      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                messages: [...conversation.messages, { role: "assistant", content: data.reply }],
              }
            : conversation,
        ),
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversationId,
        messages,
        isLoading,
        error,
        theme,
        startNewChat,
        selectConversation,
        sendMessage,
        toggleTheme,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);

  if (!context) {
    throw new Error("useChat must be used inside a ChatProvider.");
  }

  return context;
}
