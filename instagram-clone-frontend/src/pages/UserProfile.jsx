import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import client from "../api/client.js";

export default function UserProfile() {
    const { username } = useParams();
    const [user, setUser] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await client.get(`/users/${username}`);
                setUser(response.data.user);
            } catch (err) {
                setError(err.response?.data?.error || "Something went wrong");
            }
        };
        fetchUser();
    }, [username]);

    const handleFollowToggle = async () => {
        try {
            if (user.is_following) {
                await client.delete(`/users/${username}/follow`);
                setUser({ ...user, is_following: false });
            } else {
                await client.post(`/users/${username}/follow`);
                setUser({ ...user, is_following: true });
            }
        } catch (err) {
            setError(err.response?.data?.error || "Something went wrong");
        }
    };

    if (error) return <p style={{ color: "red" }}>{error}</p>;
    if (!user) return <p>Loading...</p>;

    return (
        <div className="max-w-[630px] mx-auto px-4 pt-10">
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
                            onClick={handleFollowToggle}
                            className={
                                user.is_following
                                    ? "text-sm font-semibold text-[#262626] bg-[#EFEFEF] rounded-md px-5 py-1.5 hover:bg-[#DBDBDB] transition-colors"
                                    : "text-sm font-semibold text-white bg-[#0095F6] rounded-md px-5 py-1.5 hover:bg-[#1877F2] transition-colors"
                            }
                        >
                            {user.is_following ? "Following" : "Follow"}
                        </button>
                    </div>
                    <p className="font-semibold text-sm text-[#262626]">{user.full_name}</p>
                    <p className="text-sm text-[#262626] whitespace-pre-line">{user.bio}</p>
                </div>
            </div>
        </div>
    );
}