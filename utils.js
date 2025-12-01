// ========================================
// RP TURISMO - Utility Functions
// Rede Social de Turismo de Ribeirão Pires
// ========================================

// === SUPABASE CONFIGURATION ===
const SUPABASE_URL = 'https://omnnifjcddxetnvinclz.supabase.co';
const SUPABASE_KEY = 'YOUR_SUPABASE_ANON_KEY'; // <--- REPLACE THIS WITH YOUR KEY

// Initialize Supabase
const supabase = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

// === LOCAL STORAGE HELPERS (Deprecated - Keeping for transition) ===
const storage = {
  get: (key) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Error getting from localStorage:', error);
      return null;
    }
  },

  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Error setting to localStorage:', error);
      return false;
    }
  },

  remove: (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Error removing from localStorage:', error);
      return false;
    }
  },

  clear: () => {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  }
};

// === DATE FORMATTING ===
const formatDate = {
  // Format to relative time (e.g., "há 2 horas")
  relative: (date) => {
    const now = new Date();
    const past = new Date(date);
    const diffMs = now - past;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);
    const diffWeek = Math.floor(diffDay / 7);
    const diffMonth = Math.floor(diffDay / 30);
    const diffYear = Math.floor(diffDay / 365);

    if (diffSec < 60) return 'agora mesmo';
    if (diffMin < 60) return `há ${diffMin} ${diffMin === 1 ? 'minuto' : 'minutos'}`;
    if (diffHour < 24) return `há ${diffHour} ${diffHour === 1 ? 'hora' : 'horas'}`;
    if (diffDay < 7) return `há ${diffDay} ${diffDay === 1 ? 'dia' : 'dias'}`;
    if (diffWeek < 4) return `há ${diffWeek} ${diffWeek === 1 ? 'semana' : 'semanas'}`;
    if (diffMonth < 12) return `há ${diffMonth} ${diffMonth === 1 ? 'mês' : 'meses'}`;
    return `há ${diffYear} ${diffYear === 1 ? 'ano' : 'anos'}`;
  },

  // Format to readable date (e.g., "28 de novembro de 2025")
  readable: (date) => {
    const d = new Date(date);
    const months = [
      'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
      'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
    ];
    return `${d.getDate()} de ${months[d.getMonth()]} de ${d.getFullYear()}`;
  },

  // Format to short date (e.g., "28/11/2025")
  short: (date) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }
};

// === VALIDATION ===
const validate = {
  email: (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },

  password: (password) => {
    // At least 6 characters
    return password && password.length >= 6;
  },

  passwordStrength: (password) => {
    if (!password) return 0;

    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 10) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;

    return Math.min(strength, 4); // 0-4 scale
  },

  name: (name) => {
    return name && name.trim().length >= 2;
  },

  required: (value) => {
    return value && value.toString().trim().length > 0;
  }
};

// === UNIQUE ID GENERATOR ===
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// === DEBOUNCE ===
const debounce = (func, wait = 300) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// === TOAST NOTIFICATIONS ===
const toast = {
  container: null,

  init: () => {
    if (!toast.container) {
      toast.container = document.createElement('div');
      toast.container.id = 'toast-container';
      toast.container.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 10px;
        max-width: 400px;
      `;
      document.body.appendChild(toast.container);
    }
  },

  show: (message, type = 'info', duration = 3000) => {
    toast.init();

    const toastEl = document.createElement('div');
    toastEl.className = `toast toast-${type} animate-slideInRight`;

    const colors = {
      success: '#10b981',
      error: '#ef4444',
      warning: '#f59e0b',
      info: '#3b82f6'
    };

    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ'
    };

    toastEl.style.cssText = `
      background: white;
      padding: 16px 20px;
      border-radius: 12px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
      display: flex;
      align-items: center;
      gap: 12px;
      border-left: 4px solid ${colors[type]};
      min-width: 300px;
      animation: slideInRight 0.3s ease-out;
    `;

    toastEl.innerHTML = `
      <span style="
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: ${colors[type]};
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        flex-shrink: 0;
      ">${icons[type]}</span>
      <span style="flex: 1; color: #374151; font-size: 14px;">${message}</span>
    `;

    toast.container.appendChild(toastEl);

    setTimeout(() => {
      toastEl.style.animation = 'fadeOut 0.3s ease-out';
      setTimeout(() => {
        toastEl.remove();
      }, 300);
    }, duration);
  },

  success: (message, duration) => toast.show(message, 'success', duration),
  error: (message, duration) => toast.show(message, 'error', duration),
  warning: (message, duration) => toast.show(message, 'warning', duration),
  info: (message, duration) => toast.show(message, 'info', duration)
};

// === IMAGE COMPRESSION ===
const compressImage = (file, maxWidth = 1200, quality = 0.8) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            resolve(blob);
          },
          'image/jpeg',
          quality
        );
      };

      img.onerror = reject;
      img.src = e.target.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// === FILE TO BASE64 ===
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// === TRUNCATE TEXT ===
const truncate = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substr(0, maxLength) + '...';
};

// === ESCAPE HTML ===
const escapeHtml = (text) => {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
};

// === RANDOM ELEMENT FROM ARRAY ===
const randomElement = (array) => {
  return array[Math.floor(Math.random() * array.length)];
};

// === SHUFFLE ARRAY ===
const shuffle = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// === THEME TOGGLE ===
const theme = {
  get: () => {
    return storage.get('theme') || 'light';
  },

  set: (themeName) => {
    document.documentElement.setAttribute('data-theme', themeName);
    storage.set('theme', themeName);
  },

  toggle: () => {
    const current = theme.get();
    const newTheme = current === 'light' ? 'dark' : 'light';
    theme.set(newTheme);
    return newTheme;
  },

  init: () => {
    const savedTheme = theme.get();
    theme.set(savedTheme);
  }
};

// === MODAL HELPERS ===
const modal = {
  open: (modalId) => {
    const modalEl = document.getElementById(modalId);
    if (modalEl) {
      modalEl.classList.remove('hidden');
      modalEl.classList.add('flex');
      document.body.style.overflow = 'hidden';
    }
  },

  close: (modalId) => {
    const modalEl = document.getElementById(modalId);
    if (modalEl) {
      modalEl.classList.add('hidden');
      modalEl.classList.remove('flex');
      document.body.style.overflow = '';
    }
  },

  closeAll: () => {
    const modals = document.querySelectorAll('[id$="-modal"]');
    modals.forEach(m => {
      m.classList.add('hidden');
      m.classList.remove('flex');
    });
    document.body.style.overflow = '';
  }
};

// === SCROLL TO TOP ===
const scrollToTop = (smooth = true) => {
  window.scrollTo({
    top: 0,
    behavior: smooth ? 'smooth' : 'auto'
  });
};

// === FORMAT NUMBER ===
const formatNumber = (num) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    storage,
    formatDate,
    validate,
    generateId,
    debounce,
    toast,
    compressImage,
    fileToBase64,
    truncate,
    escapeHtml,
    randomElement,
    shuffle,
    theme,
    modal,
    scrollToTop,
    formatNumber
  };
}
