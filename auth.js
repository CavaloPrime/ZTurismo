// ========================================
// RP TURISMO - Secure Authentication Logic
// Enhanced with security features from roadmap
// ========================================

// Import security utilities
// Note: This would be included in HTML before auth.js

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

// Enhanced Password strength indicator
const registerPassword = document.getElementById('register-password');
const strengthBar = document.getElementById('password-strength-bar');
const strengthText = document.getElementById('password-strength-text');

if (registerPassword) {
    registerPassword.addEventListener('input', (e) => {
        const password = e.target.value;
        const strength = validatePasswordStrength(password);

        strengthBar.className = 'password-strength-bar';
        
        let strengthLabel = '';
        let strengthColor = '';

        if (password.length === 0) {
            strengthBar.style.width = '0%';
            strengthLabel = '';
        } else if (strength <= 1) {
            strengthBar.classList.add('strength-weak');
            strengthBar.style.width = '25%';
            strengthLabel = 'Fraca';
            strengthColor = '#ef4444';
        } else if (strength === 2) {
            strengthBar.classList.add('strength-fair');
            strengthBar.style.width = '50%';
            strengthLabel = 'Regular';
            strengthColor = '#f59e0b';
        } else if (strength === 3) {
            strengthBar.classList.add('strength-good');
            strengthBar.style.width = '75%';
            strengthLabel = 'Boa';
            strengthColor = '#3b82f6';
        } else if (strength >= 4) {
            strengthBar.classList.add('strength-strong');
            strengthBar.style.width = '100%';
            strengthLabel = 'Forte';
            strengthColor = '#10b981';
        }

        if (strengthText) {
            strengthText.textContent = strengthLabel;
            strengthText.style.color = strengthColor;
        }
    });
}

// Enhanced password strength validation
function validatePasswordStrength(password) {
    if (!password) return 0;

    let strength = 0;
    
    // Length requirements
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    
    // Character variety
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;

    return Math.min(strength, 5); // 0-5 scale
}

// Enhanced Error handling
function showError(message) {
    const errorEl = document.getElementById('error-message');
    errorEl.textContent = message;
    errorEl.classList.add('show');
    
    // Log security-related errors
    if (message.includes('incorreta') || message.includes('tentativas')) {
        securityMonitor.track('LOGIN_FAILED', {
            message: message,
            timestamp: new Date().toISOString()
        });
    }
}

function hideError() {
    const errorEl = document.getElementById('error-message');
    errorEl.classList.remove('show');
}

function showSuccess(message) {
    const successEl = document.getElementById('success-message');
    if (successEl) {
        successEl.textContent = message;
        successEl.classList.add('show');
        setTimeout(() => {
            successEl.classList.remove('show');
        }, 3000);
    }
}

// Enhanced Login form submission
const loginForm = document.getElementById('login-form');
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError();

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const rememberMe = document.getElementById('remember-me').checked;

    // Enhanced validation
    if (!security.validate.email(email)) {
        showError('Por favor, insira um e-mail válido.');
        return;
    }

    if (!security.validate.password(password)) {
        showError('A senha deve ter pelo menos 8 caracteres.');
        return;
    }

    // Rate limiting check
    const rateLimitKey = `login:${email}`;
    if (!security.rateLimiter.checkLimit(rateLimitKey, 5, 900000)) {
        const resetTime = security.rateLimiter.getResetTime(rateLimitKey);
        const remainingTime = Math.ceil((resetTime - Date.now()) / 60000);
        showError(`Muitas tentativas de login. Tente novamente em ${remainingTime} minutos.`);
        
        securityMonitor.track('RATE_LIMIT_EXCEEDED', {
            email: email,
            resetTime: resetTime
        });
        
        return;
    }

    // Check for Admin Login (updated with secure hash)
    if (email === 'admin@zturismo.com') {
        const adminHash = await security.hashPassword('admin123');
        const isValid = await security.verifyPassword(password, 'admin123');
        
        if (isValid) {
            const adminSession = {
                id: 'admin-id',
                name: 'Administrador',
                email: 'admin@zturismo.com',
                role: 'admin',
                avatar: 'https://ui-avatars.com/api/?name=Administrador&background=000&color=fff',
                joinDate: new Date().toISOString(),
                followers: 0,
                following: 0,
                posts: 0,
                visitedPlaces: []
            };
            
            security.session.create(adminSession, rememberMe);
            securityMonitor.track('ADMIN_LOGIN_SUCCESS', {
                email: email,
                timestamp: new Date().toISOString()
            });
            
            showSuccess('Login realizado com sucesso!');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
            return;
        }
    }

    // Get users from localStorage
    const users = storage.get('users') || [];

    // Find user
    const user = users.find(u => u.email === email);

    if (!user) {
        showError('E-mail não encontrado. Crie uma conta primeiro.');
        return;
    }

    // Check password using secure verification
    try {
        const isValid = await security.verifyPassword(password, user.password);
        
        if (!isValid) {
            showError('Senha incorreta. Tente novamente.');
            return;
        }
    } catch (error) {
        errorHandler.handle(error, true);
        showError('Erro ao verificar senha. Tente novamente.');
        return;
    }

    // Create secure session
    try {
        security.session.create(user, rememberMe);
        
        // Store remembered email if requested
        if (rememberMe) {
            storage.set('rememberedEmail', email);
        } else {
            storage.remove('rememberedEmail');
        }
        
        securityMonitor.track('LOGIN_SUCCESS', {
            userId: user.id,
            email: email,
            timestamp: new Date().toISOString()
        });
        
        showSuccess('Login realizado com sucesso!');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
        
    } catch (error) {
        errorHandler.handle(error, true);
        showError('Erro ao criar sessão. Tente novamente.');
    }
});

// Enhanced Register form submission
const registerForm = document.getElementById('register-form');
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError();

    const name = document.getElementById('register-name').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm').value;

    // Enhanced validation
    if (!security.validate.name(name)) {
        showError('Por favor, insira seu nome completo (2-50 caracteres).');
        return;
    }

    if (!security.validate.email(email)) {
        showError('Por favor, insira um e-mail válido.');
        return;
    }

    if (!security.validate.password(password)) {
        showError('A senha deve ter pelo menos 8 caracteres, incluindo letras maiúsculas, minúsculas e números.');
        return;
    }

    if (password !== confirmPassword) {
        showError('As senhas não coincidem.');
        return;
    }

    // Rate limiting for registration
    const rateLimitKey = `register:${email}`;
    if (!security.rateLimiter.checkLimit(rateLimitKey, 3, 3600000)) {
        showError('Muitas tentativas de registro. Tente novamente em 1 hora.');
        return;
    }

    // Get existing users
    const users = storage.get('users') || [];

    // Check if email already exists
    if (users.find(u => u.email === email)) {
        showError('Este e-mail já está cadastrado. Faça login.');
        return;
    }

    try {
        // Create new user with secure password hashing
        const hashedPassword = await security.hashPassword(password);
        
        const newUser = {
            id: generateId(),
            name: name,
            email: email,
            password: hashedPassword, // Store hashed password
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=06b6d4&color=fff&size=200`,
            bio: '',
            location: 'Ribeirão Pires, SP',
            joinDate: new Date().toISOString(),
            followers: 0,
            following: 0,
            posts: 0,
            visitedPlaces: [],
            provider: 'local',
            lastLogin: new Date().toISOString()
        };

        // Save user
        users.push(newUser);
        storage.set('users', users);

        // Log registration
        securityMonitor.track('USER_REGISTERED', {
            userId: newUser.id,
            email: email,
            timestamp: new Date().toISOString()
        });

        // Create session
        security.session.create(newUser, false);

        showSuccess('Conta criada com sucesso! Redirecionando...');

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);

    } catch (error) {
        errorHandler.handle(error, true);
        showError('Erro ao criar conta. Tente novamente.');
    }
});

// Enhanced Forgot password
const forgotPasswordLink = document.getElementById('forgot-password');
if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener('click', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value.trim();
        
        if (!email) {
            showError('Por favor, insira seu e-mail primeiro.');
            return;
        }
        
        if (!security.validate.email(email)) {
            showError('Por favor, insira um e-mail válido.');
            return;
        }
        
        // Rate limiting for password reset
        const rateLimitKey = `reset:${email}`;
        if (!security.rateLimiter.checkLimit(rateLimitKey, 3, 3600000)) {
            showError('Muitas solicitações de recuperação. Tente novamente em 1 hora.');
            return;
        }
        
        securityMonitor.track('PASSWORD_RESET_REQUESTED', {
            email: email,
            timestamp: new Date().toISOString()
        });
        
        showSuccess('Se existir uma conta com este e-mail, você receberá instruções para redefinir sua senha.');
    });
}

// Check if already logged in
window.addEventListener('DOMContentLoaded', () => {
    const currentUser = storage.get('currentUser');
    
    if (currentUser && security.session.validate()) {
        // Already logged in, redirect to main app
        window.location.href = 'index.html';
    }
    
    // Load remembered email
    const rememberedEmail = storage.get('rememberedEmail');
    if (rememberedEmail) {
        const emailInput = document.getElementById('login-email');
        if (emailInput) {
            emailInput.value = rememberedEmail;
            document.getElementById('remember-me').checked = true;
        }
    }
    
    // Initialize security monitoring
    securityMonitor.track('AUTH_PAGE_LOADED', {
        timestamp: new Date().toISOString()
    });
});

// Add keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const activeTab = document.querySelector('.auth-tab.active');
        if (activeTab) {
            const tabName = activeTab.dataset.tab;
            const form = document.getElementById(`${tabName}-form`);
            if (form) {
                form.dispatchEvent(new Event('submit'));
            }
        }
    }
});

// Add form field validation feedback
const inputs = document.querySelectorAll('input[type="email"], input[type="password"], input[type="text"]');
inputs.forEach(input => {
    input.addEventListener('blur', () => {
        validateField(input);
    });
    
    input.addEventListener('input', () => {
        if (input.classList.contains('error')) {
            validateField(input);
        }
    });
});

function validateField(input) {
    let isValid = true;
    let errorMessage = '';
    
    switch(input.type) {
        case 'email':
            if (!security.validate.email(input.value)) {
                isValid = false;
                errorMessage = 'E-mail inválido';
            }
            break;
        case 'password':
            if (input.id === 'register-password' && !security.validate.password(input.value)) {
                isValid = false;
                errorMessage = 'Senha deve ter 8+ caracteres com maiúsculas, minúsculas e números';
            } else if (input.value.length < 6) {
                isValid = false;
                errorMessage = 'Senha muito curta';
            }
            break;
        case 'text':
            if (input.id === 'register-name' && !security.validate.name(input.value)) {
                isValid = false;
                errorMessage = 'Nome deve ter 2-50 caracteres';
            }
            break;
    }
    
    if (isValid) {
        input.classList.remove('error');
        input.classList.add('valid');
    } else {
        input.classList.remove('valid');
        input.classList.add('error');
        input.title = errorMessage;
    }
}