const placeModal = document.getElementById('place-modal');
const closeModalBtn = document.getElementById('close-modal');

// State
let currentFilter = 'all';
let searchQuery = '';
let savedPlaces = storage.get('savedPlaces') || [];

// Render Places
function renderPlaces() {
    let filtered = touristPlaces;

    // Apply category filter
    if (currentFilter !== 'all') {
        filtered = filtered.filter(place => place.category === currentFilter);
    }

    // Apply search filter
    if (searchQuery) {
        filtered = filtered.filter(place =>
            place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            place.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            place.category.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }

    if (filtered.length === 0) {
        placesGrid.innerHTML = `
      <div class="card text-center p-8" style="grid-column: 1 / -1;">
        <i class="fas fa-search" style="font-size: 48px; color: var(--text-tertiary); margin-bottom: 16px;"></i>
        <p style="color: var(--text-secondary);">Nenhum lugar encontrado.</p>
      </div>
    `;
        return;
    }

    placesGrid.innerHTML = filtered.map(place => `
    <div class="place-card" data-place-id="${place.id}">
      <img src="${place.image}" alt="${place.name}" class="place-card-image" onerror="this.src='https://via.placeholder.com/400x200?text=${encodeURIComponent(place.name)}'">
      <div class="place-card-content">
        <div class="place-card-header">
          <div>
            <h3 class="place-card-title">${place.name}</h3>
            <span class="place-card-category">${place.category}</span>
          </div>
        </div>
        <p class="place-card-description">${truncate(place.description, 120)}</p>
        <div class="place-card-footer">
          <div class="place-rating">
            <i class="fas fa-star"></i>
            <span>${place.rating}</span>
          </div>
          <div class="place-actions">
            <button class="place-action-btn ${savedPlaces.includes(place.id) ? 'saved' : ''}" data-action="save" data-place-id="${place.id}">
              <i class="fa${savedPlaces.includes(place.id) ? 's' : 'r'} fa-heart"></i>
            </button>
            <button class="place-action-btn" data-action="share" data-place-id="${place.id}">
              <i class="fas fa-share-alt"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `).join('');

    // Add event listeners
    document.querySelectorAll('.place-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.place-action-btn')) {
                const placeId = parseInt(card.dataset.placeId);
                showPlaceDetails(placeId);
            }
        });
    });

    document.querySelectorAll('.place-action-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            handlePlaceAction(e.currentTarget);
        });
    });
}

// Handle Place Actions
function handlePlaceAction(btn) {
    const action = btn.dataset.action;
    const placeId = parseInt(btn.dataset.placeId);
    const place = touristPlaces.find(p => p.id === placeId);

    if (!place) return;

    switch (action) {
        case 'save':
            if (savedPlaces.includes(placeId)) {
                savedPlaces = savedPlaces.filter(id => id !== placeId);
                toast.info(`${place.name} removido dos salvos.`);
            } else {
                savedPlaces.push(placeId);
                toast.success(`${place.name} salvo com sucesso!`);
            }
            storage.set('savedPlaces', savedPlaces);
            renderPlaces();
            break;

        case 'share':
            toast.success(`Link de ${place.name} copiado!`);
            break;
    }
}

// Show Place Details
function showPlaceDetails(placeId) {
    const place = touristPlaces.find(p => p.id === placeId);
    if (!place) return;

    document.getElementById('modal-image').src = place.image;
    document.getElementById('modal-title').textContent = place.name;
    document.getElementById('modal-category').textContent = place.category;
    document.getElementById('modal-description').textContent = place.description;
    document.getElementById('modal-rating').textContent = `⭐ ${place.rating}`;

    placeModal.classList.add('show');
}

// Filter Buttons
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.category;
        renderPlaces();
    });
});

// Search
searchInput.addEventListener('input', debounce((e) => {
    searchQuery = e.target.value.trim();
    renderPlaces();
}, 300));

// Close Modal
closeModalBtn.addEventListener('click', () => {
    placeModal.classList.remove('show');
});

placeModal.addEventListener('click', (e) => {
    if (e.target === placeModal) {
        placeModal.classList.remove('show');
    }
});

// Initialize
renderPlaces();
