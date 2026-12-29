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
        <div className="max-w-[600px] mx-auto px-4 pt-6">
            <h2 className="text-xl font-semibold text-[#262626] mb-4">Messages</h2>
            {conversations.length === 0 ? (
                <p className="text-[#8E8E8E] text-sm text-center mt-10">No conversations yet.</p>
            ) : (
                <div className="flex flex-col">
                    {conversations.map((conv) => (
                        <Link
                            key={conv.user_id}
                            to={`/messages/${conv.username}`}
                            className="flex items-center gap-3 py-3 px-2 rounded-md hover:bg-[#FAFAFA] transition-colors"
                        >
                            <div className="w-12 h-12 rounded-full bg-[#DBDBDB] flex-shrink-0" />
                            <div className="min-w-0">
                                <p className="font-semibold text-sm text-[#262626]">{conv.username}</p>
                                <p className="text-sm text-[#8E8E8E] truncate">{conv.last_message}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}