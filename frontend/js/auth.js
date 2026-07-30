// auth.js
// Handles storing/retrieving the logged-in user's session in localStorage,
// and renders the login/logout links in the navbar on every page.

function saveSession(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

function getCurrentUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

function isLoggedIn() {
  return !!localStorage.getItem('token');
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
}

// Redirect to login if a page requires authentication (create/edit post pages)
function requireLogin() {
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
  }
}

// Fills in the navbar links depending on whether someone is logged in
function renderNav() {
  const navLinks = document.getElementById('navLinks');
  if (!navLinks) return;

  const user = getCurrentUser();
  if (user) {
    navLinks.innerHTML = `
      <span class="user-name">Hi, ${escapeHtml(user.name)}</span>
      <a href="create-post.html">New Post</a>
      <button id="logoutBtn">Logout</button>
    `;
    document.getElementById('logoutBtn').addEventListener('click', logout);
  } else {
    navLinks.innerHTML = `
      <a href="login.html">Login</a>
      <a href="register.html">Register</a>
    `;
  }
}

// Basic HTML-escaping to avoid injecting raw user content into the page
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', renderNav);
