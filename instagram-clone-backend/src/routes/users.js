import express from 'express';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get("/me", authMiddleware, (req, res) => {
    const db = req.app.locals.db;

    const user = db.prepare(
        `SELECT id, username, email, full_name, bio, profile_pic_url, is_private, created_at FROM users WHERE id = ?`
    ).get(req.userId);

    if(!user) {
        return res.status(404).json({ error: "User not found" });
    }

    res.json({ user });
});

router.patch("/me", authMiddleware, (req, res) => {
    const db = req.app.locals.db;
    const { full_name, bio, profile_pic_url, is_private } = req.body;

    const fields = [];
    const values = [];

    if (full_name !== undefined) { fields.push("full_name = ?"); values.push(full_name); }
    if (bio !== undefined) { fields.push("bio = ?"); values.push(bio); }
    if (profile_pic_url !== undefined) { fields.push("profile_pic_url = ?"); values.push(profile_pic_url); }
    if (is_private !== undefined) { fields.push("is_private = ?"); values.push(is_private ? 1 : 0); }

    if (fields.length === 0) {
        return res.status(400).json({ error: "No valid fields to update" });
    }

    fields.push("updated_at = CURRENT_TIMESTAMP");
    values.push(req.userId);

    db.prepare(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`).run(...values);

    const updatedUser = db.prepare(
        `SELECT id, username, email, full_name, bio, profile_pic_url, is_private, created_at, updated_at
         FROM users WHERE id = ?`
    ).get(req.userId);

    res.json({ user: updatedUser });
});

router.get("/:username", authMiddleware, (req, res) => {
    const db = req.app.locals.db;
    const username = req.params.username.toLowerCase();

    const user = db.prepare(
        `SELECT id, username, full_name, bio, profile_pic_url, is_private, created_at FROM users WHERE username = ?`
    ).get(username);

    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }

    const isFollowing = db.prepare(
        `SELECT id FROM follows WHERE follower_id = ? AND following_id = ?`
    ).get(req.userId, user.id);

    res.json({
        user: {
            ...user,
            is_following: !!isFollowing,
        },
    });
});

router.get("/:username/posts", (req, res) => {
    const db = req.app.locals.db;
    const username = req.params.username.toLowerCase();

    const user = db.prepare(
        `SELECT id FROM users WHERE username = ?`
    ).get(username);

    if(!user) {
        return res.status(404).json({ error: "User not found" });
    }

    const posts = db.prepare(
        `SELECT id, image_url, caption, created_at FROM posts WHERE user_id = ? ORDER BY created_at DESC`
    ).all(user.id);

    res.json({ posts });
});

router.post("/:username/follow", authMiddleware, (req, res) => {
    const db = req.app.locals.db;
    const username = req.params.username.toLowerCase();

    const user = db.prepare(`SELECT id FROM users WHERE username = ?`).get(username);

    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }

    if (user.id === req.userId) {
        return res.status(400).json({ error: "You can't follow yourself" });
    }

    const existingFollow = db.prepare(
        `SELECT id FROM follows WHERE follower_id = ? AND following_id = ?`
    ).get(req.userId, user.id);

    if (existingFollow) {
        return res.status(409).json({ error: "You already follow this user" });
    }

    const info = db.prepare(
        `INSERT INTO follows (follower_id, following_id) VALUES (?, ?)`
    ).run(req.userId, user.id);

    const newFollow = db.prepare(
        `SELECT id, follower_id, following_id, created_at FROM follows WHERE id = ?`
    ).get(info.lastInsertRowid);

    res.status(201).json({ follow: newFollow });
});

router.get("/:username/followers", (req, res) => {
    const db = req.app.locals.db;
    const username = req.params.username.toLowerCase();

    const user = db.prepare(
        `SELECT id FROM users WHERE username = ?`
    ).get(username);

    if(!user) {
        return res.status(404).json({ error: "User not found" });
    }

    const followerList = db.prepare(
        `SELECT users.id, users.username, users.profile_pic_url
        FROM follows JOIN users ON follows.follower_id = users.id
        WHERE follows.following_id = ?`
    ).all(user.id);

    res.json({ followers: followerList });
});

router.get("/:username/following", (req, res) => {
    const db = req.app.locals.db;
    const username = req.params.username.toLowerCase();

    const user = db.prepare(
        `SELECT id FROM users WHERE username = ?`
    ).get(username);

    if(!user) {
        return res.status(404).json({ error: "User not found" });
    }

    const followingList = db.prepare(
        `SELECT users.id, users.username, users.profile_pic_url
        FROM follows JOIN users ON follows.following_id = users.id
        WHERE follows.follower_id = ?`
    ).all(user.id);

    res.json({ following: followingList });
});

router.delete("/:username/follow", authMiddleware, (req, res) => {
    const db = req.app.locals.db;
    const username = req.params.username.toLowerCase();

    const user = db.prepare(`SELECT id FROM users WHERE username = ?`).get(username);

    if(!user) {
        return res.status(404).json({ error: "User not found" });
    }

    const unFollow = db.prepare(
        `SELECT * FROM follows WHERE follower_id = ? AND following_id = ?`
    ).get(req.userId, user.id);

    if(!unFollow) {
        return res.status(404).json({ error: "You don't follow this user" })
    }

    db.prepare(`DELETE FROM follows WHERE id = ?`).run(unFollow.id);

    res.status(200).json({ message: "You have unfollowed this user" });
});

export default router;