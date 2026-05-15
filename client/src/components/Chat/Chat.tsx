import React, { useState, useEffect, useRef } from "react";
import { trpcClient } from "../../utils/trpcClient";
import "./Chat.css";

// type cast so TS doesnt complain about the dynamic router
const chatClient = (trpcClient as any).chat;

interface Message {
  _id: string;
  roomId: string;
  senderId: string;
  text: string;
  createdAt: Date;
}

interface ChatProps {
  roomId: string;
  currentUserId: string;
  isBroadcast?: boolean;
  employeeName?: string;
}

export function Chat({ roomId, currentUserId, isBroadcast = false, employeeName }: ChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // load previous messages when room changes
  useEffect(() => {
    let isMounted = true;

    async function loadMessages() {
      try {
        setIsLoading(true);
        setError(null);

        const previousMessages = await chatClient.getMessages.query({
          roomId,
          limit: 50,
        });

        if (isMounted) {
          setMessages(previousMessages as Message[]);
          setIsLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError("Failed to load messages");
          setIsLoading(false);
          console.error("Error loading messages:", err);
        }
      }
    }

    loadMessages();

    return () => {
      isMounted = false;
    };
  }, [roomId]);

  // subscribe to new messages in real time
  useEffect(() => {
    const subscription = chatClient.onMessage.subscribe(
      { roomId },
      {
        onData: (newMessage: any) => {
          setMessages((prev) => [...prev, newMessage]);
        },
        onError: (err: any) => {
          console.error("Subscription error:", err);
          setError("Lost connection to chat server");
        },
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [roomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();

    if (!inputText.trim()) return;

    try {
      // server reads senderId from the auth cookie - never trust the client
      await chatClient.sendMessage.mutate({
        roomId,
        text: inputText.trim(),
      });

      setInputText("");
    } catch (err) {
      console.error("Error sending message:", err);
      setError("Failed to send message");
    }
  }

  function formatTime(date: Date): string {
    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (isLoading) {
    return <div className="chat-loading">Loading messages...</div>;
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>{isBroadcast ? "Broadcasting to All Employees" : employeeName ? `Chat with ${employeeName}` : "Chat"}</h2>
      </div>

      {error && <div className="chat-error">{error}</div>}

      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="chat-empty">No messages yet. Start the conversation!</div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg._id}
              className={`chat-message ${
                msg.senderId === currentUserId ? "chat-message-own" : "chat-message-other"
              }`}
            >
              <div className="chat-message-header">
                <span className="chat-message-sender">
                  {msg.senderId === currentUserId ? "You" : `User ${msg.senderId}`}
                </span>
                <span className="chat-message-time">{formatTime(msg.createdAt)}</span>
              </div>
              <div className="chat-message-text">{msg.text}</div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          className="chat-input"
          placeholder={isBroadcast ? "Type a message to broadcast to all employees..." : "Type a message..."}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          maxLength={5000}
        />
        <button
          type="submit"
          className={`chat-send-button ${isBroadcast ? "broadcast-button" : ""}`}
          disabled={!inputText.trim()}
        >
          {isBroadcast ? "📢 Broadcast" : "Send"}
        </button>
      </form>
    </div>
  );
}
