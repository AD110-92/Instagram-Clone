import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    if (!token) return null;

    return (
        <nav className="sticky top-0 z-10 bg-white border-b border-[#DBDBDB]">
            <div className="max-w-[975px] mx-auto flex items-center justify-between px-4 h-14">
                <Link to="/home" className="text-xl font-semibold text-[#262626] tracking-tight">
                    Instagram
                </Link>
                <div className="flex items-center gap-5 text-sm font-medium text-[#262626]">
                    <Link to="/home" className="hover:text-[#8E8E8E] transition-colors">Feed</Link>
                    <Link to="/create" className="hover:text-[#8E8E8E] transition-colors">New Post</Link>
                    <Link to="/messages" className="hover:text-[#8E8E8E] transition-colors">Messages</Link>
                    <Link to="/profile" className="hover:text-[#8E8E8E] transition-colors">Profile</Link>
                    <button
                        onClick={handleLogout}
                        className="text-sm font-medium text-[#0095F6] hover:text-[#1877F2] transition-colors"
                    >
                        Log out
                    </button>
                </div>
            </div>
        </nav>
    );
}