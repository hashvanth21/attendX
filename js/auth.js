/* =========================================================
   AUTH.JS — Firebase Authentication Logic
   ========================================================= */

// Firebase UMD versions are expected to be loaded in the HTML
// <script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js"></script>
// <script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-auth-compat.js"></script>

const initAuth = () => {
    if (typeof firebase === 'undefined') {
        console.error('Firebase SDK not loaded. Please verify scripts in HTML.');
        return;
    }

    // Initialize Firebase
    if (!firebase.apps.length) {
        firebase.initializeApp(window.firebaseConfig);
    }

    const auth = firebase.auth();

    // --- State Observer ---
    auth.onAuthStateChanged((user) => {
        const isLoginPage = window.location.pathname.includes('login.html');

        if (!user && !isLoginPage) {
            // Not logged in and trying to access protected page
            window.location.href = 'login.html';
        } else if (user && isLoginPage) {
            // Logged in and on login page, redirect to dashboard
            // Note: In real app, we'd check role from Firestore here
            window.location.href = 'index.html';
        }

        if (user) {
            console.log('Logged in as:', user.email);
            updateUIForUser(user);
        }
    });

    // --- Core Methods ---

    window.loginEmail = async (email, password) => {
        try {
            await auth.signInWithEmailAndPassword(email, password);
            showToast('Login successful', 'success');
        } catch (error) {
            console.error('Login error:', error);
            const msg = getFriendlyError(error.code);
            showToast(msg, 'danger');
            throw error;
        }
    };

    window.loginGoogle = async () => {
        try {
            const provider = new firebase.auth.GoogleAuthProvider();
            try {
                await auth.signInWithPopup(provider);
                showToast('Google login successful', 'success');
            } catch (popupError) {
                // Fallback to redirect if popup fails (e.g., file:// protocol)
                if (popupError.code === 'auth/operation-not-supported-in-this-environment' ||
                    popupError.code === 'auth/popup-blocked') {
                    await auth.signInWithRedirect(provider);
                } else {
                    throw popupError;
                }
            }
        } catch (error) {
            console.error('Google login error:', error);
            const msg = getFriendlyError(error.code);
            showToast(msg, 'danger');
        }
    };

    window.logout = async () => {
        try {
            await auth.signOut();
            window.location.href = 'login.html';
        } catch (error) {
            console.error('Logout error:', error);
            showToast('Error logging out', 'danger');
        }
    };

    window.getIdToken = async () => {
        if (!auth.currentUser) return null;
        return await auth.currentUser.getIdToken();
    };
};

function updateUIForUser(user) {
    // Update navbar avatar or name if elements exist
    const userNames = document.querySelectorAll('.sidebar-user-name, .navbar-user-name');
    userNames.forEach(el => el.textContent = user.displayName || user.email.split('@')[0]);

    const avatars = document.querySelectorAll('.sidebar-avatar, .navbar-avatar');
    avatars.forEach(el => {
        if (user.photoURL) {
            el.innerHTML = `<img src="${user.photoURL}" style="width:100%;height:100%;border-radius:inherit;" alt="Avatar">`;
        } else {
            const initials = (user.displayName || user.email).substring(0, 2).toUpperCase();
            el.textContent = initials;
        }
    });
}

function getFriendlyError(code) {
    const errors = {
        'auth/api-key-not-valid.': 'Firebase API key is invalid. Update firebase-config.js with your real key.',
        'auth/invalid-api-key': 'Firebase API key is invalid. Update firebase-config.js with your real key.',
        'auth/user-not-found': 'No account found with this email.',
        'auth/wrong-password': 'Incorrect password. Try again.',
        'auth/invalid-credential': 'Invalid email or password.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/too-many-requests': 'Too many attempts. Please wait a moment.',
        'auth/network-request-failed': 'Network error. Check your connection.',
        'auth/popup-blocked': 'Popup blocked. Please allow popups for this site.',
        'auth/operation-not-supported-in-this-environment': 'Google sign-in requires serving over HTTP. Use a local server (like Live Server).',
        'auth/popup-closed-by-user': 'Sign-in cancelled.',
    };
    return errors[code] || `Authentication error: ${code}`;
}

// Start
document.addEventListener('DOMContentLoaded', initAuth);
