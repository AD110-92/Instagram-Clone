import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initializeDatabase } from './db/database.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);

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