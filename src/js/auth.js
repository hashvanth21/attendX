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

  // --- Handle Redirect Result ---
  auth.getRedirectResult().then((result) => {
    if (result.user) {
      console.log("Logged in via redirect:", result.user.email);
      safeToast("Login successful", "success");
    }
  }).catch((error) => {
    console.error("Redirect login error:", error);
    const msg = getFriendlyError(error.code);
    safeToast(msg, "danger");
  });

  // --- State Observer ---
  auth.onAuthStateChanged(async (user) => {
    const isLocal = sessionStorage.getItem("isLocalSession") === "true";
    const currentPage = getCurrentPageName().replace(/\.html$/, '');
    const isLoginPage = currentPage === "login";
    const isRouterPage = currentPage === "index" || currentPage === "";

    if (isRouterPage) return;

    // 1. Prioritize Local Session Bypass
    if (isLocal) {
      const role = sessionStorage.getItem("userRole");
      const name = sessionStorage.getItem("userName");
      const email = sessionStorage.getItem("userEmail");
      console.log(`[LocalAuth] Active session: ${role} (${name})`);
      
      if (isLoginPage) {
        window.location.href = ROLE_PAGES[role] || "student.html";
        return;
      }
      updateUIForUser({ displayName: name, email: email, photoURL: null }, role);
      return; // Stop here for local sessions
    }

    // 2. Fallback to Firebase Auth
    if (user) {
      console.log("Firebase user detected:", user.email);
      const tokenResult = await user.getIdTokenResult();
      let role = tokenResult.claims.role || null;

      if (!role) {
        const intendedRole = sessionStorage.getItem('intendedRole') || 'student';
        try {
          const response = await fetch(`${getApiBaseUrl()}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: await user.getIdToken() }),
          });
          if (response.ok) {
            const data = await response.json();
            role = data.role || intendedRole;
          } else {
            role = intendedRole;
          }
        } catch (err) {
          role = intendedRole;
        }
      }

      sessionStorage.setItem("userRole", role);
      sessionStorage.setItem("userName", user.displayName || user.email.split("@")[0]);
      sessionStorage.setItem("userEmail", user.email);
      sessionStorage.setItem("userUid", user.uid);

      if (isLoginPage) {
        window.location.href = ROLE_PAGES[role] || "student.html";
        return;
      }
      updateUIForUser(user, role);
    } else if (!isLoginPage) {
      // 3. Unauthorized Access Protection
      const lastRedirect = parseInt(sessionStorage.getItem('_lastAuthRedirect') || '0', 10);
      if (Date.now() - lastRedirect < 3000) return;
      sessionStorage.setItem('_lastAuthRedirect', String(Date.now()));
      window.location.href = "login.html";
    }
  });

  // --- Core Methods ---

  window.loginEmail = async (email, password, selectedRole = "student") => {
    const cleanEmail = String(email || "").trim();
    const cleanPass = String(password || "").trim();
    const cleanRole = String(selectedRole || "student").toLowerCase();

    console.log(`[Login] Attempting ${cleanRole} login for: ${cleanEmail}`);

    // --- Local Auth Bypass for Admin/Teacher ---
    const localAccounts = {
      admin: { ids: ["admin1-id", "admin", "admin1"], pass: "admin@123", name: "System Admin" },
      teacher: { ids: ["teacher1-id", "teacher", "teacher1"], pass: "teacher@123", name: "Faculty Member" }
    };

    if (cleanRole !== 'student') {
      const acc = localAccounts[cleanRole];
      if (acc) {
        const idMatches = acc.ids.includes(cleanEmail.toLowerCase());
        const passMatches = cleanPass === acc.pass;

        console.log(`[LocalAuth Debug] Role: ${cleanRole}`);
        console.log(`[LocalAuth Debug] ID Match: ${idMatches} (Input: "${cleanEmail}", Expected one of: ${acc.ids.join(", ")})`);
        console.log(`[LocalAuth Debug] Pass Match: ${passMatches} (Input Length: ${cleanPass.length})`);

        if (idMatches && passMatches) {
          console.log(`[LocalAuth] SUCCESS — Bypassing Firebase for ${cleanRole}`);
          
          sessionStorage.setItem("userRole", cleanRole);
          sessionStorage.setItem("userName", acc.name);
          sessionStorage.setItem("userEmail", cleanEmail.includes('@') ? cleanEmail : `${cleanEmail}@local.test`);
          sessionStorage.setItem("userUid", `local-${cleanRole}-1`);
          sessionStorage.setItem("isLocalSession", "true");

          safeToast(`Logged in as ${cleanRole} (Local)`, "success");
          
          const landingPage = ROLE_PAGES[cleanRole] || "student.html";
          setTimeout(() => {
            window.location.href = landingPage;
          }, 800);
          return { user: { email: cleanEmail, uid: `local-${cleanRole}-1` } };
        } else {
          console.warn(`[LocalAuth] Credential mismatch for ${cleanRole}.`);
          const error = new Error("Invalid ID or Password for this role. Remember to select the correct tab (Admin/Teacher).");
          error.code = "auth/invalid-credential"; 
          throw error;
        }
      }
    }

    try {
      sessionStorage.setItem("intendedRole", cleanRole);
      const cred = await auth.signInWithEmailAndPassword(cleanEmail, cleanPass);
      safeToast("Login successful", "success");
      return cred;
    } catch (error) {
      console.error("Firebase Login error:", error);
      const msg = getFriendlyError(error.code);
      showToast(msg, "danger");
      throw error;
    }
  };

  window.loginGoogle = async (selectedRole = "student") => {
    if (selectedRole === 'admin' || selectedRole === 'teacher') {
      safeToast("Google login is disabled for Admin/Teacher roles. Use local ID.", "warning");
      return;
    }
    try {
      sessionStorage.setItem("intendedRole", selectedRole);
      const provider = new firebase.auth.GoogleAuthProvider();
      // Use redirect instead of popup to avoid Cross-Origin-Opener-Policy (COOP) issues on localhost
      await auth.signInWithRedirect(provider);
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
  const isLocal = window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "0.0.0.0" ||
    window.location.protocol === "file:";
  
  return isLocal
    ? "http://localhost:8000"
    : "https://your-render-url.onrender.com";
}

function updateUIForUser(user, role) {
  // Check protocol and warn if file:
  if (window.location.protocol === "file:") {
    console.warn("Running from file system. Some features like Auth may not work correctly.");
    setTimeout(() => {
      safeToast("Notice: You are running from the file system. Use http://localhost:5174 for full functionality.", "danger");
    }, 1500);
  }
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
