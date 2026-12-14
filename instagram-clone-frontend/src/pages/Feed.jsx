import { useState, useEffect } from "react";
import client from "../api/client.js";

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
        <div>
            <h1>Feed</h1>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            {posts.length === 0 ? (
                <p>No posts available.</p>
            ) : (
                posts.map((post) => (
                    <div key={post.id}>
                        <p><strong>{post.username}</strong></p>
                        <img src={post.image_url} alt={post.caption || "post"} style={{ maxWidth: "300px" }} />
                        <p>{post.caption}</p>
                    </div>
                ))
            )}
        </div>
    );
}