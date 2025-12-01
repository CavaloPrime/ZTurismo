// ========================================
// RP TURISMO - Main Application Logic
// ========================================

// Check authentication
const currentUser = storage.get('currentUser');
if (!currentUser) {
    window.location.href = 'auth.html';
}

let user;

if (currentUser.role === 'admin') {
    // Mock admin user object for app usage
    user = {
        id: currentUser.userId,
        name: currentUser.name,
        email: currentUser.email,
        avatar: currentUser.avatar,
        role: 'admin',
        posts: 0,
        followers: 0,
        following: 0,
        visitedPlaces: []
    };
} else {
    // Get user data
    const users = storage.get('users') || [];
    user = users.find(u => u.id === currentUser.userId);

    if (!user) {
        storage.remove('currentUser');
        window.location.href = 'auth.html';
    }
}

// Initialize theme
theme.init();

// Tourist Places Data
const touristPlaces = [
    {
        id: 1,
        name: 'Represa Billings',
        category: 'Natureza',
        description: 'Principal atração natural da cidade, perfeita para esportes náuticos e contemplação.',
        image: 'images/represa_billings_1764375607630.png',
        rating: 4.8
    },
    {
        id: 2,
        name: 'Mirante Santo Antônio',
        category: 'Natureza',
        description: 'Vista panorâmica a 807m de altitude com capela histórica.',
        image: 'images/mirante_santo_antonio.jpg',
        rating: 4.9
    },
    {
        id: 3,
        name: 'Capela Nossa Senhora do Pilar',
        category: 'Cultura',
        description: 'Capela histórica de 1714, patrimônio cultural da cidade.',
        image: 'images/capela_pilar.jpg',
        rating: 4.7
    },
    {
        id: 4,
        name: 'Parque Oriental',
        category: 'Natureza',
        description: 'Parque de 100 mil m² às margens da Represa Billings.',
        image: 'images/parque_oriental_1764375649934.png',
        rating: 4.6
    },
    {
        id: 5,
        name: 'Vila do Doce',
        category: 'Gastronomia',
        description: 'Espaço de lazer com quiosques de doces e artesanato.',
        image: 'images/vila_do_doce_1764375663868.png',
        rating: 4.5
    },
    {
        id: 6,
        name: 'Jardim Oriental Mitio Tanaka',
        category: 'Natureza',
        description: 'Jardim japonês no centro da cidade, mantido há mais de 50 anos.',
        image: 'images/jardim_oriental_1764375690165.png',
        rating: 4.7
    },
    {
        id: 7,
        name: 'Complexo Ayrton Senna',
        category: 'Cultura',
        description: 'Centro cultural e esportivo, sede do Festival do Chocolate.',
        image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400',
        rating: 4.4
    },
    {
        id: 8,
        name: 'Pedra do Elefante',
        category: 'Aventura',
        description: 'Formação rochosa natural, destino para trilhas e aventura.',
        image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=400',
        rating: 4.6
    },
    {
        id: 9,
        name: 'Torre de Miroku',
        category: 'Cultura',
        description: 'Símbolo icônico da cidade com significado espiritual.',
        image: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=400',
        rating: 4.3
    },
    {
        id: 10,
        name: 'Gruta Paraíso',
        category: 'Aventura',
        description: 'Gruta natural para exploração e ecoturismo.',
        image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400',
        rating: 4.5
    }
];

// Sample Posts Data
let posts = storage.get('posts') || [
    {
        id: generateId(),
        userId: user.id,
        author: user.name,
        avatar: user.avatar,
        text: 'Que vista incrível do Mirante Santo Antônio! A 807 metros de altitude, dá pra ver toda a Represa Billings. Lugar perfeito para contemplar a natureza! 🏔️',
        image: 'images/mirante_santo_antonio_1764375621696.png',
        location: 'Mirante Santo Antônio',
        likes: 42,
        comments: 8,
        shares: 3,
        likedBy: [],
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    },
    {
        id: generateId(),
        userId: generateId(),
        author: 'Maria Silva',
        avatar: 'https://ui-avatars.com/api/?name=Maria+Silva&background=10b981&color=fff&size=200',
        text: 'Passeio maravilhoso pela Represa Billings! Água cristalina e natureza preservada. Ribeirão Pires é um tesouro! 💚',
        image: 'images/represa_billings_1764375607630.png',
        location: 'Represa Billings',
        likes: 87,
        comments: 15,
        shares: 12,
        likedBy: [],
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
    },
    {
        id: generateId(),
        userId: generateId(),
        author: 'João Santos',
        avatar: 'https://ui-avatars.com/api/?name=João+Santos&background=f59e0b&color=fff&size=200',
        text: 'A Capela do Pilar é simplesmente encantadora! Construída em 1714, é um verdadeiro patrimônio histórico. Vale muito a visita! 🙏',
        image: 'images/capela_pilar_1764375636242.png',
        location: 'Capela Nossa Senhora do Pilar',
        likes: 56,
        comments: 12,
        shares: 5,
        likedBy: [],
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
        id: generateId(),
        userId: generateId(),
        author: 'Ana Costa',
        avatar: 'https://ui-avatars.com/api/?name=Ana+Costa&background=ef4444&color=fff&size=200',
        text: 'Tarde perfeita no Jardim Oriental! A harmonia entre natureza e cultura japonesa é inspiradora. Um dos lugares mais zen da cidade! 🌸',
        image: 'images/jardim_oriental_1764375690165.png',
        location: 'Jardim Oriental Mitio Tanaka',
        likes: 73,
        comments: 9,
        shares: 7,
        likedBy: [],
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    }
];

// Save posts to localStorage
storage.set('posts', posts);

// DOM Elements
const postsContainer = document.getElementById('posts-container');
const createPostModal = document.getElementById('create-post-modal');
const openCreateModalBtn = document.getElementById('open-create-modal');
const closeCreateModalBtn = document.getElementById('close-create-modal');
const createPostForm = document.getElementById('create-post-form');
const postLocationSelect = document.getElementById('post-location');
const featuredPlacesContainer = document.getElementById('featured-places');
const navbarAvatar = document.getElementById('navbar-avatar');
const createPostAvatar = document.getElementById('create-post-avatar');
const themeToggle = document.getElementById('theme-toggle');
const logoutBtn = document.getElementById('logout-btn');
const searchInput = document.getElementById('search-input');

// Set user avatars
if (navbarAvatar) navbarAvatar.src = user.avatar;
if (createPostAvatar) createPostAvatar.src = user.avatar;

// Populate location select
touristPlaces.forEach(place => {
    const option = document.createElement('option');
    option.value = place.name;
    option.textContent = place.name;
    postLocationSelect.appendChild(option);
});

// Render Posts
function renderPosts(postsToRender = posts) {
    postsContainer.innerHTML = '';

    if (postsToRender.length === 0) {
        postsContainer.innerHTML = `
      <div class="card text-center p-8">
        <i class="fas fa-inbox" style="font-size: 48px; color: var(--text-tertiary); margin-bottom: 16px;"></i>
        <p style="color: var(--text-secondary);">Nenhum post encontrado.</p>
      </div>
    `;
        return;
    }

    postsToRender.forEach(post => {
        const postCard = document.createElement('div');
        postCard.className = 'post-card';
        postCard.innerHTML = `
      <div class="post-header">
        <div class="post-author">
          <img src="${post.avatar}" alt="${post.author}" class="avatar">
          <div class="post-author-info">
            <h4>${post.author}</h4>
            <p>${formatDate.relative(post.timestamp)}</p>
          </div>
        </div>
        <div class="post-menu">
          <i class="fas fa-ellipsis-h"></i>
        </div>
      </div>
      
      <div class="post-content">
        ${post.location ? `
          <div class="post-location">
            <i class="fas fa-map-marker-alt"></i>
            <span>${post.location}</span>
          </div>
        ` : ''}
        
        <p class="post-text">${escapeHtml(post.text)}</p>
        
        ${post.image ? `
          <img src="images/placeholder.svg" 
               data-src="${post.image}" 
               alt="Post image" 
               class="post-image lazy-image" 
               loading="lazy"
               onerror="this.src='images/placeholder-error.svg'">
        ` : ''}
      </div>
      
      <div class="post-stats">
        <span>${post.likes} curtidas</span>
        <span>${post.comments} comentários</span>
        <span>${post.shares} compartilhamentos</span>
      </div>
      
      <div class="post-actions">
        <button class="post-action ${post.likedBy.includes(user.id) ? 'liked' : ''}" data-action="like" data-post-id="${post.id}">
          <i class="fa${post.likedBy.includes(user.id) ? 's' : 'r'} fa-heart"></i>
          <span>Curtir</span>
        </button>
        <button class="post-action" data-action="comment" data-post-id="${post.id}">
          <i class="far fa-comment"></i>
          <span>Comentar</span>
        </button>
        <button class="post-action" data-action="share" data-post-id="${post.id}">
          <i class="far fa-share-square"></i>
          <span>Compartilhar</span>
        </button>
      </div>
    `;

        postsContainer.appendChild(postCard);
    });

    // Add event listeners to post actions
    document.querySelectorAll('.post-action').forEach(btn => {
        btn.addEventListener('click', handlePostAction);
    });
}

// Handle Post Actions
function handlePostAction(e) {
    const button = e.currentTarget;
    const action = button.dataset.action;
    const postId = button.dataset.postId;
    const post = posts.find(p => p.id === postId);

    if (!post) return;

    switch (action) {
        case 'like':
            if (post.likedBy.includes(user.id)) {
                post.likedBy = post.likedBy.filter(id => id !== user.id);
                post.likes--;
            } else {
                post.likedBy.push(user.id);
                post.likes++;
            }
            storage.set('posts', posts);
            renderPosts();
            break;

        case 'comment':
            toast.info('Funcionalidade de comentários em desenvolvimento.');
            break;

        case 'share':
            post.shares++;
            storage.set('posts', posts);
            toast.success('Post compartilhado!');
            renderPosts();
            break;
    }
}

// Render Featured Places
function renderFeaturedPlaces() {
    const featured = shuffle(touristPlaces).slice(0, 5);

    featuredPlacesContainer.innerHTML = featured.map(place => `
    <div class="place-item" onclick="window.location.href='explore.html'">
      <img src="${place.image}" alt="${place.name}" class="place-image" onerror="this.src='https://via.placeholder.com/60?text=${place.name}'">
      <div class="place-info">
        <h5>${place.name}</h5>
        <p>${place.category} • ⭐ ${place.rating}</p>
      </div>
    </div>
  `).join('');
}

// Create Post Modal
openCreateModalBtn.addEventListener('click', () => {
    createPostModal.classList.add('show');
});

closeCreateModalBtn.addEventListener('click', () => {
    createPostModal.classList.remove('show');
});

createPostModal.addEventListener('click', (e) => {
    if (e.target === createPostModal) {
        createPostModal.classList.remove('show');
    }
});

// Create Post Form
createPostForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const text = document.getElementById('post-text').value.trim();
    const location = document.getElementById('post-location').value;
    const image = document.getElementById('post-image').value.trim();

    if (!text) {
        toast.error('Por favor, escreva algo para publicar.');
        return;
    }

    const newPost = {
        id: generateId(),
        userId: user.id,
        author: user.name,
        avatar: user.avatar,
        text: text,
        image: image || null,
        location: location || null,
        likes: 0,
        comments: 0,
        shares: 0,
        likedBy: [],
        timestamp: new Date().toISOString()
    };

    posts.unshift(newPost);
    storage.set('posts', posts);

    // Update user posts count
    user.posts++;
    const userIndex = users.findIndex(u => u.id === user.id);
    users[userIndex] = user;
    storage.set('users', users);

    renderPosts();
    createPostForm.reset();
    createPostModal.classList.remove('show');

    toast.success('Post publicado com sucesso!');
    scrollToTop();
});

// Theme Toggle
themeToggle.addEventListener('click', () => {
    const newTheme = theme.toggle();
    const icon = themeToggle.querySelector('i');

    if (newTheme === 'dark') {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
});

// Set initial theme icon
const currentTheme = theme.get();
const themeIcon = themeToggle.querySelector('i');
if (currentTheme === 'dark') {
    themeIcon.classList.remove('fa-moon');
    themeIcon.classList.add('fa-sun');
}

// Logout
const handleLogout = (e) => {
    if (e) e.preventDefault();

    if (confirm('Tem certeza que deseja sair?')) {
        storage.remove('currentUser');
        window.location.href = 'auth.html';
    }
};

if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

// Dropdown Logout
const dropdownLogoutBtn = document.getElementById('logout-btn-dropdown');
if (dropdownLogoutBtn) dropdownLogoutBtn.addEventListener('click', handleLogout);

// User Dropdown
const userMenu = document.getElementById('user-menu');
const userDropdown = document.getElementById('user-dropdown');
const dropdownUserName = document.getElementById('dropdown-user-name');
const dropdownUserEmail = document.getElementById('dropdown-user-email');

if (userMenu && userDropdown) {
    // Set user info in dropdown
    if (dropdownUserName) dropdownUserName.textContent = user.name;
    if (dropdownUserEmail) dropdownUserEmail.textContent = user.email;

    userMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        userDropdown.classList.toggle('show');
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', () => {
        userDropdown.classList.remove('show');
    });

    userDropdown.addEventListener('click', (e) => {
        e.stopPropagation();
    });
}

// Search
if (searchInput) {
    searchInput.addEventListener('input', debounce((e) => {
        const query = e.target.value.trim().toLowerCase();

        if (!query) {
            renderPosts(posts);
            return;
        }

        const filtered = posts.filter(post =>
            post.text.toLowerCase().includes(query) ||
            (post.location && post.location.toLowerCase().includes(query)) ||
            post.author.toLowerCase().includes(query)
        );

        renderPosts(filtered);
    }, 300));
}

// Initialize
renderPosts();
renderFeaturedPlaces();
