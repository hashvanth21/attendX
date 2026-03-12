/* =========================================================
   AUTH.JS — Firebase Authentication + Role-Based Routing
   ========================================================= */

// Safe showToast wrapper — works even on login.html before app.js initializes
function safeToast(message, type) {
  if (typeof window.showToast === 'function') {
    window.showToast(message, type);
  } else {
    // Fallback: show via error banner on login page or console
    const banner = document.getElementById('errorBanner');
    const text = document.getElementById('errorText');
    if (banner && text) {
      text.textContent = message;
      banner.classList.add('show');
      if (type === 'success') {
        banner.style.borderColor = '#30D158';
        setTimeout(() => banner.classList.remove('show'), 3000);
      }
    } else {
      console.log(`[Toast] ${type}: ${message}`);
    }
  }
}

// Firebase UMD versions are expected to be loaded in the HTML
// <script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js"></script>
// <script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-auth-compat.js"></script>

// ── Role → Landing Page Map ──────────────────────────────────────────────────
const ROLE_PAGES = {
  student: "student.html",
  teacher: "faculty.html",
  admin: "admin.html",
};

// ── Pages each role is allowed to access ──────────────────────────────────────
const ROLE_ACCESS = {
  student: [
    "index.html",
    "student.html",
    "attendance.html",
    "courses.html",
    "grades.html",
    "timetable.html",
    "notifications.html",
    "analytics.html",
    "reports.html",
    "settings.html",
  ],
  teacher: [
    "faculty.html",
    "attendance.html",
    "courses.html",
    "timetable.html",
    "notifications.html",
    "analytics.html",
    "reports.html",
    "settings.html",
  ],
  admin: [
    "admin.html",
    "faculty.html",
    "student.html",
    "attendance.html",
    "courses.html",
    "grades.html",
    "timetable.html",
    "notifications.html",
    "analytics.html",
    "reports.html",
    "settings.html",
  ],
};

// ── Shared Promise for API Requests to Wait for Auth ──────────
let _authReadyPromise = null;
window.waitForAuthReady = () => {
  if (_authReadyPromise) return _authReadyPromise;
  
  _authReadyPromise = new Promise((resolve) => {
    const checkAuth = () => {
      if (typeof firebase !== 'undefined' && firebase.auth) {
        if (!firebase.apps.length && window.firebaseConfig) {
          firebase.initializeApp(window.firebaseConfig);
        }
        const auth = firebase.auth();
        const unsubscribe = auth.onAuthStateChanged((user) => {
          unsubscribe();
          resolve(user);
        });
      } else {
        setTimeout(checkAuth, 50); // wait for SDK to load if async
      }
    };
    checkAuth();
  });
  return _authReadyPromise;
};

const initAuth = () => {
  if (typeof firebase === "undefined") {
    console.error("Firebase SDK not loaded. Please verify scripts in HTML.");
    return;
  }

  // Firebase is initialized by firebase-config.js
  // Just ensure it's ready
  if (!firebase.apps.length && window.firebaseConfig) {
    firebase.initializeApp(window.firebaseConfig);
  }

  const auth = firebase.auth();

  // --- State Observer ---
  auth.onAuthStateChanged(async (user) => {
    const currentPage = getCurrentPageName();
    const isLoginPage = currentPage === "login.html";
    const isRouterPage = currentPage === "index.html" || currentPage === "";

    // Skip auth guard on the router page — it handles its own logic
    if (isRouterPage) return;

    if (!user && !isLoginPage) {
      // Not logged in → redirect to login (with loop guard)
      const lastRedirect = parseInt(sessionStorage.getItem('_lastAuthRedirect') || '0', 10);
      if (Date.now() - lastRedirect < 3000) {
        console.warn('[Auth] Redirect loop detected. Staying on current page.');
        return;
      }
      sessionStorage.setItem('_lastAuthRedirect', String(Date.now()));
      window.location.href = "login.html";
      return;
    }

    if (user) {
      console.log("Logged in as:", user.email);

      // Get role from token claims (use cached to avoid rate limiting and loops)
      const tokenResult = await user.getIdTokenResult();
      let role = tokenResult.claims.role || null;

      // If no role in claims, call backend to sync/create user doc
      if (!role) {
        const intendedRole = sessionStorage.getItem('intendedRole') || 'student';
        try {
          const idToken = await user.getIdToken();
          const response = await fetch(`${getApiBaseUrl()}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: idToken }),
          });

          if (response.ok) {
            const data = await response.json();
            role = data.role || intendedRole;

            // Force refresh token to pick up new custom claims
            await user.getIdToken(true);
          } else {
            console.warn("Backend auth failed:", response.status, "— using intended role:", intendedRole);
            role = intendedRole;
          }
        } catch (err) {
          console.warn(
            "Backend login sync failed, using intended role:",
            intendedRole,
            err,
          );
          role = intendedRole;
        }
      }

      // Store role for client-side checks
      sessionStorage.setItem("userRole", role);
      sessionStorage.setItem(
        "userName",
        user.displayName || user.email.split("@")[0],
      );
      sessionStorage.setItem("userEmail", user.email);
      sessionStorage.setItem("userUid", user.uid);

      // If on login page, redirect to correct dashboard
      if (isLoginPage) {
        const intendedRole = sessionStorage.getItem("intendedRole");
        if (intendedRole && intendedRole !== role) {
          safeToast(`Your account is registered as a ${role.charAt(0).toUpperCase() + role.slice(1)}. Redirecting...`, "success");
          
          setTimeout(() => {
            window.location.href = ROLE_PAGES[role] || "student.html";
          }, 2000);
          return;
        }

        const landingPage = ROLE_PAGES[role] || "student.html";
        window.location.href = landingPage;
        return;
      }

      // Check if current page is allowed for this role
      const allowedPages = ROLE_ACCESS[role] || ROLE_ACCESS.student;
      if (!allowedPages.includes(currentPage)) {
        console.warn(
          `Role '${role}' cannot access '${currentPage}'. Redirecting.`,
        );
        window.location.href = ROLE_PAGES[role] || "student.html";
        return;
      }

      // Update UI elements
      updateUIForUser(user, role);
    }
  });

  // --- Core Methods ---

  window.loginEmail = async (email, password, selectedRole = "student") => {
    try {
      sessionStorage.setItem("intendedRole", selectedRole);
      const cred = await auth.signInWithEmailAndPassword(email, password);
      // onAuthStateChanged will handle the redirect
      safeToast("Login successful", "success");
      return cred;
    } catch (error) {
      console.error("Login error:", error);
      const msg = getFriendlyError(error.code);
      showToast(msg, "danger");
      throw error;
    }
  };

  window.loginGoogle = async (selectedRole = "student") => {
    try {
      sessionStorage.setItem("intendedRole", selectedRole);
      const provider = new firebase.auth.GoogleAuthProvider();
      try {
        await auth.signInWithPopup(provider);
        safeToast("Google login successful", "success");
      } catch (popupError) {
        if (
          popupError.code ===
            "auth/operation-not-supported-in-this-environment" ||
          popupError.code === "auth/popup-blocked"
        ) {
          await auth.signInWithRedirect(provider);
        } else {
          throw popupError;
        }
      }
    } catch (error) {
      console.error("Google login error:", error);
      const msg = getFriendlyError(error.code);
      showToast(msg, "danger");
    }
  };

  window.logout = async () => {
    try {
      sessionStorage.clear();
      await auth.signOut();
      window.location.href = "login.html";
    } catch (error) {
      console.error("Logout error:", error);
      safeToast("Error logging out", "danger");
    }
  };

  window.getIdToken = async () => {
    if (!auth.currentUser) return null;
    return await auth.currentUser.getIdToken();
  };

  window.getUserRole = () => {
    return sessionStorage.getItem("userRole") || "student";
  };
};

// ── Helpers ──────────────────────────────────────────────────────────────────

function getCurrentPageName() {
  const path = window.location.pathname;
  const parts = path.split("/");
  return parts[parts.length - 1] || "index.html";
}

function getApiBaseUrl() {
  return window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "0.0.0.0"
    ? "http://localhost:8000"
    : "https://your-render-url.onrender.com";
}

function updateUIForUser(user, role) {
  // Update name displays
  const userNames = document.querySelectorAll(
    ".sidebar-user-name, .navbar-user-name",
  );
  userNames.forEach(
    (el) => (el.textContent = user.displayName || user.email.split("@")[0]),
  );

  // Update avatar
  const avatars = document.querySelectorAll(".sidebar-avatar, .navbar-avatar");
  avatars.forEach((el) => {
    if (user.photoURL) {
      el.innerHTML = `<img src="${user.photoURL}" style="width:100%;height:100%;border-radius:inherit;" alt="Avatar">`;
    } else {
      const initials = (user.displayName || user.email)
        .substring(0, 2)
        .toUpperCase();
      el.textContent = initials;
    }
  });

  // Update role badge if element exists
  const roleBadges = document.querySelectorAll(
    ".sidebar-user-role, .navbar-user-role",
  );
  roleBadges.forEach((el) => {
    el.textContent = role.charAt(0).toUpperCase() + role.slice(1);
  });
}

function getFriendlyError(code) {
  const errors = {
    "auth/api-key-not-valid.":
      "Firebase API key is invalid. Update firebase-config.js with your real key.",
    "auth/invalid-api-key":
      "Firebase API key is invalid. Update firebase-config.js with your real key.",
    "auth/user-not-found": "No account found with this email.",
    "auth/wrong-password": "Incorrect password. Try again.",
    "auth/invalid-credential": "Invalid email or password.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/too-many-requests": "Too many attempts. Please wait a moment.",
    "auth/network-request-failed": "Network error. Check your connection.",
    "auth/popup-blocked": "Popup blocked. Please allow popups for this site.",
    "auth/operation-not-supported-in-this-environment":
      "Google sign-in requires serving over HTTP. Use a local server (like Live Server).",
    "auth/popup-closed-by-user": "Sign-in cancelled.",
  };
  return errors[code] || `Authentication error: ${code}`;
}

// Start
document.addEventListener("DOMContentLoaded", initAuth);
