import { useState, useEffect } from "react";
import client from "../api/client.js";

export default function Profile() {
    const [user, setUser] = useState(null);
    const [error, setError] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({ full_name: "", bio: "", profile_pic_url: "", is_private: false });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await client.get("/users/me");
                setUser(response.data.user);
                setFormData({
                    full_name: response.data.user.full_name || "",
                    bio: response.data.user.bio || "",
                    profile_pic_url: response.data.user.profile_pic_url || "",
                    is_private: !!response.data.user.is_private,
                });
            } catch (err) {
                setError(err.response?.data?.error || "Something went wrong");
            }
        };
        fetchProfile();
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await client.patch("/users/me", formData);
            setUser(response.data.user);
            setIsEditing(false);
        } catch (err) {
            setError(err.response?.data?.error || "Something went wrong");
        }
    };

    if (error) return <p style={{ color: "red" }}>{error}</p>;
    if (!user) return <p>Loading...</p>;

    return (
        <div>
            {!isEditing ? (
                <>
                    <img src={user.profile_pic_url || "https://via.placeholder.com/100"} alt="profile" style={{ width: "100px", borderRadius: "50%" }} />
                    <h2>{user.username}</h2>
                    <p>{user.full_name}</p>
                    <p>{user.bio}</p>
                    <button onClick={() => setIsEditing(true)}>Edit Profile</button>
                </>
            ) : (
                <form onSubmit={handleSubmit}>
                    <input name="full_name" value={formData.full_name} onChange={handleChange} placeholder="Full name" />
                    <textarea name="bio" value={formData.bio} onChange={handleChange} placeholder="Bio" maxLength={150} />
                    <input name="profile_pic_url" value={formData.profile_pic_url} onChange={handleChange} placeholder="Profile picture URL" />
                    <label>
                        <input type="checkbox" name="is_private" checked={formData.is_private} onChange={handleChange} />
                        Private account
                    </label>
                    <button type="submit">Save</button>
                    <button type="button" onClick={() => setIsEditing(false)}>Cancel</button>
                </form>
            )}
        </div>
    );
}