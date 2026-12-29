import { useState, useEffect } from "react";
import client from "../api/client.js";
import PostCard from "../components/PostCard.jsx";

export default function Feed() {
    const [posts, setPosts] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const response = await client.get("/feed");
                setPosts(response.data.posts);
            } catch (err) {
                setError(err.response?.data?.error || "Something went wrong");
            }
        };

        fetchPosts();
    }, []);

    return (
        <div className="max-w-[470px] mx-auto px-4 pt-6">
            {error && <p className="text-[#ED4956] text-sm">{error}</p>}
            {posts.length === 0 ? (
                <p className="text-[#8E8E8E] text-sm text-center mt-10">No posts available.</p>
            ) : (
                posts.map((post) => <PostCard key={post.id} post={post} />)
            )}
        </div>
    );
}