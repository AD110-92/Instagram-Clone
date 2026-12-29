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
        <div>
            <h2>Chat with {username}</h2>
            <div>
                {messages.map((msg) => (
                    <p
                        key={msg.id}
                        style={{ textAlign: currentUser && msg.sender_id === currentUser.id ? "right" : "left" }}
                    >
                        {msg.text}
                    </p>
                ))}
            </div>
            <form onSubmit={handleSend}>
                <input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    required
                />
                <button type="submit">Send</button>
            </form>
        </div>
    );
}