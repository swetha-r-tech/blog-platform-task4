// main.js
// Logic for the home page (index.html) - fetches and displays all posts

async function loadPosts() {
  const postsList = document.getElementById('postsList');
  const msg = document.getElementById('message');

  try {
    const posts = await api.get('/posts');

    if (posts.length === 0) {
      postsList.innerHTML = '<p class="loading">No posts yet. Be the first to write one!</p>';
      return;
    }

    postsList.innerHTML = posts
      .map((post) => {
        const date = new Date(post.created_at).toLocaleDateString(undefined, {
          year: 'numeric', month: 'short', day: 'numeric',
        });
        const excerpt = post.content.length > 180 ? post.content.slice(0, 180) + '…' : post.content;
        return `
          <div class="post-card">
            <h2><a href="post.html?id=${post.id}">${escapeHtml(post.title)}</a></h2>
            <div class="post-meta">By ${escapeHtml(post.author_name)} · ${date} · ${post.comment_count} comment${post.comment_count === 1 ? '' : 's'}</div>
            <p class="post-excerpt">${escapeHtml(excerpt)}</p>
          </div>
        `;
      })
      .join('');
  } catch (err) {
    msg.textContent = err.message;
    msg.className = 'message error';
    postsList.innerHTML = '';
  }
}

// Only logged-in users should see the "New Post" button on the home page
document.addEventListener('DOMContentLoaded', () => {
  const newPostBtn = document.getElementById('newPostBtn');
  if (newPostBtn && !isLoggedIn()) {
    newPostBtn.style.display = 'none';
  }
  loadPosts();
});
