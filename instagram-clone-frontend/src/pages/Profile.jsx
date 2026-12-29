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
        <div className="max-w-[630px] mx-auto px-4 pt-10">
            {!isEditing ? (
                <div className="flex items-start gap-10">
                    <img
                        src={user.profile_pic_url || "https://via.placeholder.com/150"}
                        alt="profile"
                        className="w-36 h-36 rounded-full object-cover flex-shrink-0 border border-[#DBDBDB]"
                    />
                    <div className="flex-1">
                        <div className="flex items-center gap-4 mb-4">
                            <h2 className="text-xl text-[#262626]">{user.username}</h2>
                            <button
                                onClick={() => setIsEditing(true)}
                                className="text-sm font-semibold text-[#262626] bg-[#EFEFEF] rounded-md px-4 py-1.5 hover:bg-[#DBDBDB] transition-colors"
                            >
                                Edit profile
                            </button>
                        </div>
                        <p className="font-semibold text-sm text-[#262626]">{user.full_name}</p>
                        <p className="text-sm text-[#262626] whitespace-pre-line">{user.bio}</p>
                    </div>
                </div>
            ) : (
            // edit form below
                <div className="max-w-[500px]">
                    <h2 className="text-lg font-semibold text-[#262626] mb-6">Edit profile</h2>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                    <label className="block text-sm font-semibold text-[#262626] mb-1">Name</label>
                    <input
                        name="full_name"
                        value={formData.full_name}
                        onChange={handleChange}
                        className="w-full bg-[#FAFAFA] border border-[#DBDBDB] rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-[#8E8E8E]"
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-[#262626] mb-1">Bio</label>
                    <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleChange}
                        maxLength={150}
                        rows={3}
                        className="w-full bg-[#FAFAFA] border border-[#DBDBDB] rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-[#8E8E8E] resize-none"
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-[#262626] mb-1">Profile picture URL</label>
                    <input
                        name="profile_pic_url"
                        value={formData.profile_pic_url}
                        onChange={handleChange}
                        className="w-full bg-[#FAFAFA] border border-[#DBDBDB] rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-[#8E8E8E]"
                    />
                </div>

                <label className="flex items-center gap-2 text-sm text-[#262626]">
                    <input
                        type="checkbox"
                        name="is_private"
                        checked={formData.is_private}
                        onChange={handleChange}
                    />
                    Private account
                </label>

                {error && <p className="text-[#ED4956] text-xs">{error}</p>}

                <div className="flex gap-2 mt-2">
                    <button
                        type="submit"
                        className="bg-[#0095F6] text-white font-semibold text-sm rounded-md px-6 py-1.5 hover:bg-[#1877F2] transition-colors"
                    >
                        Save
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="bg-[#EFEFEF] text-[#262626] font-semibold text-sm rounded-md px-6 py-1.5 hover:bg-[#DBDBDB] transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
            )}
        </div>
    );
}