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
    getDocs, 
    query, 
    where, 
    deleteDoc, 
    updateDoc,
    onSnapshot,
    orderBy,
    serverTimestamp
} from './firebase.config.js';

// ===========================
// Global Variables
// ===========================
let editBlogId = null;
let blogModalInstance = null;

// ===========================
// Navbar Management
// ===========================
const updateNavbar = (user) => {
    const navLogin = document.getElementById('navLogin');
    const navSignup = document.getElementById('navSignup');
    const navProfile = document.getElementById('navProfile');
    const navLogout = document.getElementById('navLogout');
    
    if (user) {
        // User is logged in
        if (navLogin) navLogin.style.display = 'none';
        if (navSignup) navSignup.style.display = 'none';
        if (navProfile) navProfile.style.display = 'block';
        if (navLogout) navLogout.style.display = 'block';
    } else {
        // User is logged out
        if (navLogin) navLogin.style.display = 'block';
        if (navSignup) navSignup.style.display = 'block';
        if (navProfile) navProfile.style.display = 'block';
        if (navLogout) navLogout.style.display = 'none';
    }
};

// ===========================
// Auth State Observer
// ===========================
onAuthStateChanged(auth, (user) => {
    updateNavbar(user);
    
    // Update user email on profile page
    if (window.location.pathname.includes('profile.html')) {
        const userEmailElement = document.getElementById('userEmail');
        if (userEmailElement && user) {
            userEmailElement.textContent = `${user.email}'s Blogs`;
        }
    }
});

// ===========================
// Logout Functionality
// ===========================
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
        try {
            await signOut(auth);
            alert('Logged out successfully!');
            window.location.href = 'index.html';
        } catch (error) {
            console.error('Error logging out:', error);
            alert('Error logging out: ' + error.message);
        }
    });
}

// ===========================
// Signup Functionality
// ===========================
const signupBtn = document.getElementById('signupBtn');
const signupForm = document.getElementById('signupForm');

if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('signupEmail').value.trim();
        const pass = document.getElementById('signupPass').value;
        
        if (!email || !pass) {
            alert('Please fill in all fields!');
            return;
        }
        
        if (pass.length < 6) {
            alert('Password must be at least 6 characters long!');
            return;
        }
        
        try {
            signupBtn.disabled = true;
            signupBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';
            
            await createUserWithEmailAndPassword(auth, email, pass);
            alert('Account created successfully!');
            window.location.href = 'profile.html';
        } catch (error) {
            console.error('Signup error:', error);
            alert('Error: ' + error.message);
        } finally {
            if (signupBtn) {
                signupBtn.disabled = false;
                signupBtn.innerHTML = '<i class="fas fa-user-plus"></i> Create Account';
            }
        }
    });
}

// ===========================
// Google Signup/Login
// ===========================
const signupGoogleBtn = document.getElementById('signupGoogleBtn');
const loginGoogleBtn = document.getElementById('loginGoogleBtn');
const googleProvider = new GoogleAuthProvider();

if (signupGoogleBtn) {
    signupGoogleBtn.addEventListener('click', async () => {
        try {
            signupGoogleBtn.disabled = true;
            signupGoogleBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Connecting...';
            
            await signInWithPopup(auth, googleProvider);
            window.location.href = 'profile.html';
        } catch (error) {
            console.error('Google signup error:', error);
            alert('Error: ' + error.message);
            signupGoogleBtn.disabled = false;
            signupGoogleBtn.innerHTML = '<i class="fab fa-google"></i> Signup with Google';
        }
    });
}

if (loginGoogleBtn) {
    loginGoogleBtn.addEventListener('click', async () => {
        try {
            loginGoogleBtn.disabled = true;
            loginGoogleBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Connecting...';
            
            await signInWithPopup(auth, googleProvider);
            window.location.href = 'profile.html';
        } catch (error) {
            console.error('Google login error:', error);
            alert('Error: ' + error.message);
            loginGoogleBtn.disabled = false;
            loginGoogleBtn.innerHTML = '<i class="fab fa-google"></i> Login with Google';
        }
    });
}

// ===========================
// Login Functionality
// ===========================
const loginBtn = document.getElementById('loginBtn');
const loginForm = document.getElementById('loginForm');

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value.trim();
        const pass = document.getElementById('loginPass').value;
        
        if (!email || !pass) {
            alert('Please fill in all fields!');
            return;
        }
        
        try {
            loginBtn.disabled = true;
            loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
            
            await signInWithEmailAndPassword(auth, email, pass);
            alert('Login successful!');
            window.location.href = 'profile.html';
        } catch (error) {
            console.error('Login error:', error);
            alert('Error: ' + error.message);
        } finally {
            if (loginBtn) {
                loginBtn.disabled = false;
                loginBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
            }
        }
    });
}

// ===========================
// Blog Modal Management
// ===========================
const createBlogBtn = document.getElementById('createBlogBtn');
const saveBlogBtn = document.getElementById('saveBlogBtn');
const blogForm = document.getElementById('blogForm');

if (createBlogBtn) {
    createBlogBtn.addEventListener('click', () => {
        editBlogId = null;
        document.getElementById('modalTitle').innerHTML = '<i class="fas fa-plus"></i> Create New Blog';
        document.getElementById('blogTitle').value = '';
        document.getElementById('blogContent').value = '';
        
        const modalElement = document.getElementById('blogModal');
        if (!blogModalInstance) {
            blogModalInstance = new bootstrap.Modal(modalElement);
        }
        blogModalInstance.show();
    });
}

// ===========================
// Save Blog (Create/Update)
// ===========================
if (saveBlogBtn) {
    saveBlogBtn.addEventListener('click', async () => {
        const title = document.getElementById('blogTitle').value.trim();
        const content = document.getElementById('blogContent').value.trim();
        const user = auth.currentUser;
        
        if (!user) {
            alert('You must be logged in to create/edit blogs!');
            return;
        }
        
        if (!title || !content) {
            alert('Please fill in all fields!');
            return;
        }
        
        try {
            saveBlogBtn.disabled = true;
            saveBlogBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
            
            if (editBlogId) {
                // Update existing blog
                const blogRef = doc(db, 'blogs', editBlogId);
                await updateDoc(blogRef, {
                    title: title,
                    content: content,
                    updatedAt: serverTimestamp()
                });
                alert('Blog updated successfully!');
            } else {
                // Create new blog
                const newBlogRef = doc(collection(db, 'blogs'));
                await setDoc(newBlogRef, {
                    title: title,
                    content: content,
                    uid: user.uid,
                    userEmail: user.email,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                });
                alert('Blog created successfully!');
            }
            
            // Close modal and reset
            blogModalInstance.hide();
            document.getElementById('blogTitle').value = '';
            document.getElementById('blogContent').value = '';
            editBlogId = null;
            
        } catch (error) {
            console.error('Error saving blog:', error);
            alert('Error saving blog: ' + error.message);
        } finally {
            saveBlogBtn.disabled = false;
            saveBlogBtn.innerHTML = '<i class="fas fa-save"></i> Save Blog';
        }
    });
}

// ===========================
// Display Blogs
// ===========================
const blogsList = document.getElementById('blogsList');

if (blogsList) {
    const loadingSpinner = document.getElementById('loadingSpinner');
    const noBlogsMessage = document.getElementById('noBlogsMessage');
    
    // Show loading spinner
    if (loadingSpinner) loadingSpinner.style.display = 'block';
    
    onAuthStateChanged(auth, async (user) => {
        let q;
        
        // Check if we're on profile page
        if (window.location.pathname.includes('profile.html')) {
            if (!user) {
                alert('Please login to access your profile!');
                window.location.href = 'login.html';
                return;
            }
            // Show only user's blogs
            q = query(collection(db, 'blogs'), where('uid', '==', user.uid), orderBy('createdAt', 'desc'));
        } else {
            // Show all blogs on home page
            q = query(collection(db, 'blogs'), orderBy('createdAt', 'desc'));
        }
        
        // Real-time listener
        onSnapshot(q, (snapshot) => {
            if (loadingSpinner) loadingSpinner.style.display = 'none';
            blogsList.innerHTML = '';
            
            if (snapshot.empty) {
                if (noBlogsMessage) noBlogsMessage.style.display = 'block';
                return;
            }
            
            if (noBlogsMessage) noBlogsMessage.style.display = 'none';
            
            snapshot.forEach((docSnap) => {
                const data = docSnap.data();
                const blogId = docSnap.id;
                
                // Create blog card
                const col = document.createElement('div');
                col.className = 'col-md-6 col-lg-4';
                
                const isOwner = user && data.uid === user.uid && window.location.pathname.includes('profile.html');
                
                col.innerHTML = `
                    <div class="blog-card">
                        <h3>${escapeHtml(data.title)}</h3>
                        <p>${escapeHtml(data.content.substring(0, 150))}${data.content.length > 150 ? '...' : ''}</p>
                        <a href="blog.html?id=${blogId}" class="btn-read-more">
                            <i class="fas fa-book-open"></i> Read More
                        </a>
                        ${isOwner ? `
                            <div class="blog-actions">
                                <button class="btn-edit" data-id="${blogId}">
                                    <i class="fas fa-edit"></i> Edit
                                </button>
                                <button class="btn-delete" data-id="${blogId}">
                                    <i class="fas fa-trash"></i> Delete
                                </button>
                            </div>
                        ` : ''}
                    </div>
                `;
                
                blogsList.appendChild(col);
            });
            
            // Add event listeners for edit and delete buttons
            attachBlogActions();
        });
    });
}

// ===========================
// Attach Edit/Delete Actions
// ===========================
function attachBlogActions() {
    // Edit buttons
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const blogId = e.currentTarget.getAttribute('data-id');
            
            try {
                const blogDoc = await getDoc(doc(db, 'blogs', blogId));
                
                if (blogDoc.exists()) {
                    const data = blogDoc.data();
                    editBlogId = blogId;
                    
                    document.getElementById('modalTitle').innerHTML = '<i class="fas fa-edit"></i> Edit Blog';
                    document.getElementById('blogTitle').value = data.title;
                    document.getElementById('blogContent').value = data.content;
                    
                    const modalElement = document.getElementById('blogModal');
                    if (!blogModalInstance) {
                        blogModalInstance = new bootstrap.Modal(modalElement);
                    }
                    blogModalInstance.show();
                } else {
                    alert('Blog not found!');
                }
            } catch (error) {
                console.error('Error fetching blog:', error);
                alert('Error loading blog: ' + error.message);
            }
        });
    });
    
    // Delete buttons
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const blogId = e.currentTarget.getAttribute('data-id');
            
            if (confirm('Are you sure you want to delete this blog? This action cannot be undone.')) {
                try {
                    await deleteDoc(doc(db, 'blogs', blogId));
                    alert('Blog deleted successfully!');
                } catch (error) {
                    console.error('Error deleting blog:', error);
                    alert('Error deleting blog: ' + error.message);
                }
            }
        });
    });
}

// ===========================
// Single Blog Page
// ===========================
if (window.location.pathname.includes('blog.html')) {
    const urlParams = new URLSearchParams(window.location.search);
    const blogId = urlParams.get('id');
    
    const loadingSpinner = document.getElementById('loadingSpinner');
    const blogDetail = document.getElementById('blogDetail');
    const errorMessage = document.getElementById('errorMessage');
    const blogTitle = document.getElementById('blogTitle');
    const blogContent = document.getElementById('blogContent');
    const blogDate = document.getElementById('blogDate');
    
    if (blogId) {
        getDoc(doc(db, 'blogs', blogId)).then(docSnap => {
            if (loadingSpinner) loadingSpinner.style.display = 'none';
            
            if (docSnap.exists()) {
                const data = docSnap.data();
                
                if (blogTitle) blogTitle.textContent = data.title;
                if (blogContent) blogContent.textContent = data.content;
                if (blogDate && data.createdAt) {
                    const date = data.createdAt.toDate();
                    blogDate.textContent = date.toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                    });
                }
                
                if (blogDetail) blogDetail.style.display = 'block';
            } else {
                if (errorMessage) errorMessage.style.display = 'block';
            }
        }).catch(error => {
            console.error('Error fetching blog:', error);
            if (loadingSpinner) loadingSpinner.style.display = 'none';
            if (errorMessage) errorMessage.style.display = 'block';
        });
    } else {
        if (loadingSpinner) loadingSpinner.style.display = 'none';
        if (errorMessage) errorMessage.style.display = 'block';
    }
}

// ===========================
// Utility Functions
// ===========================
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// ===========================
// Initialize Bootstrap Modal
// ===========================
document.addEventListener('DOMContentLoaded', () => {
    const modalElement = document.getElementById('blogModal');
    if (modalElement) {
        blogModalInstance = new bootstrap.Modal(modalElement);
    }
});