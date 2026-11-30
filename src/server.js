import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeDatabase } from './db/database.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/api/v1/health", (req, res) => {
    res.json({ status : "ok" })
})

async function startServer() {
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