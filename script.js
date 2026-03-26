import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, collection, addDoc, onSnapshot, serverTimestamp, doc, deleteDoc } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBsLtQU5lD_UFockHntDdYadVcWI-Z_J7A",
    authDomain: "healbuddy-5668c.firebaseapp.com",
    projectId: "healbuddy-5668c",
    storageBucket: "healbuddy-5668c.firebasestorage.app",
    messagingSenderId: "356934925285",
    appId: "1:356934925285:web:8d15fc0b1be4d1dc738d0c",
    measurementId: "G-BQTJ57LH4H"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'harun-portfolio';

let currentUser = null;

const initAuth = async () => {
    try {
        await signInAnonymously(auth);
    } catch (error) {
        console.error("Auth initialization failed:", error);
    }
};
initAuth();

onAuthStateChanged(auth, (user) => {
    currentUser = user;
});

// Form Submission
document.getElementById('contact-form').onsubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    const btn = document.getElementById('submit-btn');
    const data = {
        name: document.getElementById('form-name').value,
        email: document.getElementById('form-email').value,
        message: document.getElementById('form-message').value,
        timestamp: serverTimestamp(),
        userId: currentUser.uid
    };
    btn.disabled = true;
    btn.innerText = "TRANSMITTING...";
    try {
        const messagesRef = collection(db, 'artifacts', appId, 'public', 'data', 'messages');
        await addDoc(messagesRef, data);
        btn.innerText = "SUCCESS ✓";
        e.target.reset();
        setTimeout(() => { btn.disabled = false; btn.innerText = "Transmit Data"; }, 3000);
    } catch (err) {
        btn.innerText = "TX_FAIL: " + err.code;
        setTimeout(() => { btn.disabled = false; btn.innerText = "Transmit Data"; }, 3000);
    }
};

// Admin Modal Logic
const adminModal = document.getElementById('admin-modal');
const adminDashboard = document.getElementById('admin-dashboard');

document.getElementById('open-admin').onclick = () => adminModal.classList.remove('hidden');
document.getElementById('footer-admin-trigger').onclick = () => adminModal.classList.remove('hidden');
document.getElementById('close-admin-overlay').onclick = () => adminModal.classList.add('hidden');
document.getElementById('close-modal-x').onclick = () => adminModal.classList.add('hidden');

document.getElementById('submit-admin-login').onclick = () => {
    const u = document.getElementById('admin-user').value;
    const p = document.getElementById('admin-pass').value;

    const _u = "SGFydW4=";
    const _p = "SGFydW5AODk3Nw==";

    if (btoa(u) === _u && btoa(p) === _p) {
        adminModal.classList.add('hidden');
        adminDashboard.classList.remove('hidden');
        loadMessages();
    } else {
        document.getElementById('login-error').classList.remove('hidden');
        setTimeout(() => document.getElementById('login-error').classList.add('hidden'), 3000);
    }
};

document.getElementById('logout-admin').onclick = () => adminDashboard.classList.add('hidden');

// Load Dashboard Messages
function loadMessages() {
    if (!currentUser) return;
    const container = document.getElementById('messages-container');
    const messagesRef = collection(db, 'artifacts', appId, 'public', 'data', 'messages');
    
    onSnapshot(messagesRef, (snap) => {
        container.innerHTML = snap.empty ? '<div class="mono text-slate-500 text-center py-20">INBOX_EMPTY</div>' : "";
        snap.docs.forEach(d => {
            const msg = d.data();
            const card = document.createElement('div');
            card.className = "tech-card p-6 rounded border border-slate-800 flex justify-between items-center";
            card.innerHTML = `<div><p class="mono text-xs text-cyan-400 mb-1">${msg.name} // ${msg.email}</p><p class="text-slate-300">${msg.message}</p></div><button class="delete-btn text-red-500 mono text-xs px-3 py-1 border border-red-500/20 hover:bg-red-500/10" data-id="${d.id}">PURGE</button>`;
            container.appendChild(card);
        });
        document.querySelectorAll('.delete-btn').forEach(b => {
            b.onclick = async () => { if(confirm('Delete record?')) await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'messages', b.dataset.id)); };
        });
    }, (error) => {
        container.innerHTML = `<div class="p-10 text-red-400 mono text-center">PERMISSION_DENIED: Check Firebase Rules</div>`;
    });
}

// Mobile Menu & Interactions
document.getElementById('mobile-menu-btn').onclick = () => document.getElementById('mobile-menu').classList.remove('hidden');
document.getElementById('close-mobile-menu').onclick = () => document.getElementById('mobile-menu').classList.add('hidden');
document.getElementById('mobile-admin-open').onclick = () => { 
    document.getElementById('mobile-menu').classList.add('hidden'); 
    adminModal.classList.remove('hidden'); 
};

// Custom Glow Cursor Tracker
const glow = document.getElementById('cursor-glow');
document.addEventListener('mousemove', e => { 
    // Request animation frame ensures the glow follows perfectly smoothly at monitor refresh rate
    requestAnimationFrame(() => {
        glow.style.left = e.clientX + 'px'; 
        glow.style.top = e.clientY + 'px'; 
    });
});

// Scroll Reveal Logic
const reveal = () => {
    document.querySelectorAll('.reveal').forEach(el => { 
        if (el.getBoundingClientRect().top < window.innerHeight - 100) el.classList.add('active'); 
    });
};
window.addEventListener('scroll', reveal);
window.onload = reveal;