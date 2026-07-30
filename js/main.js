// ===== ALL IN ONE AI by Lord_Jack =====
// Main JavaScript - Interactive functionality

// ===== Mobile Navigation Toggle =====
function initNav() {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            hamburger.classList.toggle('active');
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                hamburger.classList.remove('active');
            });
        });

        document.addEventListener('click', function(e) {
            if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
                navLinks.classList.remove('active');
                hamburger.classList.remove('active');
            }
        });
    }
}

// ===== Set Active Nav Link =====
function setActiveNav() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
        const linkPage = link.getAttribute('href').split('/').pop();
        if (linkPage === currentPage) {
            link.classList.add('active');
        }
    });
}

// ===== Theme Toggle System =====
function initThemeToggle() {
    let savedTheme = localStorage.getItem('ai_hub_theme');
    if (!savedTheme) {
        savedTheme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', savedTheme);

    const toggleBtns = document.querySelectorAll('.theme-toggle-btn');
    toggleBtns.forEach(btn => {
        btn.innerHTML = savedTheme === 'dark' ? '☀️' : '🌙';
        btn.setAttribute('aria-label', `Switch to ${savedTheme === 'dark' ? 'light' : 'dark'} mode`);
        btn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('ai_hub_theme', newTheme);
            toggleBtns.forEach(b => {
                b.innerHTML = newTheme === 'dark' ? '☀️' : '🌙';
                b.setAttribute('aria-label', `Switch to ${newTheme === 'dark' ? 'light' : 'dark'} mode`);
            });
            const toast = document.getElementById('toast') || createToast();
            toast.textContent = `Switched to ${newTheme === 'dark' ? 'Dark' : 'Light'} Mode`;
            toast.className = 'toast show success';
            setTimeout(() => toast.classList.remove('show'), 2000);
        });
    });
}

// ===== Favorites / Bookmarks System =====
function getFavorites() {
    try {
        return JSON.parse(localStorage.getItem('ai_hub_favs')) || [];
    } catch {
        return [];
    }
}

function isFavorite(toolId) {
    const favs = getFavorites();
    return favs.includes(toolId);
}

async function toggleFavorite(toolId, btnEl) {
    let favs = getFavorites();
    const index = favs.indexOf(toolId);
    let isAdded = false;

    if (index > -1) {
        favs.splice(index, 1);
    } else {
        favs.push(toolId);
        isAdded = true;
    }

    localStorage.setItem('ai_hub_favs', JSON.stringify(favs));
    
    // Sync to backend if logged in
    const session = getCurrentUser();
    if (session && session.token) {
        try {
            await fetch('/api/favorites/toggle', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + session.token
                },
                body: JSON.stringify({ toolId, action: isAdded ? 'add' : 'remove' })
            });
        } catch (e) {
            console.error('Failed to sync favorite to backend', e);
        }
    }

    if (btnEl) {
        btnEl.classList.toggle('active', isAdded);
        btnEl.style.transform = 'scale(1.3)';
        setTimeout(() => btnEl.style.transform = '', 200);
    }

    const tool = typeof aiTools !== 'undefined' ? aiTools.find(t => t.id === toolId) : null;
    const toolName = tool ? tool.name : 'Tool';
    const toast = document.getElementById('toast') || createToast();
    toast.textContent = isAdded ? `❤️ Added ${toolName} to Favorites` : `💔 Removed ${toolName} from Favorites`;
    toast.className = 'toast show success';
    setTimeout(() => toast.classList.remove('show'), 2500);

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('fav') === 'true' && typeof renderToolsByCategory === 'function') {
        renderToolsByCategory();
    }
}

// ===== Quick View Modal =====
function openQuickView(toolId) {
    if (typeof aiTools === 'undefined') return;
    const tool = aiTools.find(t => t.id === toolId);
    if (!tool) return;

    let backdrop = document.getElementById('quickViewModal');
    if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.id = 'quickViewModal';
        backdrop.className = 'modal-backdrop';
        backdrop.innerHTML = `
            <div class="modal-content">
                <button class="modal-close" onclick="closeQuickView()" aria-label="Close modal">✕</button>
                <div id="modalBody"></div>
            </div>
        `;
        document.body.appendChild(backdrop);

        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) closeQuickView();
        });
    }

    const modalBody = backdrop.querySelector('#modalBody');
    const isFav = isFavorite(tool.id);
    const basePath = window.location.pathname.includes('/categories/') || window.location.pathname.includes('/tool/') ? '../' : '';

    modalBody.innerHTML = `
        <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px;">
            <div style="font-size:2.8rem;background:rgba(124,58,237,0.1);padding:14px;border-radius:16px;">${tool.icon}</div>
            <div>
                <h2 style="font-size:1.6rem;margin-bottom:4px;color:var(--text-main);">${tool.name}</h2>
                <span class="tool-category">${tool.category}</span>
            </div>
            <button class="btn-fav ${isFav ? 'active' : ''}" onclick="toggleFavorite('${tool.id}', this)" style="margin-left:auto;font-size:1.4rem;" title="Favorite tool" aria-label="Favorite tool">❤️</button>
        </div>
        <p style="font-size:1.05rem;line-height:1.6;margin-bottom:20px;color:var(--text-muted);">${tool.description}</p>
        
        <h4 style="margin-bottom:10px;font-size:1rem;text-transform:uppercase;letter-spacing:0.5px;color:var(--primary);">Key Features</h4>
        <ul style="list-style:none;padding:0;margin-bottom:24px;display:grid;grid-template-columns:1fr;gap:8px;">
            ${tool.features.map(f => `<li style="display:flex;align-items:center;gap:8px;color:var(--text-main);">✨ <span>${f}</span></li>`).join('')}
        </ul>

        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:24px;">
            <span class="tool-tag ${tool.pricing}">${tool.pricing === 'free' ? '✅ Free' : tool.pricing === 'freemium' ? '⭐ Freemium' : '💰 Paid'}</span>
            <span class="tool-tag" style="background:#e0e7ff;color:#4338ca;">${tool.platform === 'all' ? '🌐 All Platforms' : tool.platform === 'web' ? '🌐 Web' : tool.platform === 'mobile' ? '📱 Mobile' : '💻 Desktop'}</span>
            <span style="display:inline-flex;align-items:center;gap:4px;font-weight:700;color:#f59e0b;">★ ${tool.rating} / 5.0</span>
        </div>

        <div style="display:flex;gap:12px;flex-wrap:wrap;">
            <a href="${tool.url}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="flex:1;justify-content:center;">🚀 Visit Site →</a>
            <a href="${basePath}tool/index.html?id=${tool.id}" class="btn btn-outline" style="flex:1;justify-content:center;">📄 Full Details</a>
        </div>
    `;

    backdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeQuickView() {
    const backdrop = document.getElementById('quickViewModal');
    if (backdrop) {
        backdrop.classList.remove('active');
        document.body.style.overflow = '';
    }
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeQuickView();
});


// ===== Render Categories on Homepage =====
function renderCategories() {
    const container = document.getElementById('categoriesGrid');
    if (!container) return;

    // Show only top categories on homepage
    const topCategories = categories.slice(0, 12);

    container.innerHTML = topCategories.map(cat => `
        <a href="categories/index.html?cat=${encodeURIComponent(cat.name)}" class="category-card">
            <span class="cat-icon">${cat.icon}</span>
            <h3>${cat.name}</h3>
            <p>${cat.desc}</p>
            <span class="cat-count">${cat.count} Tools</span>
        </a>
    `).join('');
}

// ===== Render Featured/Popular Tools =====
function renderFeaturedTools() {
    const container = document.getElementById('featuredTools');
    if (!container) return;

    const popularTools = aiTools.filter(t => t.popular).slice(0, 6);

    container.innerHTML = popularTools.map(tool => {
        const isFav = isFavorite(tool.id);
        return `
        <div class="tool-card" onclick="window.location.href='tool/index.html?id=${tool.id}'">
            <div class="tool-header">
                <div class="tool-icon">${tool.icon}</div>
                <div>
                    <div class="tool-name">${tool.name}</div>
                    <div class="tool-category">${tool.category}</div>
                </div>
                <button class="btn-fav ${isFav ? 'active' : ''}" onclick="event.stopPropagation(); toggleFavorite('${tool.id}', this)" title="Favorite tool" aria-label="Favorite tool">❤️</button>
            </div>
            <p class="tool-desc">${tool.description}</p>
            <div class="tool-tags">
                <span class="tool-tag ${tool.pricing}">${tool.pricing === 'free' ? '✅ Free' : tool.pricing === 'freemium' ? '⭐ Freemium' : '💰 Paid'}</span>
                ${tool.popular ? '<span class="tool-tag popular">🔥 Popular</span>' : ''}
                <span class="tool-tag" style="background:#e0e7ff;color:#4338ca;">${tool.platform === 'all' ? '🌐 All Platforms' : tool.platform === 'web' ? '🌐 Web' : tool.platform === 'mobile' ? '📱 Mobile' : '💻 Desktop'}</span>
            </div>
            <div class="tool-footer">
                <div class="rating">
                    <span class="star">★</span>
                    ${tool.rating}
                </div>
                <div style="display:flex;gap:6px;">
                    <button onclick="event.stopPropagation(); openQuickView('${tool.id}')" class="btn-quickview">👁️ Quick View</button>
                    <a href="tool/index.html?id=${tool.id}" class="btn btn-primary btn-sm">Details →</a>
                </div>
            </div>
        </div>
    `}).join('');
}

// ===== Render All Categories Page =====
function renderAllCategories() {
    const container = document.getElementById('allCategories');
    if (!container) return;

    const urlParams = new URLSearchParams(window.location.search);
    const selectedCat = urlParams.get('cat');

    container.innerHTML = categories.map(cat => `
        <a href="?cat=${encodeURIComponent(cat.name)}" class="category-card ${selectedCat === cat.name ? 'active' : ''}">
            <span class="cat-icon">${cat.icon}</span>
            <h3>${cat.name}</h3>
            <p>${cat.desc}</p>
            <span class="cat-count">${cat.count} Tools</span>
        </a>
    `).join('');
}

// ===== Render Single Tool Detail =====
function renderToolDetail() {
    const container = document.getElementById('toolDetail');
    if (!container) return;

    const urlParams = new URLSearchParams(window.location.search);
    const toolId = urlParams.get('id');

    if (!toolId) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🔍</div>
                <h3>No tool selected</h3>
                <p>Please select a tool from the <a href="../categories/index.html">categories page</a>.</p>
            </div>
        `;
        return;
    }

    const tool = aiTools.find(t => t.id === toolId);

    if (!tool) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">😕</div>
                <h3>Tool not found</h3>
                <p>The tool you're looking for doesn't exist or may have been removed.</p>
                <br>
                <a href="../categories/index.html" class="btn btn-primary">Browse All Tools</a>
            </div>
        `;
        return;
    }

    document.title = `${tool.name} - All in One AI by Lord_Jack`;

    container.innerHTML = `
        <div class="tool-detail-card">
            <div class="tool-detail-header">
                <div class="detail-icon">${tool.icon}</div>
                <div class="detail-info">
                    <h1>${tool.name}</h1>
                    <div class="detail-category">${tool.category}</div>
                </div>
            </div>
            <div class="tool-detail-body">
                <h3>About</h3>
                <p>${tool.description}</p>

                <h3>Key Features</h3>
                <ul class="features-list">
                    ${tool.features.map(f => `<li>${f}</li>`).join('')}
                </ul>

                <h3>Pricing</h3>
                <div class="pricing-info">
                    <span class="pricing-badge ${tool.pricing}">
                        ${tool.pricing === 'free' ? '✅ Completely Free' : tool.pricing === 'freemium' ? '⭐ Freemium (Free + Premium)' : '💰 Paid'}
                    </span>
                    <span class="pricing-badge" style="background:#e0e7ff;color:#4338ca;">
                        ${tool.platform === 'all' ? '🌐 Available on All Platforms' : tool.platform === 'web' ? '🌐 Web App' : tool.platform === 'mobile' ? '📱 Mobile App' : '💻 Desktop Application'}
                    </span>
                    ${tool.popular ? '<span class="pricing-badge" style="background:#fef3c7;color:#92400e;">🔥 Popular Choice</span>' : ''}
                </div>

                <h3>Rating</h3>
                <div style="display:flex;align-items:center;gap:8px;font-size:1.2rem;">
                    <span style="color:#f59e0b;">★</span>
                    <strong>${tool.rating}</strong>
                    <span style="color:var(--gray-400);">/ 5.0</span>
                </div>

                <div class="tool-detail-actions">
                    <a href="${tool.url}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
                        🚀 Visit ${tool.name} →
                    </a>
                    <button onclick="copyToolLink('${tool.id}')" class="btn btn-outline">
                        🔗 Copy Link
                    </button>
                    <button onclick="window.location.href='../categories/index.html?cat=${encodeURIComponent(tool.category)}'" class="btn btn-outline">
                        ← More ${tool.category} Tools
                    </button>
                </div>
            </div>
        </div>
    `;
}

// ===== Populate Category Select Filters =====
function populateCategoryFilter() {
    document.querySelectorAll('#filterCategory').forEach(select => {
        select.innerHTML = '<option value="all">📂 All Categories</option>' +
            categories.map(c => `<option value="${c.name}">${c.icon} ${c.name}</option>`).join('');
    });
}

// ===== Initialize Filters on Categories Page =====
function initFilters() {
    const categorySelect = document.getElementById('filterCategory');
    const pricingSelect = document.getElementById('filterPricing');
    const platformSelect = document.getElementById('filterPlatform');
    const sortSelect = document.getElementById('filterSort');
    const favBtn = document.getElementById('favFilterBtn');

    if (!categorySelect) return;

    // Populate filters from URL
    const urlParams = new URLSearchParams(window.location.search);
    const cat = urlParams.get('cat');
    const pricing = urlParams.get('pricing');
    const platform = urlParams.get('platform');
    const sort = urlParams.get('sort');
    const fav = urlParams.get('fav');

    if (cat && categorySelect) categorySelect.value = cat;
    if (pricing && pricingSelect) pricingSelect.value = pricing;
    if (platform && platformSelect) platformSelect.value = platform;
    if (sort && sortSelect) sortSelect.value = sort;
    if (fav === 'true' && favBtn) favBtn.classList.add('active');

    function applyFilters() {
        const params = new URLSearchParams();
        if (categorySelect.value !== 'all') params.set('cat', categorySelect.value);
        if (pricingSelect && pricingSelect.value !== 'all') params.set('pricing', pricingSelect.value);
        if (platformSelect && platformSelect.value !== 'all') params.set('platform', platformSelect.value);
        if (sortSelect && sortSelect.value !== 'popular') params.set('sort', sortSelect.value);
        if (favBtn && favBtn.classList.contains('active')) params.set('fav', 'true');
        
        const queryString = params.toString();
        window.location.href = queryString ? `?${queryString}` : window.location.pathname;
    }

    categorySelect.addEventListener('change', applyFilters);
    if (pricingSelect) pricingSelect.addEventListener('change', applyFilters);
    if (platformSelect) platformSelect.addEventListener('change', applyFilters);
    if (sortSelect) sortSelect.addEventListener('change', applyFilters);
    if (favBtn) {
        favBtn.addEventListener('click', () => {
            favBtn.classList.toggle('active');
            applyFilters();
        });
    }
}

// ===== Copy Tool Link =====
function copyToolLink(toolId) {
    const url = `${window.location.origin}${window.location.pathname.includes('/tool/') ? '../' : ''}tool/index.html?id=${toolId}`;
    navigator.clipboard.writeText(url).then(() => {
        const toast = document.getElementById('toast') || createToast();
        toast.textContent = '✅ Link copied to clipboard!';
        toast.className = 'toast show success';
        setTimeout(() => toast.classList.remove('show'), 2500);
    });
}

// ===== Create Toast =====
function createToast() {
    const toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
    return toast;
}

// ===== Show Toast (fallback if enhancements.js not loaded yet) =====
function showToast(message, type = 'success') {
    if (typeof window.showToast === 'function' && window.showToast !== showToast) {
        window.showToast(message, type);
        return;
    }
    const toast = document.getElementById('toast') || createToast();
    toast.textContent = message;
    toast.className = 'toast show ' + type;
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ===== Contact Form Handler (Server-side) =====
function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        const submitBtn = this.querySelector('.btn-primary');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = '⏳ Sending...';
        submitBtn.disabled = true;

        const formData = {
            name: document.getElementById('name')?.value || '',
            email: document.getElementById('email')?.value || '',
            subject: document.getElementById('subject')?.value || '',
            message: document.getElementById('message')?.value || '',
            website: document.getElementById('website')?.value || '' // Honeypot
        };

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();
            const toast = document.getElementById('toast') || createToast();

            if (response.ok && data.success) {
                toast.textContent = '✅ ' + data.message;
                toast.className = 'toast show success';
                this.reset();
            } else {
                toast.textContent = '❌ ' + (data.error || 'Something went wrong. Please try again.');
                toast.className = 'toast show error';
            }
            setTimeout(() => toast.classList.remove('show'), 5000);
        } catch (err) {
            const toast = document.getElementById('toast') || createToast();
            toast.textContent = '❌ Could not reach server. Please try again later.';
            toast.className = 'toast show error';
            setTimeout(() => toast.classList.remove('show'), 5000);
        }

        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    });
}

// ===== Animate Stats Counter =====
function animateStats() {
    const stats = document.querySelectorAll('.stat-number');
    if (!stats.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = parseInt(entry.target.getAttribute('data-target'));
                let current = 0;
                const increment = target / 50;
                const timer = setInterval(() => {
                    current += increment;
                    if (current >= target) {
                        entry.target.textContent = target + '+';
                        clearInterval(timer);
                    } else {
                        entry.target.textContent = Math.floor(current);
                    }
                }, 30);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    stats.forEach(stat => observer.observe(stat));
}

// ===== Random Tool Button =====
function initRandomTool() {
    const btn = document.getElementById('randomToolBtn');
    if (!btn) return;

    btn.addEventListener('click', function() {
        const randomIndex = Math.floor(Math.random() * aiTools.length);
        const tool = aiTools[randomIndex];
        window.location.href = `tool/index.html?id=${tool.id}`;
    });
}

// ===== Back to Top Button =====
function initBackToTop() {
    const btn = document.createElement('button');
    btn.id = 'backToTop';
    btn.innerHTML = '⬆';
    btn.setAttribute('aria-label', 'Back to top');
    document.body.appendChild(btn);

    let thresholdMet = false;
    window.addEventListener('scroll', function() {
        if (window.scrollY > 400) {
            if (!thresholdMet) {
                btn.classList.add('visible');
                thresholdMet = true;
            }
        } else {
            if (thresholdMet) {
                btn.classList.remove('visible');
                thresholdMet = false;
            }
        }
    });

    btn.addEventListener('click', function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===== Dynamic Footer Year =====
function initFooterYear() {
    const yearSpan = document.getElementById('footerYear');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
}

// ===== Search with Debouncing (300ms) =====
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const searchResults = document.getElementById('searchResults');
    const categorySelect = document.getElementById('filterCategory');
    const pricingSelect = document.getElementById('filterPricing');
    const platformSelect = document.getElementById('filterPlatform');

    populateCategoryFilter();

    if (!searchInput) return;

    let debounceTimer;

    function performSearch() {
        const query = searchInput.value.trim().toLowerCase();
        const category = categorySelect ? categorySelect.value : 'all';
        const pricing = pricingSelect ? pricingSelect.value : 'all';
        const platform = platformSelect ? platformSelect.value : 'all';

        if (!query && category === 'all' && pricing === 'all' && platform === 'all') {
            searchResults.classList.remove('active');
            return;
        }

        let results = [...aiTools];

        if (query) {
            results = results.filter(t => 
                t.name.toLowerCase().includes(query) ||
                t.description.toLowerCase().includes(query) ||
                t.category.toLowerCase().includes(query) ||
                t.features.some(f => f.toLowerCase().includes(query))
            );
        }

        if (category !== 'all') {
            results = results.filter(t => t.category === category);
        }

        if (pricing !== 'all') {
            results = results.filter(t => t.pricing === pricing);
        }

        if (platform !== 'all') {
            results = results.filter(t => t.platform === platform || t.platform === 'all');
        }

        if (results.length === 0) {
            searchResults.innerHTML = `
                <div class="empty-state" style="padding:30px;">
                    <div class="empty-icon" style="font-size:2.5rem;">🔍</div>
                    <h3>No tools found</h3>
                    <p>Try different search terms or filters</p>
                </div>
            `;
        } else {
            searchResults.innerHTML = results.slice(0, 10).map(tool => `
                <a href="tool/index.html?id=${tool.id}" class="search-result-item">
                    <div class="result-icon">${tool.icon}</div>
                    <div class="result-info">
                        <h4>${tool.name}</h4>
                        <p>${tool.description.substring(0, 80)}${tool.description.length > 80 ? '...' : ''}</p>
                    </div>
                    <span class="result-category">${tool.category}</span>
                </a>
            `).join('') + (results.length > 10 ? `<div style="text-align:center;padding:12px;color:var(--gray-500);font-size:0.9rem;">+${results.length - 10} more results. <a href="categories/index.html?search=${encodeURIComponent(query)}">View all</a></div>` : '');
        }

        searchResults.classList.add('active');
    }

    // Debounced input handler
    searchInput.addEventListener('input', function() {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(performSearch, 300);
    });

    // Also perform immediately on filter change
    function filterChangeHandler() {
        clearTimeout(debounceTimer);
        performSearch();
    }

    if (searchBtn) {
        searchBtn.addEventListener('click', function(e) {
            e.preventDefault();
            const query = searchInput.value.trim();
            if (query) {
                window.location.href = `categories/index.html?search=${encodeURIComponent(query)}`;
            }
        });
    }
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const query = searchInput.value.trim();
            if (query) {
                window.location.href = `categories/index.html?search=${encodeURIComponent(query)}`;
            }
        }
    });

    if (categorySelect) categorySelect.addEventListener('change', filterChangeHandler);
    if (pricingSelect) pricingSelect.addEventListener('change', filterChangeHandler);
    if (platformSelect) platformSelect.addEventListener('change', filterChangeHandler);

    document.addEventListener('click', function(e) {
        if (searchResults && !e.target.closest('.search-container')) {
            searchResults.classList.remove('active');
        }
    });
};

// ===== Pagination for Categories Page =====
const ITEMS_PER_PAGE = 20;

function renderToolsByCategory() {
    const container = document.getElementById('toolsContainer');
    const headerTitle = document.getElementById('categoryTitle');
    const totalCount = document.getElementById('totalToolsCount');
    if (!container) return;

    const urlParams = new URLSearchParams(window.location.search);
    const selectedCat = urlParams.get('cat');
    const selectedPricing = urlParams.get('pricing') || 'all';
    const selectedPlatform = urlParams.get('platform') || 'all';
    const selectedSort = urlParams.get('sort') || 'popular';
    const favOnly = urlParams.get('fav') === 'true';
    const searchQuery = urlParams.get('search') || '';
    const currentPage = parseInt(urlParams.get('page')) || 1;

    // Update category title
    if (headerTitle) {
        if (favOnly) {
            headerTitle.innerHTML = `❤️ Favorite Tools`;
        } else if (selectedCat) {
            const cat = categories.find(c => c.name === selectedCat);
            headerTitle.innerHTML = `${cat ? cat.icon + ' ' : ''}${selectedCat} Tools`;
        } else if (searchQuery) {
            headerTitle.textContent = `Search Results for "${searchQuery}"`;
        } else {
            headerTitle.textContent = 'All AI Tools';
        }
    }

    // Filter tools
    let filtered = [...aiTools];

    if (favOnly) {
        const favs = getFavorites();
        filtered = filtered.filter(t => favs.includes(t.id));
    }

    if (selectedCat) {
        filtered = filtered.filter(t => t.category === selectedCat);
    }

    if (selectedPricing !== 'all') {
        filtered = filtered.filter(t => t.pricing === selectedPricing);
    }

    if (selectedPlatform !== 'all') {
        filtered = filtered.filter(t => t.platform === selectedPlatform || t.platform === 'all');
    }

    if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(t => 
            t.name.toLowerCase().includes(query) ||
            t.description.toLowerCase().includes(query) ||
            t.category.toLowerCase().includes(query) ||
            t.features.some(f => f.toLowerCase().includes(query))
        );
    }

    // Sort tools
    if (selectedSort === 'rating-desc') {
        filtered.sort((a, b) => b.rating - a.rating);
    } else if (selectedSort === 'rating-asc') {
        filtered.sort((a, b) => a.rating - b.rating);
    } else if (selectedSort === 'name-asc') {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (selectedSort === 'name-desc') {
        filtered.sort((a, b) => b.name.localeCompare(a.name));
    } else { // 'popular'
        filtered.sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0) || b.rating - a.rating);
    }

    // Calculate pagination
    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
    const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, totalItems);
    const pageItems = filtered.slice(startIndex, endIndex);

    // Update total count
    if (totalCount) {
        totalCount.textContent = `Showing ${startIndex + 1}-${endIndex} of ${totalItems} tool${totalItems !== 1 ? 's' : ''}`;
    }

    // Build pagination URL helper
    function buildPageUrl(pageNum) {
        const params = new URLSearchParams(window.location.search);
        if (pageNum > 1) {
            params.set('page', pageNum);
        } else {
            params.delete('page');
        }
        const qs = params.toString();
        return qs ? `?${qs}` : window.location.pathname;
    }

    // Render
    if (pageItems.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">${favOnly ? '💔' : '🔍'}</div>
                <h3>${favOnly ? 'No favorite tools saved yet' : 'No tools found'}</h3>
                <p>${favOnly ? 'Click the ❤️ icon on any tool card to save it here for quick access!' : 'Try adjusting your filters or search query'}</p>
                <br>
                <a href="?" class="btn btn-outline">Browse All Tools</a>
            </div>
        `;
        return;
    }

    const toolsHtml = pageItems.map(tool => {
        const isFav = isFavorite(tool.id);
        return `
        <div class="tool-card" onclick="window.location.href='../tool/index.html?id=${tool.id}'">
            <div class="tool-header">
                <div class="tool-icon">${tool.icon}</div>
                <div>
                    <div class="tool-name">${tool.name}</div>
                    <div class="tool-category">${tool.category}</div>
                </div>
                <button class="btn-fav ${isFav ? 'active' : ''}" onclick="event.stopPropagation(); toggleFavorite('${tool.id}', this)" title="Favorite tool" aria-label="Favorite tool">❤️</button>
            </div>
            <p class="tool-desc">${tool.description}</p>
            <div class="tool-tags">
                <span class="tool-tag ${tool.pricing}">${tool.pricing === 'free' ? '✅ Free' : tool.pricing === 'freemium' ? '⭐ Freemium' : '💰 Paid'}</span>
                ${tool.popular ? '<span class="tool-tag popular">🔥 Popular</span>' : ''}
                <span class="tool-tag" style="background:#e0e7ff;color:#4338ca;">${tool.platform === 'all' ? '🌐 All Platforms' : tool.platform === 'web' ? '🌐 Web' : tool.platform === 'mobile' ? '📱 Mobile' : '💻 Desktop'}</span>
            </div>
            <div class="tool-footer">
                <div class="rating">
                    <span class="star">★</span>
                    ${tool.rating}
                </div>
                <div style="display:flex;gap:6px;">
                    <button onclick="event.stopPropagation(); openQuickView('${tool.id}')" class="btn-quickview">👁️ Quick View</button>
                    <a href="../tool/index.html?id=${tool.id}" class="btn btn-primary btn-sm">Details →</a>
                </div>
            </div>
        </div>
    `}).join('');

    // Pagination controls
    let paginationHtml = '';
    if (totalPages > 1) {
        paginationHtml = `
        <div class="pagination">
            <div class="pagination-info">Page ${safePage} of ${totalPages}</div>
            <div class="pagination-controls">
                ${safePage > 1 ? `<a href="${buildPageUrl(safePage - 1)}" class="btn btn-outline btn-sm">← Previous</a>` : ''}
                ${Array.from({length: Math.min(totalPages, 7)}, (_, i) => {
                    let pageNum;
                    if (totalPages <= 7) {
                        pageNum = i + 1;
                    } else if (safePage <= 4) {
                        pageNum = i + 1;
                    } else if (safePage >= totalPages - 3) {
                        pageNum = totalPages - 6 + i;
                    } else {
                        pageNum = safePage - 3 + i;
                    }
                    const isActive = pageNum === safePage;
                    return `<a href="${buildPageUrl(pageNum)}" class="pagination-page ${isActive ? 'active' : ''}">${pageNum}</a>`;
                }).join('')}
                ${safePage < totalPages ? `<a href="${buildPageUrl(safePage + 1)}" class="btn btn-outline btn-sm">Next →</a>` : ''}
            </div>
        </div>`;
    }

    container.innerHTML = toolsHtml + paginationHtml;
}

// ===== Initialize Everything =====
document.addEventListener('DOMContentLoaded', function() {
    initThemeToggle();
    initNav();
    setActiveNav();
    initAuthSystem();
    renderCategories();
    renderFeaturedTools();
    renderAllCategories();
    renderToolsByCategory();
    renderToolDetail();
    initSearch();
    initFilters();
    initContactForm();
    animateStats();
    initRandomTool();
    initBackToTop();
    initFooterYear();
});

// ===== Tool Categories page on its own =====
// This function is called from categories/index.html
function initCategoriesPage() {
    renderAllCategories();
    renderToolsByCategory();
    initFilters();
}

// ===== Utility Helpers =====
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ==========================================================================
// ===== USER AUTHENTICATION & SESSION MANAGEMENT ENGINE =====
// ==========================================================================
const AUTH_STORAGE_KEY = 'ai_hub_user_session';

function getCurrentUser() {
    try {
        const stored = localStorage.getItem(AUTH_STORAGE_KEY);
        return stored ? JSON.parse(stored) : null;
    } catch {
        return null;
    }
}

function setCurrentUser(sessionData) {
    if (sessionData) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionData));
        syncFavoritesToBackend(sessionData.token);
    } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        // Clear local favorites on logout or optionally keep them. Let's clear to avoid leaks.
        localStorage.removeItem('ai_hub_favs');
    }
    syncHeaderAuthState();
}

async function syncFavoritesToBackend(token) {
    const localFavs = getFavorites();
    try {
        const response = await fetch('/api/favorites/sync', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({ localFavorites: localFavs })
        });
        const data = await response.json();
        if (data.success && data.favorites) {
            localStorage.setItem('ai_hub_favs', JSON.stringify(data.favorites));
            if (typeof renderToolsByCategory === 'function') {
                const urlParams = new URLSearchParams(window.location.search);
                if (urlParams.get('fav') === 'true') renderToolsByCategory();
            }
        }
    } catch (e) {
        console.error('Failed to sync favorites on login', e);
    }
}

function logoutUser() {
    const user = getCurrentUser();
    const userName = user && user.user ? user.user.name : 'User';
    setCurrentUser(null);
    showToast(`Goodbye, ${userName}! You have been signed out.`);
}

// ===== Auth Modal Injection & Control =====
function ensureAuthModalDOM() {
    if (document.getElementById('auth-modal-overlay')) return;

    const modalHTML = `
    <div id="auth-modal-overlay" class="auth-modal-overlay" aria-hidden="true" onclick="handleModalOverlayClick(event)">
        <div class="auth-modal-card" onclick="event.stopPropagation()">
            <button type="button" class="auth-modal-close" onclick="closeAuthModal()" aria-label="Close modal">✕</button>
            <div class="auth-modal-header">
                <div class="auth-modal-logo">🤖</div>
                <h3 class="auth-modal-title" id="auth-modal-title">Welcome to All in One AI</h3>
                <p class="auth-modal-subtitle" id="auth-modal-subtitle">Sign in to unlock personalized AI features</p>
            </div>
            <div class="auth-tabs">
                <button type="button" class="auth-tab-btn active" id="tab-login-btn" onclick="switchAuthTab('login')">Sign In</button>
                <button type="button" class="auth-tab-btn" id="tab-register-btn" onclick="switchAuthTab('register')">Create Account</button>
            </div>
            <div class="auth-error-alert" id="auth-error-alert">
                <span>⚠️</span> <span id="auth-error-text"></span>
            </div>
            <!-- Login Form -->
            <form id="login-form" class="auth-form-container" onsubmit="handleLoginSubmit(event)">
                <div class="auth-form-group">
                    <label for="auth-login-email">Email Address</label>
                    <input type="email" id="auth-login-email" class="auth-input" placeholder="name@example.com" required autocomplete="email">
                </div>
                <div class="auth-form-group">
                    <label for="auth-login-password">Password</label>
                    <input type="password" id="auth-login-password" class="auth-input" placeholder="••••••••" required minlength="6" autocomplete="current-password">
                </div>
                <button type="submit" class="btn-auth-submit" id="login-submit-btn">Sign In</button>
            </form>
            <!-- Register Form -->
            <form id="register-form" class="auth-form-container" style="display:none;" onsubmit="handleRegisterSubmit(event)">
                <div class="auth-form-group">
                    <label for="auth-register-name">Full Name</label>
                    <input type="text" id="auth-register-name" class="auth-input" placeholder="John Doe" required minlength="2" autocomplete="name">
                </div>
                <div class="auth-form-group">
                    <label for="auth-register-email">Email Address</label>
                    <input type="email" id="auth-register-email" class="auth-input" placeholder="name@example.com" required autocomplete="email">
                </div>
                <div class="auth-form-group">
                    <label for="auth-register-password">Password</label>
                    <input type="password" id="auth-register-password" class="auth-input" placeholder="At least 6 characters" required minlength="6" autocomplete="new-password">
                </div>
                <button type="submit" class="btn-auth-submit" id="register-submit-btn">Create Account</button>
            </form>
            <!-- Social Auth -->
            <div class="auth-divider"><span>Or continue with</span></div>
            <div class="social-auth-buttons">
                <button type="button" class="btn-social btn-google" onclick="handleSocialLogin('Google')">
                    <svg viewBox="0 0 24 24"><path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z"/><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"/><path fill="#FBBC05" d="M5.6 14.8c-.3-.8-.4-1.7-.4-2.8s.1-2 .4-2.8L1.9 6.3C.7 8.7 0 10.3 0 12s.7 3.3 1.9 5.7l3.7-2.9z"/><path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16c1.8 3.7 5.6 7 10.1 7z"/></svg>
                    Google
                </button>
                <button type="button" class="btn-social btn-github" onclick="handleSocialLogin('GitHub')">
                    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
                    GitHub
                </button>
            </div>
        </div>
    </div>`;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function openAuthModal(tab = 'login') {
    ensureAuthModalDOM();
    clearAuthErrors();
    switchAuthTab(tab);
    const overlay = document.getElementById('auth-modal-overlay');
    if (overlay) {
        overlay.classList.add('active');
        overlay.setAttribute('aria-hidden', 'false');
    }
}

function closeAuthModal() {
    const overlay = document.getElementById('auth-modal-overlay');
    if (overlay) {
        overlay.classList.remove('active');
        overlay.setAttribute('aria-hidden', 'true');
    }
    clearAuthErrors();
}

function handleModalOverlayClick(e) {
    if (e.target.id === 'auth-modal-overlay') {
        closeAuthModal();
    }
}

function switchAuthTab(tab) {
    clearAuthErrors();
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const loginBtn = document.getElementById('tab-login-btn');
    const registerBtn = document.getElementById('tab-register-btn');
    const modalSubtitle = document.getElementById('auth-modal-subtitle');

    if (tab === 'login') {
        if (loginForm) loginForm.style.display = 'flex';
        if (registerForm) registerForm.style.display = 'none';
        if (loginBtn) loginBtn.classList.add('active');
        if (registerBtn) registerBtn.classList.remove('active');
        if (modalSubtitle) modalSubtitle.textContent = 'Sign in to unlock personalized AI features';
    } else {
        if (loginForm) loginForm.style.display = 'none';
        if (registerForm) registerForm.style.display = 'flex';
        if (loginBtn) loginBtn.classList.remove('active');
        if (registerBtn) registerBtn.classList.add('active');
        if (modalSubtitle) modalSubtitle.textContent = 'Create your account to start discovering AI tools';
    }
}

function showAuthError(message) {
    const alertBox = document.getElementById('auth-error-alert');
    const alertText = document.getElementById('auth-error-text');
    if (alertBox && alertText) {
        alertText.textContent = message;
        alertBox.classList.add('active');
    }
}

function clearAuthErrors() {
    const alertBox = document.getElementById('auth-error-alert');
    if (alertBox) {
        alertBox.classList.remove('active');
    }
}

// ===== API Handlers =====
async function handleLoginSubmit(event) {
    event.preventDefault();
    clearAuthErrors();

    const emailInput = document.getElementById('auth-login-email');
    const passwordInput = document.getElementById('auth-login-password');
    const submitBtn = document.getElementById('login-submit-btn');

    const email = emailInput ? emailInput.value.trim() : '';
    const password = passwordInput ? passwordInput.value : '';

    if (!email || !password) {
        showAuthError('Please fill in all fields.');
        return;
    }

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Signing in...';
    }

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            setCurrentUser(data);
            closeAuthModal();
            showToast(`Welcome back, ${data.user.name}!`);
        } else {
            showAuthError(data.error || 'Login failed. Please check your credentials.');
        }
    } catch (err) {
        // Fallback for static demo mode if server endpoint isn't active
        console.warn('API unavailable, completing login via client state:', err);
        const namePart = email.split('@')[0] || 'User';
        const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
        const fallbackSession = {
            token: 'tok_demo_' + Date.now(),
            user: {
                id: 'usr_demo_' + Date.now().toString(36),
                name: formattedName,
                email: email,
                createdAt: new Date().toISOString()
            }
        };
        setCurrentUser(fallbackSession);
        closeAuthModal();
        showToast(`Welcome back, ${formattedName}!`);
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Sign In';
        }
    }
}

async function handleRegisterSubmit(event) {
    event.preventDefault();
    clearAuthErrors();

    const nameInput = document.getElementById('auth-register-name');
    const emailInput = document.getElementById('auth-register-email');
    const passwordInput = document.getElementById('auth-register-password');
    const submitBtn = document.getElementById('register-submit-btn');

    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const password = passwordInput ? passwordInput.value : '';

    if (!name || !email || !password) {
        showAuthError('Please fill in all required fields.');
        return;
    }

    if (password.length < 6) {
        showAuthError('Password must be at least 6 characters.');
        return;
    }

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating account...';
    }

    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            setCurrentUser(data);
            closeAuthModal();
            showToast(`Account created! Welcome, ${data.user.name}! 🎉`);
        } else {
            showAuthError(data.error || 'Registration failed. Please try again.');
        }
    } catch (err) {
        // Fallback for static demo mode if server endpoint isn't active
        console.warn('API unavailable, completing registration via client state:', err);
        const fallbackSession = {
            token: 'tok_demo_' + Date.now(),
            user: {
                id: 'usr_demo_' + Date.now().toString(36),
                name: name,
                email: email,
                createdAt: new Date().toISOString()
            }
        };
        setCurrentUser(fallbackSession);
        closeAuthModal();
        showToast(`Account created! Welcome, ${name}! 🎉`);
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Create Account';
        }
    }
}

function handleSocialLogin(provider) {
    const demoUser = {
        token: `tok_${provider.toLowerCase()}_${Date.now()}`,
        user: {
            id: `usr_${provider.toLowerCase()}_${Date.now().toString(36)}`,
            name: `${provider} User`,
            email: `user@${provider.toLowerCase()}.com`,
            provider: provider,
            createdAt: new Date().toISOString()
        }
    };
    setCurrentUser(demoUser);
    closeAuthModal();
    showToast(`Signed in with ${provider}! Welcome, ${demoUser.user.name}!`);
}

// ===== Header Auth State Sync =====
function syncHeaderAuthState() {
    const navLinks = document.querySelector('.nav-links');
    if (!navLinks) return;

    let authContainer = document.getElementById('nav-auth-container');
    if (!authContainer) {
        authContainer = document.createElement('li');
        authContainer.id = 'nav-auth-container';
        authContainer.className = 'nav-auth-container';
        navLinks.appendChild(authContainer);
    }

    const session = getCurrentUser();

    if (session && session.user) {
        const user = session.user;
        const initial = (user.name || user.email || 'U').charAt(0).toUpperCase();

        authContainer.innerHTML = `
            <div class="user-menu-container" id="user-menu-container">
                <div class="user-profile-badge" onclick="toggleUserDropdown(event)" aria-haspopup="true" aria-expanded="false">
                    <div class="user-avatar">${initial}</div>
                    <span class="user-name-label">${escapeHtml(user.name || 'Account')}</span>
                    <span class="user-badge-arrow">▼</span>
                </div>
                <div class="user-dropdown-menu" id="user-dropdown-menu">
                    <div class="user-dropdown-header">
                        <strong>${escapeHtml(user.name || 'User')}</strong>
                        <div class="user-dropdown-email">${escapeHtml(user.email || '')}</div>
                    </div>
                    <button type="button" class="user-dropdown-item" onclick="window.location.href='${window.location.pathname.includes('/categories/') || window.location.pathname.includes('/tool/') || window.location.pathname.includes('/favorites/') ? '../' : ''}favorites/index.html'">
                        <span>❤️</span> My Favorites
                    </button>
                    <button type="button" class="user-dropdown-item logout-item" onclick="logoutUser(); window.location.href='${window.location.pathname.includes('/categories/') || window.location.pathname.includes('/tool/') || window.location.pathname.includes('/favorites/') ? '../' : ''}index.html'">
                        <span>🚪</span> Sign Out
                    </button>
                </div>
            </div>
        `;
    } else {
        authContainer.innerHTML = `
            <button type="button" class="btn-nav-sign-in" onclick="openAuthModal('login')">
                <span>🔑</span> Sign In
            </button>
        `;
    }
}

function toggleUserDropdown(e) {
    if (e) e.stopPropagation();
    const container = document.getElementById('user-menu-container');
    if (container) {
        container.classList.toggle('open');
    }
}

// Global click listener to close dropdown when clicking outside
document.addEventListener('click', function(e) {
    const container = document.getElementById('user-menu-container');
    if (container && !container.contains(e.target)) {
        container.classList.remove('open');
    }
});

function initAuthSystem() {
    ensureAuthModalDOM();
    syncHeaderAuthState();
}


