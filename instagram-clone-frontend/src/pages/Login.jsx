import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client.js';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
    const [formData, setFormData] = useState({ username: "", password: "" });
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await client.post("/auth/login", formData);
            login(response.data.token);
            navigate("/home");
        } catch (err) {
            setError(err.response?.data?.error || "Something went wrong");
        }
    };

    return (
        <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center px-4">
            <div className="w-full max-w-[350px]">
                <div className="bg-white border border-[#DBDBDB] rounded-sm px-10 py-12 flex flex-col items-center">
                    <h1 className="text-4xl font-semibold text-[#262626] mb-8 tracking-tight">Instagram</h1>

                    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-2">
                        <input
                            type="text"
                            name="username"
                            placeholder="Username"
                            value={formData.username}
                            onChange={handleChange}
                            required
                            className="w-full bg-[#FAFAFA] border border-[#DBDBDB] rounded-sm px-2 py-2 text-sm placeholder:text-[#8E8E8E] focus:outline-none focus:border-[#8E8E8E]"
                        />
                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className="w-full bg-[#FAFAFA] border border-[#DBDBDB] rounded-sm px-2 py-2 text-sm placeholder:text-[#8E8E8E] focus:outline-none focus:border-[#8E8E8E]"
                        />

                        {error && <p className="text-[#ED4956] text-xs text-center mt-1">{error}</p>}

                        <button
                            type="submit"
                            className="w-full bg-[#0095F6] text-white font-semibold text-sm rounded-md py-1.5 mt-2 hover:bg-[#1877F2] transition-colors"
                        >
                            Log in
                        </button>
                    </form>
                </div>

                <div className="bg-white border border-[#DBDBDB] rounded-sm py-5 mt-3 text-center">
                    <p className="text-sm text-[#262626]">
                        Don't have an account?{" "}
                        <Link to="/register" className="text-[#0095F6] font-semibold">Sign up</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};