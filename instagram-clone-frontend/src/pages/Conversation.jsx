import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import client from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Conversation() {
    const { username } = useParams();
    const { currentUser } = useAuth();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const response = await client.get(`/messages/${username}`);
                setMessages(response.data.messages);
            } catch (err) {
                setError(err.response?.data?.error || "Something went wrong");
            }
        };
        fetchMessages();
    }, [username]);

    const handleSend = async (e) => {
        e.preventDefault();
        try {
            const response = await client.post(`/messages/${username}`, { text: newMessage });
            if (response.data.message) {
                setMessages([...messages, response.data.message]);
            }
            setNewMessage("");
        } catch (err) {
            setError(err.response?.data?.error || "Something went wrong");
        }
    };

    if (error) return <p style={{ color: "red" }}>{error}</p>;

    return (
        <div className="max-w-[600px] mx-auto px-4 pt-6 flex flex-col h-[calc(100vh-56px)]">
            <h2 className="text-lg font-semibold text-[#262626] pb-3 border-b border-[#DBDBDB]">
                {username}
            </h2>

            <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-2">
                {messages.map((msg) => {
                    const isMine = currentUser && msg.sender_id === currentUser.id;
                    return (
                        <div key={msg.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                            <p
                                className={`max-w-[70%] text-sm rounded-2xl px-4 py-2 ${
                                    isMine
                                        ? "bg-[#0095F6] text-white"
                                        : "bg-[#EFEFEF] text-[#262626]"
                                }`}
                            >
                                {msg.text}
                            </p>
                        </div>
                    );
                })}
            </div>

            <form onSubmit={handleSend} className="flex gap-2 border-t border-[#DBDBDB] pt-3 pb-4">
                <input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Message..."
                    required
                    className="flex-1 bg-[#FAFAFA] border border-[#DBDBDB] rounded-full px-4 py-2 text-sm focus:outline-none focus:border-[#8E8E8E]"
                />
                <button
                    type="submit"
                    className="text-sm font-semibold text-[#0095F6] hover:text-[#1877F2] disabled:opacity-40"
                    disabled={!newMessage.trim()}
                >
                    Send
                </button>
            </form>
        </div>
    );
}