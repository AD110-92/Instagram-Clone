import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import client from "../api/client.js";

export default function PostDetail() {
    const { id } = useParams();
    const [post, setPost] = useState(null);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const postResponse = await client.get(`/posts/${id}`);
                setPost(postResponse.data.post);

                const commentsResponse = await client.get(`/posts/${id}/comments`);
                setComments(commentsResponse.data.comments);
            } catch (err) {
                setError(err.response?.data?.error || "Something went wrong");
            }
        };

        fetchData();
    }, [id]);

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await client.post(`/posts/${id}/comments`, { text: newComment });
            setComments([...comments, response.data.comment]);
            setNewComment("");
        } catch (err) {
            setError(err.response?.data?.error || "Something went wrong");
        }
    };

    const handleLikeToggle = async () => {
        try {
            if (post.liked_by_me) {
                await client.delete(`/posts/${id}/likes`);
                setPost({ ...post, liked_by_me: false, likes_count: post.likes_count - 1 });
            } else {
                await client.post(`/posts/${id}/likes`);
                setPost({ ...post, liked_by_me: true, likes_count: post.likes_count + 1 });
            }
        } catch (err) {
            setError(err.response?.data?.error || "Something went wrong");
        }
    };

    if (error) return <p style={{ color: "red" }}>{error}</p>;
    if (!post) return <p>Loading...</p>;

    return (
        <div>
            <p><strong>{post.username}</strong></p>
            <img src={post.image_url} alt={post.caption || "post"} style={{ maxWidth: "400px" }} />
            <p>{post.caption}</p>

            <button onClick={handleLikeToggle}>
                {post.liked_by_me ? "Unlike" : "Like"} ({post.likes_count})
            </button>

            <h3>Comments</h3>
            {comments.map((comment) => (
                <p key={comment.id}><strong>{comment.username}</strong>: {comment.text}</p>
            ))}

            <form onSubmit={handleCommentSubmit}>
                <input
                   value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    required
                />
                <button type="submit">Post</button>
            </form>
        </div>
    );
}