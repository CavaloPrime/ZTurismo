// ========================================
// RP TURISMO - Authentication Logic
// ========================================

// Tab switching
const authTabs = document.querySelectorAll('.auth-tab');
const authForms = document.querySelectorAll('.auth-form');

authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const tabName = tab.dataset.tab;

        // Update active tab
        authTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        // Update active form
        authForms.forEach(f => f.classList.remove('active'));
        document.getElementById(`${tabName}-form`).classList.add('active');

        // Clear error message
        hideError();
    });
});

// Password strength indicator
const registerPassword = document.getElementById('register-password');
const strengthBar = document.getElementById('password-strength-bar');

if (registerPassword) {
    registerPassword.addEventListener('input', (e) => {
        const password = e.target.value;
        const strength = validate.passwordStrength(password);

        strengthBar.className = 'password-strength-bar';

        if (strength === 0) {
            strengthBar.style.width = '0%';
        } else if (strength === 1) {
            strengthBar.classList.add('strength-weak');
        } else if (strength === 2) {
            strengthBar.classList.add('strength-fair');
        } else if (strength === 3) {
            strengthBar.classList.add('strength-good');
        } else if (strength >= 4) {
            strengthBar.classList.add('strength-strong');
        }
    });
}

// Error handling
function showError(message) {
    const errorEl = document.getElementById('error-message');
    errorEl.textContent = message;
    errorEl.classList.add('show');
}

function hideError() {
    const errorEl = document.getElementById('error-message');
    errorEl.classList.remove('show');
}

// Login form submission
const loginForm = document.getElementById('login-form');
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    hideError();

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const rememberMe = document.getElementById('remember-me').checked;

    // Validation
    if (!validate.email(email)) {
        showError('Por favor, insira um e-mail válido.');
        return;
    }

    if (!validate.password(password)) {
        showError('A senha deve ter pelo menos 6 caracteres.');
        return;
    }

    // Check for Admin Login
    if (email === 'admin@zturismo.com' && password === 'admin123') {
        const adminSession = {
            userId: 'admin-id',
            email: 'admin@zturismo.com',
            name: 'Administrador',
            role: 'admin',
            avatar: 'https://ui-avatars.com/api/?name=Administrador&background=000&color=fff',
            loginTime: new Date().toISOString(),
            rememberMe: rememberMe
        };
        storage.set('currentUser', adminSession);
        window.location.href = 'index.html';
        return;
    }

    // Get users from localStorage
    const users = storage.get('users') || [];

    // Find user
    const user = users.find(u => u.email === email);

    if (!user) {
        showError('E-mail não encontrado. Crie uma conta primeiro.');
        return;
    }

    // Check password (using simple btoa encoding for demo)
    const encodedPassword = btoa(password);
    if (user.password !== encodedPassword) {
        showError('Senha incorreta. Tente novamente.');
        return;
    }

    // Create session
    const session = {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: 'user',
        loginTime: new Date().toISOString(),
        rememberMe: rememberMe
    };

    storage.set('currentUser', session);

    // Redirect to main app
    window.location.href = 'index.html';
});

// Register form submission
const registerForm = document.getElementById('register-form');
registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    hideError();

    const name = document.getElementById('register-name').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm').value;

    // Validation
    if (!validate.name(name)) {
        showError('Por favor, insira seu nome completo.');
        return;
    }

    if (!validate.email(email)) {
        showError('Por favor, insira um e-mail válido.');
        return;
    }

    if (!validate.password(password)) {
        showError('A senha deve ter pelo menos 6 caracteres.');
        return;
    }

    if (password !== confirmPassword) {
        showError('As senhas não coincidem.');
        return;
    }

    // Get existing users
    const users = storage.get('users') || [];

    // Check if email already exists
    if (users.find(u => u.email === email)) {
        showError('Este e-mail já está cadastrado. Faça login.');
        return;
    }

    // Create new user
    const newUser = {
        id: generateId(),
        name: name,
        email: email,
        password: btoa(password), // Simple encoding for demo
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=06b6d4&color=fff&size=200`,
        bio: '',
        location: 'Ribeirão Pires, SP',
        joinDate: new Date().toISOString(),
        followers: 0,
        following: 0,
        posts: 0,
        visitedPlaces: []
    };

    // Save user
    users.push(newUser);
    storage.set('users', users);

    // Create session
    const session = {
        userId: newUser.id,
        email: newUser.email,
        name: newUser.name,
        loginTime: new Date().toISOString(),
        rememberMe: false
    };

    storage.set('currentUser', session);

    // Show success and redirect
    toast.success('Conta criada com sucesso! Redirecionando...');

    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
});

// Forgot password
const forgotPasswordLink = document.getElementById('forgot-password');
if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener('click', (e) => {
        e.preventDefault();
        toast.info('Funcionalidade de recuperação de senha em desenvolvimento.');
    });
}

// Check if already logged in
window.addEventListener('DOMContentLoaded', () => {
    const currentUser = storage.get('currentUser');
    if (currentUser) {
        // Already logged in, redirect to main app
        window.location.href = 'index.html';
    }
});
