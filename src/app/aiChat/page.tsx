"use client";

import { useState, useRef, useEffect } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import ReactMarkdown from "react-markdown";

// ✅ Type for a single message
type Message = {
  role: "user" | "model";
  parts: { text: string }[];
};

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_GEN_AI_API_KEY;

const ChatPage = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [showInitialMessage, setShowInitialMessage] = useState(true);

  const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;
  const model = genAI?.getGenerativeModel({ model: "gemini-1.5-flash" });

  // Scroll to bottom when new message added
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!input.trim()) return;

    if (!model) {
      setErrorMessage("API key is not configured. Please check your environment variables.");
      return;
    }

    const userMessage: Message = { role: "user", parts: [{ text: input }] };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setInput("");
    setIsGenerating(true);
    setErrorMessage(null);
    setShowInitialMessage(false);

    try {
      const chat = model.startChat({
        history: [...messages, userMessage], // ✅ Send updated history
      });

      const result = await chat.sendMessage(input);
      const response = await result.response;
      const text = response.text();

      const modelMessage: Message = { role: "model", parts: [{ text }] };
      setMessages((prevMessages) => [...prevMessages, modelMessage]);
    } catch (error) {
      console.error("Error generating response:", error);
      setErrorMessage("Failed to generate response. Please try again.");
      setMessages((prevMessages) => [
        ...prevMessages,
        {
          role: "model",
          parts: [{ text: "An error occurred. Please try again." }],
        },
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-black-100">
      <div ref={chatContainerRef} className="flex-grow p-4 overflow-y-auto">
        {showInitialMessage && (
          <h2 className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-4xl font-bold text-purple-400">
            Ask Me Anything...
          </h2>
        )}
        {messages.map((message, index) => (
          <div
            key={index}
            className={`mb-2 p-3 rounded-lg ${
              message.role === "user" ? "bg-gray-500 self-end" : "bg-black self-start"
            }`}
          >
            <ReactMarkdown>{message.parts[0].text}</ReactMarkdown>
          </div>
        ))}
        {isGenerating && (
          <div className="mb-2 p-3 rounded-lg bg-gray-800 self-start">Generating...</div>
        )}
        {errorMessage && (
          <div className="mb-2 p-3 rounded-lg bg-red-200 self-start text-red-700">
            {errorMessage}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t bg-gray-900 mb-10">
        <div className="flex">
          <input
            type="text"
            value={input}
            onChange={handleInputChange}
            className="flex-grow p-2 border rounded-l-md focus:outline-none focus:ring focus:border-blue-300"
            placeholder="Type your message..."
            aria-label="Chat input"
          />
          <button
            type="submit"
            className="bg-blue-500 text-white p-2 rounded-r-md disabled:opacity-50"
            disabled={isGenerating}
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatPage;
