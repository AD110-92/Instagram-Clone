import { useState } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client";

export default function CreatePost() {
    const [formData, setFormData] = useState({ image_url: "", caption: "" });
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData ({ ...formData, [e.target.name]: e.target.value });
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await client.post("/posts", formData);
            navigate("/home");
        } catch (err) {
            setError(err.response?.data?.error || "Something went wrong");
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <input
                name="image_url"
                placeholder="Image Url"
                value={formData.image_url}
                onChange={handleChange}
                required 
            />
            <textarea 
                name="caption"
                placeholder="Write a caption..."
                value={formData.caption}
                onChange={handleChange}
            />
            {error && <p style={{ color: "red"}}>{error}</p>}
            <button type="submit">Share</button>
        </form>
    );
}