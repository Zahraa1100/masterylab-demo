// ========== MASTERYLAB WEBSITE - COMPLETE SCRIPT ==========

// Data Stores
let favoriteSessions = JSON.parse(localStorage.getItem('favorites')) || [];
let leaderboardData = JSON.parse(localStorage.getItem('leaderboard')) || [
    { name: "Alex Morgan", points: 1250 },
    { name: "Taylor Lee", points: 980 },
    { name: "Jordan Kim", points: 870 }
];
let referralData = JSON.parse(localStorage.getItem('referral')) || { code: '', count: 0 };
let chatMessages = JSON.parse(localStorage.getItem('chat')) || [];
let testimonials = JSON.parse(localStorage.getItem('testimonials')) || [
    { name: "Sarah Johnson", text: "Amazing workshop! Learned so much!", rating: 5 },
    { name: "Michael Chen", text: "The instructors were world-class!", rating: 5 }
];
let userCart = JSON.parse(localStorage.getItem('userCart')) || [];
let userRegistrations = JSON.parse(localStorage.getItem('userRegistrations')) || [];

// Schedule Data
const schedule = {
    day1: [
        { time: "9:00 AM", title: "Registration & Coffee", id: "s1" },
        { time: "10:00 AM", title: "Keynote: Future of AI", id: "s2" },
        { time: "12:00 PM", title: "Lunch Break", id: "s3" },
        { time: "2:00 PM", title: "Workshop: Hands-on Coding", id: "s4" }
    ],
    day2: [
        { time: "9:30 AM", title: "Advanced Machine Learning", id: "s5" },
        { time: "12:00 PM", title: "Networking Lunch", id: "s6" },
        { time: "3:00 PM", title: "Panel Discussion", id: "s7" }
    ],
    day3: [
        { time: "10:00 AM", title: "Project Presentations", id: "s8" },
        { time: "1:00 PM", title: "Closing Ceremony", id: "s9" }
    ]
};

// Available Workshops
let availableWorkshops = [
    { id: 1, title: "AI & Machine Learning", description: "Learn AI fundamentals", duration: 6, instructor: "Dr. Sarah Chen", date: "Oct 15, 2026" },
    { id: 2, title: "UI/UX Design Masterclass", description: "Master Figma", duration: 6, instructor: "Marcus Rodriguez", date: "Oct 15, 2026" },
    { id: 3, title: "Data Science Bootcamp", description: "Learn analytics", duration: 7, instructor: "Dr. Maria Garcia", date: "Oct 16, 2026" },
    { id: 4, title: "Full-Stack Development", description: "React + Node.js", duration: 12, instructor: "Elena Rodriguez", date: "Oct 15-17, 2026" }
];

let currentDay = 'day1';

// ========== HELPER FUNCTIONS ==========
function showNotification(msg) {
    const notif = document.createElement('div');
    notif.innerHTML = msg;
    notif.style.cssText = `position:fixed;bottom:100px;right:20px;background:#4CAF50;color:white;padding:12px 20px;border-radius:10px;z-index:3000;animation:fadeInOut 3s`;
    document.body.appendChild(notif);
    setTimeout(() => notif.remove(), 3000);
}

// Add animation style
const animStyle = document.createElement('style');
animStyle.textContent = `@keyframes fadeInOut{0%{opacity:0;transform:translateX(100%)}10%{opacity:1;transform:translateX(0)}90%{opacity:1}100%{opacity:0;transform:translateX(100%)}}`;
document.head.appendChild(animStyle);

// ========== COUNTDOWN ==========
function initCountdown() {
    const eventDate = new Date('October 15, 2026 09:00:00').getTime();
    setInterval(() => {
        const now = new Date().getTime();
        const dist = eventDate - now;
        if (dist < 0) return;
        document.getElementById('days').textContent = Math.floor(dist / 86400000).toString().padStart(2, '0');
        document.getElementById('hours').textContent = Math.floor((dist % 86400000) / 3600000).toString().padStart(2, '0');
        document.getElementById('minutes').textContent = Math.floor((dist % 3600000) / 60000).toString().padStart(2, '0');
        document.getElementById('seconds').textContent = Math.floor((dist % 60000) / 1000).toString().padStart(2, '0');
    }, 1000);
}

// ========== LEADERBOARD ==========
function updateLeaderboard() {
    const container = document.getElementById('leaderboardList');
    if (!container) return;
    const sorted = [...leaderboardData].sort((a, b) => b.points - a.points);
    container.innerHTML = sorted.map((u, i) => `<div class="leaderboard-item"><span>${i+1}. ${u.name}</span><span style="color:var(--primary-color);font-weight:bold">${u.points} pts</span></div>`).join('');
}

// ========== SCHEDULE ==========
function loadSchedule(day) {
    const container = document.getElementById('scheduleContent');
    if (!container) return;
    if (day === 'favorites') {
        if (favoriteSessions.length === 0) {
            container.innerHTML = '<div style="text-align:center;padding:40px">⭐ No favorites yet. Click hearts on sessions!</div>';
            return;
        }
        container.innerHTML = favoriteSessions.map(s => `<div class="schedule-item"><span class="schedule-time">${s.time}</span><span class="schedule-title">${s.title}</span><button class="favorite-btn favorited" data-id="${s.id}">❤️</button></div>`).join('');
        attachFavListeners();
        return;
    }
    const sessions = schedule[day];
    container.innerHTML = sessions.map(s => {
        const isFav = favoriteSessions.some(f => f.id === s.id);
        return `<div class="schedule-item"><span class="schedule-time">${s.time}</span><span class="schedule-title">${s.title}</span><button class="favorite-btn ${isFav ? 'favorited' : ''}" data-id="${s.id}" data-time="${s.time}" data-title="${s.title}">${isFav ? '❤️' : '🤍'}</button></div>`;
    }).join('');
    attachFavListeners();
}

function attachFavListeners() {
    document.querySelectorAll('.favorite-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id, title = btn.dataset.title, time = btn.dataset.time;
            const exists = favoriteSessions.find(f => f.id === id);
            if (exists) {
                favoriteSessions = favoriteSessions.filter(f => f.id !== id);
                showNotification(`Removed "${title}" from favorites`);
            } else {
                favoriteSessions.push({ id, title, time });
                showNotification(`Added "${title}" to favorites ⭐`);
            }
            localStorage.setItem('favorites', JSON.stringify(favoriteSessions));
            loadSchedule(currentDay);
        });
    });
}

function initTabs() {
    document.querySelectorAll('.tab-btn').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentDay = tab.dataset.day;
            loadSchedule(currentDay);
        });
    });
}

// ========== DARK MODE ==========
function initDarkMode() {
    const btn = document.getElementById('darkModeToggle');
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') document.body.setAttribute('data-theme', 'dark');
    btn.addEventListener('click', () => {
        if (document.body.getAttribute('data-theme') === 'dark') {
            document.body.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
            btn.innerHTML = '<i class="fas fa-moon"></i><span>Dark Mode</span>';
        } else {
            document.body.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            btn.innerHTML = '<i class="fas fa-sun"></i><span>Light Mode</span>';
        }
    });
}

// ========== ATTENDANCE MODE ==========
function initAttendanceMode() {
    const btns = document.querySelectorAll('.mode-btn');
    const virtualRoom = document.getElementById('virtualRoom');
    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            btns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            if (virtualRoom) virtualRoom.style.display = btn.dataset.mode === 'inperson' ? 'none' : 'block';
        });
    });
    const joinBtn = document.getElementById('joinVirtualBtn');
    const recordingBtn = document.getElementById('recordingBtn');
    const zoomIframe = document.getElementById('zoomIframe');
    if (joinBtn) {
        joinBtn.addEventListener('click', () => {
            if (zoomIframe) { zoomIframe.style.display = 'block'; zoomIframe.src = 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1'; }
            showNotification('Joining live session...');
        });
    }
    if (recordingBtn) {
        recordingBtn.addEventListener('click', () => {
            if (zoomIframe) { zoomIframe.style.display = 'block'; zoomIframe.src = 'https://www.youtube.com/embed/dQw4w9WgXcQ'; }
            showNotification('Playing recording...');
        });
    }
}

// ========== REFERRAL ==========
function initReferral() {
    if (!referralData.code) referralData.code = 'ML' + Math.random().toString(36).substring(2, 8).toUpperCase();
    document.getElementById('referralCode').textContent = referralData.code;
    document.getElementById('referralCount').textContent = referralData.count;
    document.getElementById('discountEarned').textContent = `$${referralData.count * 5}`;
    document.getElementById('copyReferralBtn').addEventListener('click', () => {
        navigator.clipboard.writeText(referralData.code);
        showNotification('Code copied!');
    });
    document.getElementById('shareReferralBtn').addEventListener('click', () => {
        window.open(`https://wa.me/?text=Join MasteryLab! Use code: ${referralData.code} for discount!`, '_blank');
    });
}

// ========== CHAT ==========
function loadChat() {
    const container = document.getElementById('chatMessages');
    if (!container) return;
    if (chatMessages.length === 0) { container.innerHTML = '<div class="chat-message other">Welcome to chat!</div>'; return; }
    container.innerHTML = chatMessages.map(m => `<div class="chat-message ${m.type}"><strong>${m.user}:</strong> ${m.msg}</div>`).join('');
    container.scrollTop = container.scrollHeight;
}

function initChat() {
    loadChat();
    const input = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendChatBtn');
    const toggleBtn = document.querySelector('.chat-toggle');
    const chatCont = document.querySelector('.chat-container');
    sendBtn.addEventListener('click', () => {
        if (input.value.trim()) {
            chatMessages.push({ user: 'You', msg: input.value, type: 'user' });
            localStorage.setItem('chat', JSON.stringify(chatMessages));
            loadChat();
            input.value = '';
        }
    });
    input.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendBtn.click(); });
    let min = false;
    toggleBtn.addEventListener('click', () => {
        const msgs = document.querySelector('.chat-messages');
        const area = document.querySelector('.chat-input-area');
        if (!min) { msgs.style.display = 'none'; area.style.display = 'none'; toggleBtn.textContent = '+'; }
        else { msgs.style.display = 'block'; area.style.display = 'flex'; toggleBtn.textContent = '−'; }
        min = !min;
    });
}

// ========== TICKET MODAL ==========
function initTicketModal() {
    const modal = document.getElementById('ticketModal');
    const openBtn = document.getElementById('openTicketModal');
    const closeBtn = document.querySelector('.close-modal');
    const qty = document.getElementById('ticketQuantity');
    const totalSpan = document.getElementById('totalPrice');
    function updateTotal() { totalSpan.textContent = 299 * parseInt(qty.value); }
    qty.addEventListener('input', updateTotal);
    openBtn.onclick = () => modal.style.display = 'block';
    closeBtn.onclick = () => modal.style.display = 'none';
    window.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    document.getElementById('ticketForm').addEventListener('submit', (e) => {
        e.preventDefault();
        showNotification(`✅ Ticket booked! Confirmation sent to ${document.getElementById('ticketEmail').value}`);
        modal.style.display = 'none';
        e.target.reset();
        updateTotal();
    });
}

// ========== WORKSHOP REGISTRATION ==========
function loadWorkshopsGrid() {
    const container = document.getElementById('workshopsSelectGrid');
    if (!container) return;
    container.innerHTML = availableWorkshops.map(w => {
        const isSelected = userCart.some(i => i.id === w.id);
        return `<div class="workshop-select-card ${isSelected ? 'selected' : ''}" data-id="${w.id}"><h3>${w.title}</h3><p>${w.description}</p><p><i class="fas fa-user"></i> ${w.instructor} | <i class="far fa-clock"></i> ${w.duration}h | ${w.date}</p><button class="btn-select-workshop" onclick="toggleSelect(${w.id})">${isSelected ? '✓ Selected' : '+ Select'}</button></div>`;
    }).join('');
}

function toggleSelect(id) {
    const workshop = availableWorkshops.find(w => w.id === id);
    const idx = userCart.findIndex(i => i.id === id);
    if (idx === -1) { userCart.push(workshop); showNotification(`✅ "${workshop.title}" added`); }
    else { userCart.splice(idx, 1); showNotification(`🗑️ "${workshop.title}" removed`); }
    localStorage.setItem('userCart', JSON.stringify(userCart));
    loadWorkshopsGrid();
    updateCart();
}

function updateCart() {
    document.getElementById('cartCount').textContent = userCart.length;
    const container = document.getElementById('cartItemsList');
    const confirmBtn = document.getElementById('confirmRegistrationBtn');
    if (userCart.length === 0) { container.innerHTML = '<p class="empty-cart">No workshops selected</p>'; confirmBtn.disabled = true; return; }
    container.innerHTML = userCart.map(i => `<div class="cart-item"><div><strong>${i.title}</strong><br><small>${i.instructor}</small></div><button class="btn-remove-item" onclick="removeFromCart(${i.id})">Remove</button></div>`).join('');
    confirmBtn.disabled = false;
}

function removeFromCart(id) {
    userCart = userCart.filter(i => i.id !== id);
    localStorage.setItem('userCart', JSON.stringify(userCart));
    loadWorkshopsGrid();
    updateCart();
}

function loadMyWorkshops() {
    const container = document.getElementById('myRegisteredWorkshops');
    if (!container) return;
    if (userRegistrations.length === 0) { container.innerHTML = '<p style="text-align:center">No workshops registered yet</p>'; return; }
    container.innerHTML = userRegistrations.map(w => `<div class="registered-card"><button class="cancel-btn" onclick="cancelReg(${w.id})">✕</button><h4>${w.title}</h4><p><i class="fas fa-user"></i> ${w.instructor}</p><p><i class="fas fa-calendar"></i> ${w.date}</p></div>`).join('');
}

function cancelReg(id) {
    if (confirm('Cancel registration?')) {
        userRegistrations = userRegistrations.filter(w => w.id !== id);
        localStorage.setItem('userRegistrations', JSON.stringify(userRegistrations));
        loadMyWorkshops();
        showNotification('Registration cancelled');
    }
}

document.getElementById('clearCartBtn')?.addEventListener('click', () => { userCart = []; localStorage.setItem('userCart', JSON.stringify(userCart)); loadWorkshopsGrid(); updateCart(); showNotification('Cart cleared'); });
document.getElementById('confirmRegistrationBtn')?.addEventListener('click', () => {
    if (userCart.length === 0) return;
    userCart.forEach(w => { if (!userRegistrations.some(r => r.id === w.id)) userRegistrations.push(w); });
    localStorage.setItem('userRegistrations', JSON.stringify(userRegistrations));
    showNotification(`✅ Registered for ${userCart.length} workshop(s)!`);
    userCart = []; localStorage.setItem('userCart', JSON.stringify(userCart));
    loadWorkshopsGrid(); updateCart(); loadMyWorkshops();
});

// Make functions global
window.toggleSelect = toggleSelect;
window.removeFromCart = removeFromCart;
window.cancelReg = cancelReg;

// ========== MEMBERSHIP ==========
function initMembership() {
    document.querySelectorAll('.btn-membership').forEach(btn => {
        btn.addEventListener('click', () => { showNotification(`🎉 ${btn.dataset.plan} plan trial started!`); });
    });
}

// ========== NEWSLETTER ==========
function initNewsletter() {
    document.getElementById('newsletterForm').addEventListener('submit', (e) => {
        e.preventDefault();
        showNotification(`✅ Subscribed! Welcome ${document.getElementById('newsName').value}`);
        e.target.reset();
    });
}

// ========== DOWNLOAD SCHEDULE ==========
function initDownload() {
    document.getElementById('downloadScheduleBtn').addEventListener('click', () => {
        let text = "MASTERYLAB SCHEDULE\n\nDAY 1\n9AM Registration\n10AM Keynote\n12PM Lunch\n2PM Workshop\n\nDAY 2\n9:30AM Advanced ML\n12PM Lunch\n3PM Panel\n\nDAY 3\n10AM Presentations\n1PM Closing";
        const blob = new Blob([text], { type: 'text/plain' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'MasteryLab_Schedule.txt';
        a.click();
        showNotification('Schedule downloaded!');
    });
}

// ========== TESTIMONIALS ==========
function loadTestimonials() {
    const container = document.getElementById('testimonialsGrid');
    if (!container) return;
    container.innerHTML = testimonials.map(t => `<div class="testimonial-card"><div class="testimonial-content"><p>"${t.text}"</p><strong>${t.name}</strong> ${'⭐'.repeat(t.rating)}</div></div>`).join('');
}

// ========== THEMES ==========
function initThemes() {
    const themes = { default: '#6c63ff', ocean: '#1e3c72', sunset: '#ff6b6b', forest: '#11998e' };
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.documentElement.style.setProperty('--primary-color', themes[btn.dataset.theme]);
            showNotification(`Theme changed to ${btn.dataset.theme}`);
        });
    });
}

// ========== SCROLL BUTTON ==========
function initScrollBtn() {
    document.getElementById('viewScheduleBtn')?.addEventListener('click', () => {
        document.getElementById('schedule').scrollIntoView({ behavior: 'smooth' });
    });
}

// ========== ADMIN ==========
function initAdmin() {
    document.getElementById('adminAccessBtn').addEventListener('click', () => {
        const pwd = prompt("Admin Password:");
        if (pwd === "masterylab2026") alert("👑 Welcome Admin! Full access granted.\n\nTotal Users: " + leaderboardData.length + "\nTotal Points: " + leaderboardData.reduce((s,u)=>s+u.points,0));
        else alert("Wrong password!");
    });
}

// ========== INITIALIZE ==========
document.addEventListener('DOMContentLoaded', () => {
    initCountdown();
    updateLeaderboard();
    loadSchedule('day1');
    initTabs();
    initDarkMode();
    initAttendanceMode();
    initReferral();
    initChat();
    initTicketModal();
    loadWorkshopsGrid();
    updateCart();
    loadMyWorkshops();
    initMembership();
    initNewsletter();
    initDownload();
    loadTestimonials();
    initThemes();
    initScrollBtn();
    initAdmin();
    console.log('✅ MasteryLab Website Loaded! Admin password: masterylab2026');
});