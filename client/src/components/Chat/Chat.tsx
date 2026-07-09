import React, { useState, useEffect, useRef } from "react";
import { trpcClient } from "../../utils/trpcClient";
import "./Chat.css";

// type cast so TS doesnt complain about the dynamic router
const chatClient = (trpcClient as any).chat;

interface Message {
  _id: string;
  roomId: string;
  senderId: string;
  senderName?: string;
  senderRole?: string;
  text: string;
  createdAt: Date;
}

const roleStyles: Record<string, string> = {
  admin: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
  manager: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  employee: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
};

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
          // opening the room clears its unread badge
          chatClient.markRead.mutate({ roomId }).catch(() => {});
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
          // room is open, so keep it read
          if (newMessage.senderId !== currentUserId) {
            chatClient.markRead.mutate({ roomId }).catch(() => {});
          }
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
  }, [roomId, currentUserId]);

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
          messages.map((msg) => {
            const own = msg.senderId === currentUserId;
            const name = own ? "You" : msg.senderName || `User ${msg.senderId}`;
            const role = msg.senderRole || "employee";
            return (
              <div
                key={msg._id}
                className={`chat-message ${own ? "chat-message-own" : "chat-message-other"}`}
              >
                <div className="chat-message-header">
                  <span className="chat-message-sender">{name}</span>
                  {!own && msg.senderRole && (
                    <span
                      className={`chat-role-badge ${roleStyles[role] || roleStyles.employee}`}
                    >
                      {role}
                    </span>
                  )}
                  <span className="chat-message-time">{formatTime(msg.createdAt)}</span>
                </div>
                <div className="chat-message-text">{msg.text}</div>
              </div>
            );
          })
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
