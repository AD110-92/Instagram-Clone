import { createContext, useContext, useState, useEffect } from "react";
import client from "../api/client.js";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        const fetchCurrentUser = async () => {
            if (token) {
                try {
                    const response = await client.get("/users/me");
                    setCurrentUser(response.data.user);
                } catch {
                    setCurrentUser(null);
                }
            }
        };
        fetchCurrentUser();
    }, [token]);

    const login = (newToken) => {
        localStorage.setItem("token", newToken);
        setToken(newToken);
    };

    const logout = () => {
        localStorage.removeItem("token");
        setToken(null);
        setCurrentUser(null);
    };

    return (
        <AuthContext.Provider value={{ token, login, logout, currentUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}