'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { socket } from '../../../lib/socket';
import { Message } from '@/interface';
import { useAuth } from '@/context/AuthContext';
import { useRoom } from '@/context/RoomContext';
import ProfileMenu from '../../../component/ProfileMenu'
import MessageOptions from '@/component/chat/messageOptions';

type FetchMessagesResponse = {
  success: boolean;
  message: string;
  data: Message[];
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    limit: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  timestamp: string;
};

export default function ChatRoomPage() {
  const { roomId } = useParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const { user, token } = useAuth();
  const { roomName } = useRoom();
  
const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);  
  // if(!token) return;

  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Fetch messages + setup socket
  useEffect(() => {

    
    if (!roomId || !token) {
      console.warn("⏳ Waiting for roomId/token", { roomId, token });
      return;
    }

    const fetchMessages = async () => {
      try {
        console.log("📡 Fetching messages for room:", roomId);
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_URL}/api/chat/rooms/${roomId}/messages`,
          {
            headers: { Authorization: token }, // <--- check if backend expects "Bearer"
          }
        );

        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        const data: FetchMessagesResponse = await res.json();
        console.log("✅ Messages fetched:", data);
        setMessages(data.data);
      } catch (err) {
        console.error("❌ Failed to load messages", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();

    // Setup socket connection
    socket.connect();
    console.log("🔌 Connecting socket...");

    socket.emit("join_room", { roomId });
    console.log("➡️ Emitted join_room:", roomId);

    socket.on("connect", () => console.log("🔗 Socket connected:", socket.id));
    socket.on("new_message", (msg) => {
      console.log("📩 Incoming socket message:", msg);
      setMessages((prev) => [
        ...prev,
        { ...msg,
          sender: {
            ...msg.sender,
            chatParticipants: msg.sender?.chatParticipants ?? [],
          },
          isCurrentUser: msg.sender_id === user?.id 
        },
      ]);
    });
    socket.on("error", (err) => console.error("⚠️ Socket error:", err));

    return () => {
      console.log("🧹 Cleaning up socket listeners");
      socket.off("new_message");
      socket.off("connect");
      socket.off("error");
      socket.disconnect();
    };
  }, [roomId, token, user?.id]);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Handle sending messages
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    const payload = {
      roomId,
      content: newMessage,
      replyToId: null,
    };

    socket.emit('send_message', payload);

    setNewMessage('');
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Chat Header */}
      <div className="bg-white border-b flex justify-between border-gray-200 p-4">
        <h2 className="text-lg font-semibold text-gray-800">
          Chat Room: {roomName}
        </h2>

        <ProfileMenu />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => {
          const currentDate = new Date(message.createdAt);
          const currentTime = currentDate.getTime();

          // Previous message reference
          const prevMessage = index > 0 ? messages[index - 1] : null;
          const prevDate = prevMessage ? new Date(prevMessage.createdAt) : null;
          const prevTime = prevDate ? prevDate.getTime() : null;

          // Condition: show time if gap > 30 min or first message
          const showTime = !prevTime || currentTime - prevTime > 30 * 60 * 1000;

          // Condition: show a "day divider" if new day
          const showDayDivider =
            !prevDate ||
            currentDate.toDateString() !== prevDate.toDateString();

          return (
            <div key={message.id}>
              {/* Day divider */}
              {showDayDivider && (
                <div className="flex items-center my-4">
                  <div className="flex-grow border-t border-gray-300"></div>
                  <span className="mx-4 text-sm text-gray-500">
                    {currentDate.toLocaleDateString()}
                  </span>
                  <div className="flex-grow border-t border-gray-300"></div>
                </div>
              )}

              <div
                onMouseEnter={() => setHoveredMessageId(message.id)}
                onMouseLeave={() => setHoveredMessageId(null)}
                className="flex items-start space-x-3"
              >
                <img
                  // src={message.sender?.avatar}
                  src={`https://ui-avatars.com/api/?name=${message.sender.chatParticipants[0]?.fake_name ?? message.sender_id}%203&background=random&color=fff`}
                  alt={message.sender?.id}
                  className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex">
                    <div
                      className={`inline-block max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        message.sender_id === user?.id
                          ? "bg-blue-500/30"
                          : "bg-gray-100"
                      }`}
                    >
                      {message.sender_id === user?.id ? (
                        ""
                      ) : (
                        <p className="font-bold pb-1">
                          {message.sender.chatParticipants[0]?.fake_name ?? " "}
                        </p>
                      )}
                      <p className="text-sm">{message.content}</p>
                    </div>
                    {hoveredMessageId === message.id && (
                      <MessageOptions
                        onReply={() => console.log("Reply to", message)}
                        onEdit={() => console.log("Edit", message)}
                        onDelete={() => console.log("Delete", message)}
                      />
                    )}
                  </div>

                  {/* Show time only if gap > 30 min */}
                  {showTime && (
                    <p className="text-xs text-gray-500 mt-1 ml-1">
                      {currentDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 p-4">
        <form
          onSubmit={handleSendMessage}
          className="flex items-center space-x-3"
        >
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full transition-colors duration-200"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
