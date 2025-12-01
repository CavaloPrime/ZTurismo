// ========================================
// ZTurismo - Security Enhancements
// Critical security implementations for immediate deployment
// ========================================

// Password Hashing with Web Crypto API
const security = {
    // Hash password using SHA-256 (temporary solution until backend)
    async hashPassword(password) {
        const encoder = new TextEncoder();
        const data = encoder.encode(password + 'zturismo-salt'); // Add salt
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    },
    
    // Verify password against hash
    async verifyPassword(password, hashedPassword) {
        const hashedInput = await security.hashPassword(password);
        return hashedInput === hashedPassword;
    },
    
    // XSS Protection - Sanitize HTML input
    sanitizeHtml(input) {
        if (!input) return '';
        
        return input
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;')
            .replace(/javascript:/gi, '')
            .replace(/on\w+\s*=/gi, '')
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    },
    
    // Rate Limiting Implementation
    rateLimiter: {
        attempts: {},
        
        checkLimit(key, limit = 5, windowMs = 900000) { // 15 minutes default
            const now = Date.now();
            
            if (!this.attempts[key]) {
                this.attempts[key] = [];
            }
            
            // Clean old attempts
            this.attempts[key] = this.attempts[key].filter(
                time => now - time < windowMs
            );
            
            // Check if limit exceeded
            if (this.attempts[key].length >= limit) {
                return false;
            }
            
            // Add new attempt
            this.attempts[key].push(now);
            return true;
        },
        
        getRemainingAttempts(key, limit = 5, windowMs = 900000) {
            const now = Date.now();
            
            if (!this.attempts[key]) {
                return limit;
            }
            
            const validAttempts = this.attempts[key].filter(
                time => now - time < windowMs
            );
            
            return Math.max(0, limit - validAttempts.length);
        },
        
        getResetTime(key, windowMs = 900000) {
            if (!this.attempts[key] || this.attempts[key].length === 0) {
                return 0;
            }
            
            const oldestAttempt = Math.min(...this.attempts[key]);
            return oldestAttempt + windowMs;
        }
    },
    
    // Input Validation
    validate: {
        email: (email) => {
            const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return re.test(email) && email.length <= 254;
        },
        
        password: (password) => {
            return password && 
                   password.length >= 8 && 
                   password.length <= 128 &&
                   /[A-Z]/.test(password) &&
                   /[a-z]/.test(password) &&
                   /\d/.test(password);
        },
        
        name: (name) => {
            return name && 
                   name.trim().length >= 2 && 
                   name.trim().length <= 50 &&
                   /^[a-zA-Z\s\u00C0-\u00FF]+$/.test(name);
        },
        
        postContent: (content) => {
            return content && 
                   content.trim().length >= 1 && 
                   content.trim().length <= 2000;
        }
    },
    
    // Session Management
    session: {
        create(userData, rememberMe = false) {
            const sessionData = {
                userId: userData.id,
                email: userData.email,
                name: userData.name,
                role: userData.role || 'user',
                sessionId: this.generateSessionId(),
                createdAt: Date.now(),
                expiresAt: Date.now() + (rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000),
                rememberMe: rememberMe
            };
            
            storage.set('currentUser', sessionData);
            
            // Log security event
            securityMonitor.track('SESSION_CREATED', {
                userId: userData.id,
                rememberMe: rememberMe
            });
            
            return sessionData;
        },
        
        validate() {
            const currentUser = storage.get('currentUser');
            if (!currentUser) return false;
            
            if (Date.now() > currentUser.expiresAt) {
                this.destroy();
                return false;
            }
            
            return true;
        },
        
        destroy() {
            const currentUser = storage.get('currentUser');
            if (currentUser) {
                securityMonitor.track('SESSION_DESTROYED', {
                    userId: currentUser.userId
                });
            }
            
            storage.remove('currentUser');
            storage.remove('rememberedEmail');
        },
        
        extend() {
            const currentUser = storage.get('currentUser');
            if (currentUser) {
                currentUser.expiresAt = Date.now() + (currentUser.rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000);
                storage.set('currentUser', currentUser);
            }
        },
        
        generateSessionId() {
            return Date.now().toString(36) + Math.random().toString(36).substr(2) + Math.random().toString(36).substr(2);
        }
    },
    
    // Security Monitoring
    securityMonitor: {
        events: [],
        
        track(eventType, details = {}) {
            const event = {
                type: eventType,
                timestamp: new Date().toISOString(),
                details: details,
                userAgent: navigator.userAgent,
                url: window.location.href
            };
            
            this.events.push(event);
            
            // Keep only last 100 events
            if (this.events.length > 100) {
                this.events.splice(0, this.events.length - 100);
            }
            
            storage.set('securityEvents', this.events);
            
            // Log critical events
            if (['LOGIN_FAILED', 'RATE_LIMIT_EXCEEDED', 'SECURITY_VIOLATION'].includes(eventType)) {
                console.warn('Security Event:', event);
            }
        },
        
        getEvents() {
            return storage.get('securityEvents') || [];
        },
        
        clear() {
            this.events = [];
            storage.remove('securityEvents');
        }
    },
    
    // CSRF Protection
    csrf: {
        getToken() {
            let token = storage.get('csrfToken');
            if (!token) {
                token = this.generateToken();
                storage.set('csrfToken', token);
            }
            return token;
        },
        
        generateToken() {
            return Date.now().toString(36) + Math.random().toString(36).substr(2);
        },
        
        validateToken(token) {
            const storedToken = storage.get('csrfToken');
            return storedToken && token === storedToken;
        }
    },
    
    // Security Headers Helper
    addSecurityHeaders() {
        // Content Security Policy
        const csp = document.createElement('meta');
        csp.httpEquiv = 'Content-Security-Policy';
        csp.content = "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; img-src 'self' data: https: https://ui-avatars.com https://images.unsplash.com; font-src 'self' https://cdnjs.cloudflare.com; connect-src 'self' https://omnnifjcddxetnvinclz.supabase.co;";
        document.head.appendChild(csp);
        
        // X-Frame-Options
        const xfo = document.createElement('meta');
        xfo.httpEquiv = 'X-Frame-Options';
        xfo.content = 'DENY';
        document.head.appendChild(xfo);
        
        // X-Content-Type-Options
        const xcto = document.createElement('meta');
        xcto.httpEquiv = 'X-Content-Type-Options';
        xcto.content = 'nosniff';
        document.head.appendChild(xcto);
        
        // Referrer Policy
        const referrer = document.createElement('meta');
        referrer.httpEquiv = 'Referrer-Policy';
        referrer.content = 'strict-origin-when-cross-origin';
        document.head.appendChild(referrer);
    }
};

// Enhanced Error Handler
const errorHandler = {
    log(error, context = {}) {
        // Don't log sensitive information
        const safeError = {
            message: error.message,
            stack: error.stack,
            context: {
                url: window.location.href,
                userAgent: navigator.userAgent,
                timestamp: new Date().toISOString(),
                ...context
            }
        };
        
        console.error('Application Error:', safeError);
        
        // Store in localStorage for debugging
        const logs = storage.get('errorLogs') || [];
        logs.push(safeError);
        
        // Keep only last 50 logs
        if (logs.length > 50) {
            logs.splice(0, logs.length - 50);
        }
        
        storage.set('errorLogs', logs);
    },
    
    handle(error, showMessage = false) {
        this.log(error);
        
        if (showMessage) {
            toast.error('Ocorreu um erro. Tente novamente.');
        }
    }
};

// Initialize security on page load
document.addEventListener('DOMContentLoaded', () => {
    // Add security headers
    security.addSecurityHeaders();
    
    // Validate session on page load
    if (!security.session.validate()) {
        security.session.destroy();
        window.location.href = 'auth.html';
    }
    
    // Extend session on user activity
    const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    activityEvents.forEach(event => {
        document.addEventListener(event, () => {
            security.session.extend();
        }, { passive: true });
    });
});

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { security, errorHandler };
}