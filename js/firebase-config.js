// Firebase Configuration — student-att-5e9d5
const firebaseConfig = {
    apiKey: "AIzaSyAT-7SPqX58Rpfun8_wruA4VCwoLDDhbgk",
    authDomain: "student-att-5e9d5.firebaseapp.com",
    projectId: "student-att-5e9d5",
    storageBucket: "student-att-5e9d5.firebasestorage.app",
    messagingSenderId: "99971389843",
    appId: "1:99971389843:web:054f93cfa18bd868e5b066",
    measurementId: "G-X33BBKFXP7"
};

window.firebaseConfig = firebaseConfig;

// Initialize Firebase immediately — ensures every page that loads this script works
if (typeof firebase !== 'undefined' && !firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
    console.info('[Firebase] Initialized successfully');
}
