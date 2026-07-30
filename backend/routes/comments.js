// comments.js (routes)
// Add and delete comments on posts

const express = require('express');
const db = require('../db/database');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/comments/:postId
// @desc    Add a comment to a post (requires login)
router.post('/:postId', authenticateToken, (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Comment content is required.' });
    }

    const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(req.params.postId);
    if (!post) return res.status(404).json({ message: 'Post not found.' });

    const result = db
      .prepare('INSERT INTO comments (content, post_id, author_id) VALUES (?, ?, ?)')
      .run(content, req.params.postId, req.user.id);

    const newComment = db
      .prepare(
        `SELECT comments.id, comments.content, comments.created_at,
                users.id as author_id, users.name as author_name
         FROM comments JOIN users ON comments.author_id = users.id
         WHERE comments.id = ?`
      )
      .get(result.lastInsertRowid);

    res.status(201).json(newComment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while adding the comment.' });
  }
});

// @route   DELETE /api/comments/:id
// @desc    Delete a comment (only the comment's author can delete)
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found.' });

    if (comment.author_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own comments.' });
    }

    db.prepare('DELETE FROM comments WHERE id = ?').run(req.params.id);
    res.json({ message: 'Comment deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while deleting the comment.' });
  }
});

module.exports = router;
