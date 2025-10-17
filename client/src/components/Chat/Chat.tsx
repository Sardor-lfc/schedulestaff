import React, { useState, useEffect, useRef } from "react";
import { trpcClient } from "../../utils/trpcClient";
import "./Chat.css";

// Type cast helper to avoid TypeScript errors with dynamic router
const chatClient = (trpcClient as any).chat;

/**
 * Message type matching the backend schema
 */
interface Message {
  _id: string;
  roomId: string;
  senderId: string;
  text: string;
  createdAt: Date;
}

/**
 * Props for the Chat component
 */
interface ChatProps {
  roomId: string;           // Which chat room to connect to
  currentUserId: string;    // Current logged-in user's ID
  isBroadcast?: boolean;    // Whether this is a broadcast to all employees
  employeeName?: string;    // Name of the employee being chatted with
}

/**
 * Chat Component
 *
 * This component handles:
 * 1. Loading previous messages when mounted
 * 2. Subscribing to new messages in real-time
 * 3. Sending new messages
 * 4. Auto-scrolling to newest messages
 */
export function Chat({ roomId, currentUserId, isBroadcast = false, employeeName }: ChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  /**
   * Load historical messages when component mounts or room changes
   */
  useEffect(() => {
    let isMounted = true;

    async function loadMessages() {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch previous messages from the backend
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

  /**
   * Subscribe to new messages in real-time
   */
  useEffect(() => {
    // Subscribe to the room's message stream
    const subscription = chatClient.onMessage.subscribe(
      { roomId },
      {
        onData: (newMessage: any) => {
          // Add the new message to the list
          setMessages((prev) => [...prev, newMessage]);
        },
        onError: (err: any) => {
          console.error("Subscription error:", err);
          setError("Lost connection to chat server");
        },
      }
    );

    // Cleanup: unsubscribe when component unmounts or room changes
    return () => {
      subscription.unsubscribe();
    };
  }, [roomId]);

  /**
   * Auto-scroll to bottom when new messages arrive
   */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /**
   * Send a new message
   */
  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();

    if (!inputText.trim()) return;

    try {
      // Send message to backend
      await chatClient.sendMessage.mutate({
        roomId,
        senderId: currentUserId,
        text: inputText.trim(),
      });

      // Clear input (message will appear via subscription)
      setInputText("");
    } catch (err) {
      console.error("Error sending message:", err);
      setError("Failed to send message");
    }
  }

  /**
   * Format timestamp for display
   */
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
