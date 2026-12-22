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
        <div>
            <img src={user.profile_pic_url || "https://via.placeholder.com/100"} alt="profile" style={{ width: "100px", borderRadius: "50%" }} />
            <h2>{user.username}</h2>
            <p>{user.full_name}</p>
            <p>{user.bio}</p>
            <button onClick={handleFollowToggle}>
                {user.is_following ? "Unfollow" : "Follow"}
            </button>
        </div>
    );
}