// posts.js (routes)
// CRUD operations for blog posts

const express = require('express');
const db = require('../db/database');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/posts
// @desc    Get all posts (with author name and comment count), newest first
router.get('/', (req, res) => {
  try {
    const posts = db
      .prepare(
        `SELECT posts.id, posts.title, posts.content, posts.created_at, posts.updated_at,
                users.id as author_id, users.name as author_name,
                (SELECT COUNT(*) FROM comments WHERE comments.post_id = posts.id) as comment_count
         FROM posts
         JOIN users ON posts.author_id = users.id
         ORDER BY posts.created_at DESC`
      )
      .all();
    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while fetching posts.' });
  }
});

// @route   GET /api/posts/:id
// @desc    Get a single post with its comments
router.get('/:id', (req, res) => {
  try {
    const post = db
      .prepare(
        `SELECT posts.id, posts.title, posts.content, posts.created_at, posts.updated_at,
                users.id as author_id, users.name as author_name
         FROM posts JOIN users ON posts.author_id = users.id
         WHERE posts.id = ?`
      )
      .get(req.params.id);

    if (!post) return res.status(404).json({ message: 'Post not found.' });

    const comments = db
      .prepare(
        `SELECT comments.id, comments.content, comments.created_at,
                users.id as author_id, users.name as author_name
         FROM comments JOIN users ON comments.author_id = users.id
         WHERE comments.post_id = ?
         ORDER BY comments.created_at ASC`
      )
      .all(req.params.id);

    res.json({ ...post, comments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while fetching the post.' });
  }
});

// @route   POST /api/posts
// @desc    Create a new post (requires login)
router.post('/', authenticateToken, (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required.' });
    }

    const result = db
      .prepare('INSERT INTO posts (title, content, author_id) VALUES (?, ?, ?)')
      .run(title, content, req.user.id);

    const newPost = db
      .prepare(
        `SELECT posts.id, posts.title, posts.content, posts.created_at,
                users.id as author_id, users.name as author_name
         FROM posts JOIN users ON posts.author_id = users.id WHERE posts.id = ?`
      )
      .get(result.lastInsertRowid);

    res.status(201).json(newPost);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while creating the post.' });
  }
});

// @route   PUT /api/posts/:id
// @desc    Edit a post (only the original author can edit)
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const { title, content } = req.body;
    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);

    if (!post) return res.status(404).json({ message: 'Post not found.' });
    if (post.author_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only edit your own posts.' });
    }

    db.prepare(
      'UPDATE posts SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
    ).run(title || post.title, content || post.content, req.params.id);

    const updated = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while updating the post.' });
  }
});

// @route   DELETE /api/posts/:id
// @desc    Delete a post (only the original author can delete)
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);

    if (!post) return res.status(404).json({ message: 'Post not found.' });
    if (post.author_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own posts.' });
    }

    db.prepare('DELETE FROM posts WHERE id = ?').run(req.params.id);
    res.json({ message: 'Post deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while deleting the post.' });
  }
});

module.exports = router;
