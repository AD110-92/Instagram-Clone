import { useAuth } from "../context/AuthContext.jsx";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    if (!token) return null;

    return (
        <nav>
            <Link to="/home">Feed</Link>
            <Link to="/profile">Profile</Link>
            <Link to="/create">New Post</Link>
            <Link to="/messages">Messages</Link>
            <button onClick={handleLogout}>Logout</button>
        </nav>
    );
}