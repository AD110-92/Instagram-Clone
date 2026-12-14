import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET

router.post("/register", async (req, res) => {
    const {email, username, password} = req.body ?? {};
    const db = req.app.locals.db;

    if (!email || !username || !password) {
        return res.status(400).json({error: "All fields are required"});
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim().toLowerCase();

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const stmt = db.prepare(
            `INSERT INTO users (email, username, password_hash) VALUES (?, ?, ?)`
        );
        const info = stmt.run(email, username, hashedPassword);

        const token = jwt.sign({ 
            userID: info.lastInsertRowid }, JWT_SECRET, {expiresIn: "7d",
        });

        res.status(201).json({
            message: "User created",
            token,
            user: { id: info.infoLastInsertRowid, email: cleanEmail, username: cleanUsername },
        });
    } catch (err) {
        if (err.code === `SQLITE_CONSTRAINT_UNIQUE`) {
            return res.status(409).json({error: "Email or Username already exists"});
        }
        console.error(err);
        res.status(500).json({ error: "Internal server error"});
    }
});

router.post("/login", async (req, res) => {
    const {username, password} = req.body;
    const db = req.app.locals.db;

    if (!username || !password) {
        return res.status(400).json({ error: "Username and Password are required" });
    }

    try {
        const cleanUsername = username.trim().toLowerCase();
        const user = db.prepare(`SELECT * FROM users WHERE username = ?`).get(username);
        if (!user) {
            return res.status(401).json({ error: `Invalid credentials`});
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ error: `Invalid Credentials` });
        }

        const token = jwt.sign({
            userID: user.id, "test": "test" }, JWT_SECRET, {expiresIn: "7d",
        });

        res.json({
            token,
            user: { id: user.id, username: cleanUsername, email: user.email },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: `Internal server error` });
    }
});

export default router;