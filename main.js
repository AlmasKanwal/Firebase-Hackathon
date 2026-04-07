import {
    auth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut,
    GoogleAuthProvider,
    signInWithPopup,
    db,
    doc,
    setDoc,
    getDoc,
    collection,
    onSnapshot,
    deleteDoc,
    updateDoc,
    query,
    where,
    orderBy,
    serverTimestamp,
    addDoc
} from './firebase.config.js';

// ===========================
// Global Variables
// ===========================
let editBlogId = null;
let blogModalInstance = null;
let currentUser = null;

// ===========================
// Utility: Escape HTML
// ===========================
function escapeHtml(text) {
    if (!text) return '';
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// ===========================
// Utility: Show Toast
// ===========================
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `ak-toast ak-toast-${type}`;
    toast.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// ===========================
// Navbar Management
// ===========================
function updateNavbar(user) {
    const navLogin = document.getElementById('navLogin');
    const navSignup = document.getElementById('navSignup');
    const navProfile = document.getElementById('navProfile');
    const navLogout = document.getElementById('navLogout');

    if (user) {
        if (navLogin) navLogin.style.display = 'none';
        if (navSignup) navSignup.style.display = 'none';
        if (navProfile) navProfile.style.display = 'block';
        if (navLogout) navLogout.style.display = 'block';
    } else {
        if (navLogin) navLogin.style.display = 'block';
        if (navSignup) navSignup.style.display = 'block';
        if (navProfile) navProfile.style.display = 'none';
        if (navLogout) navLogout.style.display = 'none';
    }
}

// ===========================
// Auth State Observer
// ===========================
onAuthStateChanged(auth, (user) => {
    currentUser = user;
    updateNavbar(user);

    const path = window.location.pathname;

    // Profile page: require auth
    if (path.includes('profile.html')) {
        if (!user) {
            window.location.href = 'login.html';
            return;
        }
        const userEmailEl = document.getElementById('userEmail');
        if (userEmailEl) userEmailEl.textContent = user.email;
        loadProfileBlogs(user);
    }

    // Home page: load all blogs
    if (path.includes('index.html') || path === '/' || path.endsWith('/')) {
        loadHomeBlogs(user);
    }

    // Blog detail page
    if (path.includes('blog.html')) {
        loadBlogDetail(user);
    }
});

// ===========================
// Logout
// ===========================
document.addEventListener('click', async (e) => {
    if (e.target.closest('#logoutBtn')) {
        try {
            await signOut(auth);
            showToast('Logged out successfully!');
            window.location.href = 'index.html';
        } catch (err) {
            showToast('Logout failed: ' + err.message, 'error');
        }
    }
});

// ===========================
// Signup
// ===========================
const signupForm = document.getElementById('signupForm');
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const signupBtn = document.getElementById('signupBtn');
        const email = document.getElementById('signupEmail').value.trim();
        const pass = document.getElementById('signupPass').value;

        if (!email || !pass) return showToast('Please fill all fields!', 'error');
        if (pass.length < 6) return showToast('Password must be at least 6 characters!', 'error');

        signupBtn.disabled = true;
        signupBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating...';

        try {
            await createUserWithEmailAndPassword(auth, email, pass);
            showToast('Account created! Please login.');
            setTimeout(() => window.location.href = 'login.html', 1200);
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            signupBtn.disabled = false;
            signupBtn.innerHTML = '<i class="fas fa-user-plus"></i> Create Account';
        }
    });
}

// ===========================
// Login
// ===========================
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const loginBtn = document.getElementById('loginBtn');
        const email = document.getElementById('loginEmail').value.trim();
        const pass = document.getElementById('loginPass').value;

        if (!email || !pass) return showToast('Please fill all fields!', 'error');

        loginBtn.disabled = true;
        loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';

        try {
            await signInWithEmailAndPassword(auth, email, pass);
            showToast('Welcome back!');
            setTimeout(() => window.location.href = 'index.html', 1200);
        } catch (err) {
            showToast('Invalid email or password!', 'error');
        } finally {
            loginBtn.disabled = false;
            loginBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
        }
    });
}

// ===========================
// Load Home Blogs (All Blogs)
// ===========================
function loadHomeBlogs(user) {
    const blogsList = document.getElementById('blogsList');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const noBlogsMessage = document.getElementById('noBlogsMessage');

    if (!blogsList) return;

    if (loadingSpinner) loadingSpinner.style.display = 'block';

    // Simple query without orderBy to avoid index requirement
    const q = query(collection(db, 'blogs'));

    onSnapshot(q, (snapshot) => {
        if (loadingSpinner) loadingSpinner.style.display = 'none';
        blogsList.innerHTML = '';

        if (snapshot.empty) {
            if (noBlogsMessage) noBlogsMessage.style.display = 'block';
            return;
        }

        if (noBlogsMessage) noBlogsMessage.style.display = 'none';

        // Sort client-side by createdAt descending
        const blogs = [];
        snapshot.forEach(docSnap => blogs.push({ id: docSnap.id, ...docSnap.data() }));
        blogs.sort((a, b) => {
            const aTime = a.createdAt?.seconds || 0;
            const bTime = b.createdAt?.seconds || 0;
            return bTime - aTime;
        });

        blogs.forEach(data => {
            const blogId = data.id;
            const isOwner = user && data.uid === user.uid;
            const col = document.createElement('div');
            col.className = 'col-md-6 col-lg-4';

            const dateStr = data.createdAt
                ? new Date(data.createdAt.seconds * 1000).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                : 'Just now';

            col.innerHTML = `
                <div class="blog-card">
                    <div class="blog-card-badge">
                        <i class="fas fa-user-circle"></i>
                        <span>${escapeHtml(data.authorEmail ? data.authorEmail.split('@')[0] : 'Anonymous')}</span>
                    </div>
                    <h3>${escapeHtml(data.title)}</h3>
                    <p>${escapeHtml(data.content.substring(0, 150))}${data.content.length > 150 ? '...' : ''}</p>
                    <div class="blog-card-footer">
                        <span class="blog-date"><i class="fas fa-calendar-alt"></i> ${dateStr}</span>
                        <a href="blog.html?id=${blogId}" class="btn-read-more">
                            <i class="fas fa-book-open"></i> Read More
                        </a>
                    </div>
                    ${isOwner ? `
                        <div class="blog-actions">
                            <button class="btn-edit" data-id="${blogId}" data-title="${escapeHtml(data.title)}" data-content="${escapeHtml(data.content)}">
                                <i class="fas fa-edit"></i> Edit
                            </button>
                            <button class="btn-delete" data-id="${blogId}">
                                <i class="fas fa-trash-alt"></i> Delete
                            </button>
                        </div>
                    ` : ''}
                </div>
            `;
            blogsList.appendChild(col);
        });

        attachBlogActions();
    }, (err) => {
        if (loadingSpinner) loadingSpinner.style.display = 'none';
        console.error('Error loading blogs:', err);
        showToast('Error loading blogs. Check Firestore rules.', 'error');
    });
}

// ===========================
// Load Profile Blogs (User Only)
// ===========================
function loadProfileBlogs(user) {
    const blogsList = document.getElementById('blogsList');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const noBlogsMessage = document.getElementById('noBlogsMessage');

    if (!blogsList) return;

    if (loadingSpinner) loadingSpinner.style.display = 'block';

    const q = query(collection(db, 'blogs'), where('uid', '==', user.uid));

    onSnapshot(q, (snapshot) => {
        if (loadingSpinner) loadingSpinner.style.display = 'none';
        blogsList.innerHTML = '';

        if (snapshot.empty) {
            if (noBlogsMessage) noBlogsMessage.style.display = 'block';
            return;
        }

        if (noBlogsMessage) noBlogsMessage.style.display = 'none';

        const blogs = [];
        snapshot.forEach(docSnap => blogs.push({ id: docSnap.id, ...docSnap.data() }));
        blogs.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

        blogs.forEach(data => {
            const blogId = data.id;
            const col = document.createElement('div');
            col.className = 'col-md-6 col-lg-4';

            const dateStr = data.createdAt
                ? new Date(data.createdAt.seconds * 1000).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                : 'Just now';

            col.innerHTML = `
                <div class="blog-card">
                    <h3>${escapeHtml(data.title)}</h3>
                    <p>${escapeHtml(data.content.substring(0, 150))}${data.content.length > 150 ? '...' : ''}</p>
                    <div class="blog-card-footer">
                        <span class="blog-date"><i class="fas fa-calendar-alt"></i> ${dateStr}</span>
                        <a href="blog.html?id=${blogId}" class="btn-read-more">
                            <i class="fas fa-book-open"></i> Read More
                        </a>
                    </div>
                    <div class="blog-actions">
                        <button class="btn-edit" data-id="${blogId}" data-title="${escapeHtml(data.title)}" data-content="${escapeHtml(data.content)}">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-delete" data-id="${blogId}">
                            <i class="fas fa-trash-alt"></i> Delete
                        </button>
                    </div>
                </div>
            `;
            blogsList.appendChild(col);
        });

        attachBlogActions();
    }, (err) => {
        if (loadingSpinner) loadingSpinner.style.display = 'none';
        console.error('Error loading profile blogs:', err);
    });
}

// ===========================
// Attach Edit / Delete Actions
// ===========================
function attachBlogActions() {
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.onclick = async () => {
            const blogId = btn.getAttribute('data-id');
            try {
                const blogDoc = await getDoc(doc(db, 'blogs', blogId));
                if (blogDoc.exists()) {
                    const data = blogDoc.data();
                    editBlogId = blogId;
                    document.getElementById('modalTitle').innerHTML = '<i class="fas fa-edit"></i> Edit Blog';
                    document.getElementById('blogTitleInput').value = data.title;
                    document.getElementById('blogContentInput').value = data.content;
                    openBlogModal();
                }
            } catch (err) {
                showToast('Error loading blog!', 'error');
            }
        };
    });

    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.onclick = async () => {
            const blogId = btn.getAttribute('data-id');
            if (!confirm('Delete this blog? This cannot be undone.')) return;
            try {
                await deleteDoc(doc(db, 'blogs', blogId));
                showToast('Blog deleted successfully!');
            } catch (err) {
                showToast('Error deleting blog!', 'error');
            }
        };
    });
}

// ===========================
// Blog Modal: Open / Save
// ===========================
function openBlogModal() {
    const modalEl = document.getElementById('blogModal');
    if (!modalEl) return;
    if (!blogModalInstance) blogModalInstance = new bootstrap.Modal(modalEl);
    blogModalInstance.show();
}

const createBlogBtn = document.getElementById('createBlogBtn');
if (createBlogBtn) {
    createBlogBtn.addEventListener('click', () => {
        if (!currentUser) {
            window.location.href = 'login.html';
            return;
        }
        editBlogId = null;
        const titleEl = document.getElementById('modalTitle');
        if (titleEl) titleEl.innerHTML = '<i class="fas fa-plus"></i> Create New Blog';
        const t = document.getElementById('blogTitleInput');
        const c = document.getElementById('blogContentInput');
        if (t) t.value = '';
        if (c) c.value = '';
        openBlogModal();
    });
}

const saveBlogBtn = document.getElementById('saveBlogBtn');
if (saveBlogBtn) {
    saveBlogBtn.addEventListener('click', async () => {
        if (!currentUser) return showToast('Please login first!', 'error');

        const title = document.getElementById('blogTitleInput')?.value.trim();
        const content = document.getElementById('blogContentInput')?.value.trim();

        if (!title || !content) return showToast('Please fill in title and content!', 'error');

        saveBlogBtn.disabled = true;
        saveBlogBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

        try {
            if (editBlogId) {
                await updateDoc(doc(db, 'blogs', editBlogId), { title, content });
                showToast('Blog updated successfully!');
            } else {
                await addDoc(collection(db, 'blogs'), {
                    title,
                    content,
                    uid: currentUser.uid,
                    authorEmail: currentUser.email,
                    createdAt: serverTimestamp()
                });
                showToast('Blog published successfully!');
            }

            blogModalInstance?.hide();
            editBlogId = null;
        } catch (err) {
            showToast('Error saving blog: ' + err.message, 'error');
        } finally {
            saveBlogBtn.disabled = false;
            saveBlogBtn.innerHTML = '<i class="fas fa-save"></i> Save Blog';
        }
    });
}

// ===========================
// Single Blog Detail Page
// ===========================
async function loadBlogDetail(user) {
    const urlParams = new URLSearchParams(window.location.search);
    const blogId = urlParams.get('id');

    const loadingSpinner = document.getElementById('loadingSpinner');
    const blogDetail = document.getElementById('blogDetail');
    const errorMessage = document.getElementById('errorMessage');

    if (!blogId) {
        if (loadingSpinner) loadingSpinner.style.display = 'none';
        if (errorMessage) errorMessage.style.display = 'block';
        return;
    }

    try {
        const docSnap = await getDoc(doc(db, 'blogs', blogId));
        if (loadingSpinner) loadingSpinner.style.display = 'none';

        if (docSnap.exists()) {
            const data = docSnap.data();

            document.getElementById('blogDetailTitle').textContent = data.title;
            document.getElementById('blogDetailContent').textContent = data.content;

            const dateEl = document.getElementById('blogDetailDate');
            if (dateEl && data.createdAt) {
                dateEl.textContent = new Date(data.createdAt.seconds * 1000).toLocaleDateString('en-US', {
                    year: 'numeric', month: 'long', day: 'numeric'
                });
            }

            const authorEl = document.getElementById('blogDetailAuthor');
            if (authorEl) authorEl.textContent = data.authorEmail || 'Anonymous';

            if (blogDetail) blogDetail.style.display = 'block';
        } else {
            if (errorMessage) errorMessage.style.display = 'block';
        }
    } catch (err) {
        console.error('Error loading blog detail:', err);
        if (loadingSpinner) loadingSpinner.style.display = 'none';
        if (errorMessage) errorMessage.style.display = 'block';
    }
}

// ===========================
// Init Bootstrap Modal
// ===========================
document.addEventListener('DOMContentLoaded', () => {
    const modalEl = document.getElementById('blogModal');
    if (modalEl) blogModalInstance = new bootstrap.Modal(modalEl);
});