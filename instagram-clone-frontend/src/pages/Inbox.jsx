import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client.js';

export default function Inbox() {
    const [conversations, setConversations] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchInbox = async () => {
            try {
                const response = await client.get("/messages");
                setConversations(response.data.inbox);
            } catch (err) {
                setError(err.response?.data?.error || "Something went wrong");
            }
        };

        fetchInbox();
    }, []);

    return (
        <div>
            <h2>Messages</h2>
            {conversations.length === 0 ? (
                <p>No conversations yet.</p>
            ) : (
                conversations.map((conv) => (
                    <Link key={conv.user_id} to={`/messages/${conv.username}`} style={{ display: "block", padding: "8px" }}>
                        <strong>{conv.username}</strong>: {conv.last_message}
                    </Link>
                ))
            )}
        </div>
    );
}