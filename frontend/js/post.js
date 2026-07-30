// post.js
// Logic for the single post page (post.html) - shows the post, its comments,
// and lets logged-in users add/delete comments, and authors edit/delete posts.

const params = new URLSearchParams(window.location.search);
const postId = params.get('id');

const postDetail = document.getElementById('postDetail');
const commentsList = document.getElementById('commentsList');
const commentFormWrapper = document.getElementById('commentForm-wrapper');
const msg = document.getElementById('message');

async function loadPost() {
  if (!postId) {
    postDetail.innerHTML = '<p>No post specified.</p>';
    return;
  }

  try {
    const post = await api.get(`/posts/${postId}`);
    renderPost(post);
    renderComments(post.comments);
    renderCommentForm();
  } catch (err) {
    postDetail.innerHTML = '';
    msg.textContent = err.message;
    msg.className = 'message error';
  }
}

function renderPost(post) {
  const date = new Date(post.created_at).toLocaleDateString(undefined, {
    year: 'numeric', month: 'long', day: 'numeric',
  });
  const user = getCurrentUser();
  const isAuthor = user && user.id === post.author_id;

  postDetail.innerHTML = `
    <h1>${escapeHtml(post.title)}</h1>
    <div class="post-meta">By ${escapeHtml(post.author_name)} · ${date}</div>
    <div class="post-content">${escapeHtml(post.content)}</div>
    ${isAuthor ? `
      <div class="post-actions">
        <a class="btn btn-secondary" href="edit-post.html?id=${post.id}">Edit</a>
        <button class="btn btn-danger" id="deletePostBtn">Delete</button>
      </div>` : ''}
  `;

  if (isAuthor) {
    document.getElementById('deletePostBtn').addEventListener('click', async () => {
      if (!confirm('Are you sure you want to delete this post?')) return;
      try {
        await api.delete(`/posts/${post.id}`, true);
        window.location.href = 'index.html';
      } catch (err) {
        msg.textContent = err.message;
        msg.className = 'message error';
      }
    });
  }
}

function renderComments(comments) {
  if (!comments || comments.length === 0) {
    commentsList.innerHTML = '<p class="loading">No comments yet. Start the conversation!</p>';
    return;
  }
  const user = getCurrentUser();

  commentsList.innerHTML = comments
    .map((c) => {
      const date = new Date(c.created_at).toLocaleString();
      const canDelete = user && user.id === c.author_id;
      return `
        <div class="comment" data-id="${c.id}">
          <div class="comment-meta">
            <span><strong>${escapeHtml(c.author_name)}</strong> · ${date}</span>
            ${canDelete ? `<button class="comment-delete" data-id="${c.id}">Delete</button>` : ''}
          </div>
          <div>${escapeHtml(c.content)}</div>
        </div>
      `;
    })
    .join('');

  commentsList.querySelectorAll('.comment-delete').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-id');
      if (!confirm('Delete this comment?')) return;
      try {
        await api.delete(`/comments/${id}`, true);
        loadPost();
      } catch (err) {
        msg.textContent = err.message;
        msg.className = 'message error';
      }
    });
  });
}

function renderCommentForm() {
  if (!isLoggedIn()) {
    commentFormWrapper.innerHTML = `<p><a href="login.html">Login</a> to leave a comment.</p>`;
    return;
  }

  commentFormWrapper.innerHTML = `
    <form id="commentForm">
      <textarea id="commentContent" rows="3" placeholder="Write a comment..." required></textarea>
      <button type="submit" class="btn btn-primary">Post Comment</button>
    </form>
  `;

  document.getElementById('commentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const content = document.getElementById('commentContent').value;
    try {
      await api.post(`/comments/${postId}`, { content }, true);
      loadPost();
    } catch (err) {
      msg.textContent = err.message;
      msg.className = 'message error';
    }
  });
}

renderNav();
loadPost();
