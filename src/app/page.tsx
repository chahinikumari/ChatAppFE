"use client";
import { useState, useEffect } from "react";

export default function ChatPage() {
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);
  const [input, setInput] = useState("");

  // Connect to WS server
  useEffect(() => {
    const socket = new WebSocket("wss://chatapp-rcdr.onrender.com");
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "chat" || data.type === "system") {
        setMessages((prev) => [...prev, data.message]);
      }
    };
    setWs(socket);

    return () => {
      socket.close();
    };
  }, []);

  const joinRoom = () => {
    if (ws && room.trim()) {
      ws.send(JSON.stringify({ type: "join", room }));
      setJoined(true);
    }
  };

  const sendMessage = () => {
    if (ws && input.trim()) {
      ws.send(JSON.stringify({ type: "message", message: input }));
      setInput("");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-lg shadow p-4">
        {!joined ? (
          <>
            <h2 className="text-xl font-bold mb-4">Join a Chat Room</h2>
            <input
              type="text"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="Enter room name"
              className="w-full border rounded px-3 py-2 mb-4"
            />
            <button
              onClick={joinRoom}
              className="w-full bg-blue-600 text-white rounded px-3 py-2 hover:bg-blue-700"
            >
              Join Room
            </button>
          </>
        ) : (
          <>
            <h2 className="text-xl font-bold mb-4">Room: {room}</h2>
            <div className="h-64 overflow-y-auto border rounded p-2 mb-4 bg-gray-50">
              {messages.map((msg, i) => (
                <div key={i} className="mb-1">
                  {msg}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message"
                className="flex-1 border rounded px-3 py-2"
              />
              <button
                onClick={sendMessage}
                className="bg-blue-600 text-white rounded px-3 py-2 hover:bg-blue-700"
              >
                Send
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
