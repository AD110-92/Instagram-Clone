import express from 'express';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.post("/:username", authMiddleware, (req, res) => {
    const db = req.app.locals.db;
    const username = req.params.username.toLowerCase();
    const { text } = req.body ?? {};

    if(!text || !text.trim()) {
        return res.status(400).json({ error: "Message text is required" });
    }

    const user = db.prepare(`SELECT * FROM users WHERE username = ?`).get(username);
    
    if(!user) {
        return res.status(404).json({ error: "User not found" });
    }

    if(user.id === req.userId) {
        return res.status(400).json({ error: "You can't message yourself" });
    }

    const info = db.prepare(
        `INSERT INTO messages (sender_id, receiver_id, text) VALUES (?, ?, ?)`
    ).run(req.userId, user.id, text.trim());

    const newMessage = db.prepare(
        `SELECT id, sender_id, receiver_id, text, created_at FROM messages WHERE id = ?`
    ).get(info.lastInsertRowid);

    res.status(201).json(newMessage);
});

router.get("/:username", authMiddleware, (req, res) => {
    const db = req.app.locals.db;
    const username = req.params.username.toLowerCase();

    const user = db.prepare(`SELECT id FROM users WHERE username = ?`).get(username);

    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }

    const messages = db.prepare(
        `SELECT id, sender_id, receiver_id, text, created_at FROM messages 
        WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?) 
        ORDER BY created_at ASC`
    ).all(req.userId, user.id, user.id, req.userId);

    res.json({ messages });
});

router.get("/", authMiddleware, (req, res) => {
    const db = req.app.locals.db;

    const inbox = db.prepare(`
        SELECT
          users.id AS user_id,
          users.username,
          users.profile_pic_url,
          messages.text AS last_message,
          conversations.last_message_time
        FROM (
          SELECT
            CASE WHEN sender_id = ? THEN receiver_id ELSE sender_id END AS other_user_id,
            MAX(created_at) AS last_message_time
          FROM messages
          WHERE sender_id = ? OR receiver_id = ?
          GROUP BY other_user_id
        ) AS conversations
        JOIN users ON users.id = conversations.other_user_id
        JOIN messages ON messages.created_at = conversations.last_message_time
          AND (
            (messages.sender_id = ? AND messages.receiver_id = conversations.other_user_id)
            OR (messages.receiver_id = ? AND messages.sender_id = conversations.other_user_id)
          )
        ORDER BY conversations.last_message_time DESC
    `).all(req.userId, req.userId, req.userId, req.userId, req.userId);

    res.json({ inbox });
});

export default router;