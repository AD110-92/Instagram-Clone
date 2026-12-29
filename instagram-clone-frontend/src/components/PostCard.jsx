import { Link } from "react-router-dom";

export default function PostCard({ post }) {
    return (
        <div className="bg-white border border-[#DBDBDB] rounded-sm mb-6">
            <div className="flex items-center gap-3 px-4 py-3">
                <div className="w-8 h-8 rounded-full bg-[#DBDBDB] flex-shrink-0" />
                <Link to={`/u/${post.username}`} className="font-semibold text-sm text-[#262626] hover:text-[#8E8E8E]">
                    {post.username}
                </Link>
            </div>

            <Link to={`/posts/${post.id}`}>
                <img
                    src={post.image_url}
                    alt={post.caption || "post"}
                    className="w-full aspect-square object-cover"
                />
            </Link>

            <div className="px-4 py-3">
                <p className="text-sm text-[#262626]">
                    <span className="font-semibold mr-1">{post.username}</span>
                    {post.caption}
                </p>
            </div>
        </div>
    );
}