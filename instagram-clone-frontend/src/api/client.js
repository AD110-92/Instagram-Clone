import axios from 'axios';

const client = axios.create({
    baseURL: "http://localhost:3000/api/v1",
});

client.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if(token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },

    error => Promise.reject(error),
);

export default client;