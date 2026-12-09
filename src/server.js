import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initializeDatabase } from './db/database.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import postRoutes from './routes/posts.js';
import commentRoutes from './routes/comments.js';
import feedRoutes from './routes/feed.js';
import messageRoutes from './routes/messages.js';

const app = express();
const PORT = process.env.PORT;

app.use(cors());
app.use(express.json());
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/posts", postRoutes);
app.use("/api/v1/comments", commentRoutes);
app.use("/api/v1/feed", feedRoutes);
app.use("/api/v1/messages", messageRoutes);

app.get("/api/v1/health", (req, res) => {
    res.json({ status : "ok" })
});

function startServer() {
    try{
        const db = initializeDatabase();

        app.locals.db = db;

        app.listen(PORT, () => {
            console.log(`Server running on ${PORT}`);
        })
    } catch (err) {
        console.error("Failed to start server", err);
        process.exit(1);
    }
}

startServer();