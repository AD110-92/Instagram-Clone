import { Link } from "react-router-dom";

export default function PostCard({ post }) {
    return (
        <div style={{ border: "1px solid #ddd", marginBottom: "16px", padding: "8px" }}>
            <Link to={`/u/${post.username}`}><strong>{post.username}</strong></Link>
            <Link to={`/posts/${post.id}`}>
                <img src={post.image_url} alt={post.caption || "post"} style={{ maxWidth: "300px", display: "block" }} />
            </Link>
            <p>{post.caption}</p>
        </div>
    );
}