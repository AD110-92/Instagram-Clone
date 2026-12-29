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
        <div className="max-w-[935px] mx-auto px-4 pt-6">
            <div className="bg-white border border-[#DBDBDB] rounded-sm flex flex-col md:flex-row">
                <img
                    src={post.image_url}
                    alt={post.caption || "post"}
                    className="w-full md:w-1/2 aspect-square object-cover"
                />

                <div className="flex-1 flex flex-col p-4">
                    <div className="flex items-center gap-3 pb-3 border-b border-[#DBDBDB]">
                        <div className="w-8 h-8 rounded-full bg-[#DBDBDB] flex-shrink-0" />
                        <span className="font-semibold text-sm text-[#262626]">{post.username}</span>
                    </div>

                    <div className="flex-1 overflow-y-auto py-3">
                        <p className="text-sm text-[#262626] mb-3">
                            <span className="font-semibold mr-1">{post.username}</span>
                            {post.caption}
                        </p>

                        {comments.map((comment) => (
                            <p key={comment.id} className="text-sm text-[#262626] mb-2">
                                <span className="font-semibold mr-1">{comment.username}</span>
                                {comment.text}
                            </p>
                        ))}
                    </div>

                    <div className="border-t border-[#DBDBDB] pt-3">
                        <button
                            onClick={handleLikeToggle}
                            className={`text-sm font-semibold mb-3 ${
                                post.liked_by_me ? "text-[#ED4956]" : "text-[#262626]"
                            }`}
                        >
                            {post.liked_by_me ? "♥ Liked" : "♡ Like"} · {post.likes_count}
                        </button>

                        <form onSubmit={handleCommentSubmit} className="flex gap-2 border-t border-[#DBDBDB] pt-3">
                            <input
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Add a comment..."
                                required
                                className="flex-1 text-sm focus:outline-none placeholder:text-[#8E8E8E]"
                            />
                            <button
                                type="submit"
                                className="text-sm font-semibold text-[#0095F6] hover:text-[#1877F2] disabled:opacity-40"
                                disabled={!newComment.trim()}
                            >
                                Post
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}