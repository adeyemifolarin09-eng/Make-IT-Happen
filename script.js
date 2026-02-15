// App State
let currentUser = null;
let users = JSON.parse(localStorage.getItem('users')) || [];
let questions = JSON.parse(localStorage.getItem('questions')) || [];
let messages = JSON.parse(localStorage.getItem('messages')) || [];

// Initialize default admin user if no users exist
if (users.length === 0) {
    const defaultUser = {
        id: '1',
        username: 'demo',
        email: 'demo@example.com',
        password: 'password123',
        bio: 'Welcome to my NGL page!',
        createdAt: new Date().toISOString()
    };
    users.push(defaultUser);
    saveUsers();
}

// Utility Functions
function saveUsers() {
    localStorage.setItem('users', JSON.stringify(users));
}

function saveQuestions() {
    localStorage.setItem('questions', JSON.stringify(questions));
}

function saveMessages() {
    localStorage.setItem('messages', JSON.stringify(messages));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function showAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    const container = document.querySelector('.container');
    container.insertBefore(alertDiv, container.firstChild);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 3000);
}

// Page Navigation
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show selected page
    document.getElementById(pageId + 'Page').classList.add('active');
    
    // Update navigation based on login state
    updateNavigation();
    
    // Load page-specific data
    if (pageId === 'dashboard' && currentUser) {
        loadDashboard();
    }
}

// Update navigation links
function updateNavigation() {
    const loginLink = document.getElementById('loginLink');
    const registerLink = document.getElementById('registerLink');
    const logoutLink = document.getElementById('logoutLink');
    
    if (currentUser) {
        loginLink.style.display = 'none';
        registerLink.style.display = 'none';
        logoutLink.style.display = 'inline';
    } else {
        loginLink.style.display = 'inline';
        registerLink.style.display = 'inline';
        logoutLink.style.display = 'none';
    }
}

// Authentication Functions
function handleRegister(event) {
    event.preventDefault();
    
    const username = document.getElementById('regUsername').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    
    // Check if user exists
    const existingUser = users.find(u => u.email === email || u.username === username);
    if (existingUser) {
        showAlert('User already exists!', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        id: generateId(),
        username,
        email,
        password,
        bio: 'Welcome to my NGL page!',
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    saveUsers();
    
    showAlert('Registration successful! Please login.', 'success');
    showPage('login');
}

function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = user;
        showAlert('Login successful!', 'success');
        showPage('dashboard');
    } else {
        showAlert('Invalid email or password!', 'error');
    }
}

function logout() {
    currentUser = null;
    showAlert('Logged out successfully!', 'success');
    showPage('home');
}

// Dashboard Functions
function loadDashboard() {
    document.getElementById('dashboardUsername').textContent = currentUser.username;
    
    const profileLink = `${window.location.origin}${window.location.pathname}?user=${currentUser.username}`;
    document.getElementById('profileLink').textContent = profileLink;
    
    loadUserQuestions();
    loadUserMessages();
}

function loadUserQuestions() {
    const userQuestions = questions.filter(q => q.userId === currentUser.id);
    const questionsList = document.getElementById('questionsList');
    
    if (userQuestions.length === 0) {
        questionsList.innerHTML = '<p class="no-data">No questions yet. Create your first question above!</p>';
        return;
    }
    
    questionsList.innerHTML = userQuestions.map(q => `
        <div class="question-card" data-id="${q.id}">
            <div class="question-content">
                <div class="question-text">${q.question}</div>
                <div class="question-meta">
                    Responses: ${q.responseCount || 0} | 
                    Status: ${q.isActive ? 'Active' : 'Inactive'}
                </div>
            </div>
            <div class="question-actions">
                <button class="toggle-btn ${q.isActive ? 'active' : ''}" onclick="toggleQuestion('${q.id}')">
                    <i class="fas ${q.isActive ? 'fa-eye' : 'fa-eye-slash'}"></i>
                </button>
                <button class="delete-btn" onclick="deleteQuestion('${q.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function loadUserMessages() {
    const userMessages = messages
        .filter(m => m.recipientId === currentUser.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    const messagesList = document.getElementById('messagesList');
    
    if (userMessages.length === 0) {
        messagesList.innerHTML = '<p class="no-data">No messages yet. Share your profile link to get messages!</p>';
        return;
    }
    
    messagesList.innerHTML = userMessages.map(m => {
        const question = questions.find(q => q.id === m.questionId);
        return `
            <div class="message-card">
                <div class="message-question">${question ? question.question : 'Anonymous Question'}</div>
                <div class="message-content">${m.content}</div>
                <div class="message-time">${new Date(m.createdAt).toLocaleString()}</div>
            </div>
        `;
    }).join('');
}

function handleCreateQuestion(event) {
    event.preventDefault();
    
    const questionText = document.getElementById('questionInput').value;
    
    const newQuestion = {
        id: generateId(),
        userId: currentUser.id,
        question: questionText,
        isActive: true,
        responseCount: 0,
        createdAt: new Date().toISOString()
    };
    
    questions.push(newQuestion);
    saveQuestions();
    
    document.getElementById('questionInput').value = '';
    showAlert('Question created successfully!', 'success');
    loadUserQuestions();
}

function toggleQuestion(questionId) {
    const question = questions.find(q => q.id === questionId);
    if (question) {
        question.isActive = !question.isActive;
        saveQuestions();
        loadUserQuestions();
    }
}

function deleteQuestion(questionId) {
    if (confirm('Are you sure you want to delete this question?')) {
        questions = questions.filter(q => q.id !== questionId);
        messages = messages.filter(m => m.questionId !== questionId);
        saveQuestions();
        saveMessages();
        loadUserQuestions();
        loadUserMessages();
        showAlert('Question deleted successfully!', 'success');
    }
}

// Public User Page Functions
function loadUserPage(username) {
    const user = users.find(u => u.username === username);
    
    if (!user) {
        showPage('home');
        showAlert('User not found!', 'error');
        return;
    }
    
    document.getElementById('publicUsername').textContent = user.username + "'s Page";
    document.getElementById('publicBio').textContent = user.bio || 'Ask me anything anonymously!';
    
    const userQuestions = questions.filter(q => q.userId === user.id && q.isActive);
    const publicQuestions = document.getElementById('publicQuestions');
    
    if (userQuestions.length === 0) {
        publicQuestions.innerHTML = '<p class="no-data">No active questions available.</p>';
        return;
    }
    
    publicQuestions.innerHTML = userQuestions.map(q => `
        <div class="public-question-card">
            <h3>${q.question}</h3>
            <form class="answer-form" onsubmit="handleSubmitMessage(event, '${q.id}', '${user.id}')">
                <textarea name="message" placeholder="Type your anonymous message..." required maxlength="500"></textarea>
                <button type="submit" class="btn btn-primary">Send Anonymously</button>
            </form>
        </div>
    `).join('');
}

function handleSubmitMessage(event, questionId, recipientId) {
    event.preventDefault();
    
    const messageText = event.target.message.value;
    
    const newMessage = {
        id: generateId(),
        questionId,
        recipientId,
        content: messageText,
        isAnonymous: true,
        read: false,
        createdAt: new Date().toISOString()
    };
    
    messages.push(newMessage);
    saveMessages();
    
    // Increment response count
    const question = questions.find(q => q.id === questionId);
    if (question) {
        question.responseCount = (question.responseCount || 0) + 1;
        saveQuestions();
    }
    
    showAlert('Message sent successfully!', 'success');
    event.target.reset();
}

// Copy profile link
function copyProfileLink() {
    const link = document.getElementById('profileLink').textContent;
    navigator.clipboard.writeText(link).then(() => {
        showAlert('Profile link copied to clipboard!', 'success');
    });
}

// Check URL parameters on load
function checkUrlParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const username = urlParams.get('user');
    
    if (username) {
        showPage('user');
        loadUserPage(username);
    }
}

// Initialize app
window.onload = function() {
    showPage('home');
    checkUrlParams();
};

// Make functions globally available
window.showPage = showPage;
window.handleRegister = handleRegister;
window.handleLogin = handleLogin;
window.logout = logout;
window.handleCreateQuestion = handleCreateQuestion;
window.toggleQuestion = toggleQuestion;
window.deleteQuestion = deleteQuestion;
window.handleSubmitMessage = handleSubmitMessage;
window.copyProfileLink = copyProfileLink;