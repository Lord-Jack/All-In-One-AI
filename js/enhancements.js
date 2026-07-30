// ===== ENHANCEMENTS - AI Tools Hub =====
// Advanced UI interactions & features

(function() {
    'use strict';

    // ===== SCROLL PROGRESS BAR =====
    function initScrollProgress() {
        const bar = document.createElement('div');
        bar.className = 'scroll-progress';
        document.body.appendChild(bar);

        function updateProgress() {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
            bar.style.width = progress + '%';
        }

        window.addEventListener('scroll', updateProgress, { passive: true });
        updateProgress();
    }

    // ===== SCROLL REVEAL ANIMATIONS =====
    function initScrollReveal() {
        const elements = document.querySelectorAll('.reveal, .reveal-stagger');
        if (!elements.length) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        elements.forEach(el => observer.observe(el));
    }

    // ===== TYPING ANIMATION =====
    function initTypingAnimation() {
        const elements = document.querySelectorAll('[data-typing]');
        elements.forEach(el => {
            const phrases = JSON.parse(el.getAttribute('data-typing'));
            let phraseIndex = 0;
            let charIndex = 0;
            let isDeleting = false;

            function type() {
                const currentPhrase = phrases[phraseIndex];

                if (isDeleting) {
                    el.textContent = currentPhrase.substring(0, charIndex - 1);
                    charIndex--;
                } else {
                    el.textContent = currentPhrase.substring(0, charIndex + 1);
                    charIndex++;
                }

                let typeSpeed = isDeleting ? 40 : 80;

                if (!isDeleting && charIndex === currentPhrase.length) {
                    typeSpeed = 2000;
                    isDeleting = true;
                } else if (isDeleting && charIndex === 0) {
                    isDeleting = false;
                    phraseIndex = (phraseIndex + 1) % phrases.length;
                    typeSpeed = 500;
                }

                setTimeout(type, typeSpeed);
            }

            el.classList.add('typing-text');
            type();
        });
    }

    // ===== TRENDING TICKER =====
    function initTrendingTicker() {
        const tickerContainer = document.getElementById('trendingTicker');
        if (!tickerContainer || typeof aiTools === 'undefined') return;

        const trending = aiTools
            .filter(t => t.popular)
            .slice(0, 10)
            .map(t => ({
                name: t.name,
                icon: t.icon,
                category: t.category,
                id: t.id
            }));

        if (trending.length === 0) return;

        const items = trending.map(t => `
            <a href="tool/index.html?id=${t.id}" class="trending-ticker-item">
                <span class="ticker-icon">${t.icon}</span>
                <span>${t.name}</span>
                <span class="ticker-badge">${t.category}</span>
            </a>
        `).join('');

        // Duplicate for seamless loop
        tickerContainer.innerHTML = `
            <div class="trending-ticker-track">
                ${items}${items}
            </div>
        `;
    }

    // ===== VIEW TOGGLE (Grid/List) =====
    function initViewToggle() {
        const toggleContainer = document.getElementById('viewToggle');
        const grid = document.getElementById('toolsContainer') || document.getElementById('featuredTools');

        if (!toggleContainer || !grid) return;

        const savedView = localStorage.getItem('ai_hub_view') || 'grid';
        if (savedView === 'list') {
            grid.classList.add('list-view');
            toggleContainer.querySelectorAll('.view-toggle-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.view === 'list');
            });
        }

        toggleContainer.querySelectorAll('.view-toggle-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const view = btn.dataset.view;
                grid.classList.toggle('list-view', view === 'list');
                localStorage.setItem('ai_hub_view', view);
                toggleContainer.querySelectorAll('.view-toggle-btn').forEach(b => {
                    b.classList.toggle('active', b === btn);
                });
            });
        });
    }

    // ===== TOOL OF THE DAY =====
    function initToolOfTheDay() {
        const container = document.getElementById('toolOfDay');
        if (!container || typeof aiTools === 'undefined') return;

        // Deterministic "random" based on date
        const today = new Date().toDateString();
        const hash = today.split('').reduce((a, b) => { a = ((a << 5) - a) + b.charCodeAt(0); return a & a; }, 0);
        const index = Math.abs(hash) % aiTools.length;
        const tool = aiTools[index];

        container.innerHTML = `
            <div class="tool-of-day-badge">⭐ Tool of the Day</div>
            <div class="tool-of-day-content">
                <div class="tool-of-day-icon">${tool.icon}</div>
                <div class="tool-of-day-info">
                    <h3>${tool.name}</h3>
                    <div class="tod-category">${tool.category}</div>
                    <p>${tool.description}</p>
                </div>
                <div class="tool-of-day-actions">
                    <a href="tool/index.html?id=${tool.id}" class="btn btn-primary btn-sm">📄 View Details</a>
                    <a href="${tool.url}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">🚀 Visit Site</a>
                </div>
            </div>
        `;
    }

    // ===== NEWSLETTER FORM =====
    function initNewsletter() {
        const form = document.getElementById('newsletterForm');
        if (!form) return;

        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input').value.trim();
            if (!email) return;

            const btn = this.querySelector('button');
            const originalText = btn.textContent;
            btn.textContent = '⏳ Subscribing...';
            btn.disabled = true;

            // Store locally (no backend needed for demo)
            let subscribers = [];
            try {
                subscribers = JSON.parse(localStorage.getItem('ai_hub_newsletter')) || [];
            } catch { subscribers = []; }

            if (subscribers.includes(email)) {
                showToast('📧 You are already subscribed!', 'success');
            } else {
                subscribers.push(email);
                localStorage.setItem('ai_hub_newsletter', JSON.stringify(subscribers));
                showToast('🎉 Successfully subscribed to the newsletter!', 'success');
            }

            this.reset();
            btn.textContent = originalText;
            btn.disabled = false;
        });
    }

    // ===== SOCIAL SHARE BUTTONS =====
    function initShareButtons() {
        document.querySelectorAll('.share-buttons').forEach(container => {
            const url = container.dataset.url || window.location.href;
            const title = container.dataset.title || document.title;

            container.innerHTML = `
                <button class="share-btn twitter" data-platform="twitter" title="Share on Twitter">𝕏</button>
                <button class="share-btn facebook" data-platform="facebook" title="Share on Facebook">f</button>
                <button class="share-btn linkedin" data-platform="linkedin" title="Share on LinkedIn">in</button>
                <button class="share-btn reddit" data-platform="reddit" title="Share on Reddit">r</button>
                <button class="share-btn copy" data-platform="copy" title="Copy link">🔗</button>
            `;

            container.querySelectorAll('.share-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const platform = btn.dataset.platform;
                    const encodedUrl = encodeURIComponent(url);
                    const encodedTitle = encodeURIComponent(title);

                    let shareUrl = '';
                    switch (platform) {
                        case 'twitter':
                            shareUrl = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`;
                            break;
                        case 'facebook':
                            shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
                            break;
                        case 'linkedin':
                            shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
                            break;
                        case 'reddit':
                            shareUrl = `https://reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`;
                            break;
                        case 'copy':
                            navigator.clipboard.writeText(url).then(() => {
                                showToast('✅ Link copied to clipboard!', 'success');
                            });
                            return;
                    }

                    if (shareUrl) {
                        window.open(shareUrl, '_blank', 'width=600,height=400,scrollbars=yes');
                    }
                });
            });
        });
    }

    // ===== COMMAND PALETTE =====
    function initCommandPalette() {
        // Create overlay
        const overlay = document.createElement('div');
        overlay.className = 'cmd-palette-overlay';
        overlay.id = 'cmdPaletteOverlay';
        overlay.innerHTML = `
            <div class="cmd-palette" onclick="event.stopPropagation()">
                <div class="cmd-palette-input-wrap">
                    <span class="cmd-icon">🔍</span>
                    <input type="text" class="cmd-palette-input" id="cmdPaletteInput" placeholder="Search tools, pages, actions..." autocomplete="off">
                    <span class="cmd-palette-kbd">ESC</span>
                </div>
                <div class="cmd-palette-results" id="cmdPaletteResults"></div>
                <div class="cmd-palette-footer">
                    <span><kbd>↑</kbd> <kbd>↓</kbd> Navigate</span>
                    <span><kbd>↵</kbd> Select</span>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        overlay.addEventListener('click', () => closeCmdPalette());

        const input = document.getElementById('cmdPaletteInput');
        const results = document.getElementById('cmdPaletteResults');
        let selectedIndex = -1;
        let currentItems = [];

        function getCommands() {
            const commands = [
                { group: 'Pages', icon: '🏠', label: 'Home', hint: 'Go to homepage', action: () => window.location.href = 'index.html' },
                { group: 'Pages', icon: '📂', label: 'All Tools', hint: 'Browse all tools', action: () => window.location.href = 'categories/index.html' },
                { group: 'Pages', icon: '🎨', label: 'AI Art Gallery', hint: 'View generative art', action: () => window.location.href = 'ai-art.html' },
                { group: 'Pages', icon: 'ℹ️', label: 'About', hint: 'About page', action: () => window.location.href = 'about.html' },
                { group: 'Pages', icon: '📬', label: 'Contact', hint: 'Contact page', action: () => window.location.href = 'contact.html' },
                { group: 'Pages', icon: '❤️', label: 'My Favorites', hint: 'View saved tools', action: () => window.location.href = 'favorites/index.html' },
            ];

            // Add tools if available
            if (typeof aiTools !== 'undefined') {
                aiTools.slice(0, 20).forEach(tool => {
                    commands.push({
                        group: 'Tools',
                        icon: tool.icon,
                        label: tool.name,
                        hint: tool.category,
                        action: () => window.location.href = `tool/index.html?id=${tool.id}`
                    });
                });
            }

            // Add actions
            commands.push(
                { group: 'Actions', icon: '🎲', label: 'Random Tool', hint: 'Surprise me!', action: () => {
                    if (typeof aiTools !== 'undefined') {
                        const t = aiTools[Math.floor(Math.random() * aiTools.length)];
                        window.location.href = `tool/index.html?id=${t.id}`;
                    }
                }},
                { group: 'Actions', icon: '🌙', label: 'Toggle Theme', hint: 'Switch dark/light', action: () => {
                    const btn = document.querySelector('.theme-toggle-btn');
                    if (btn) btn.click();
                }},
                { group: 'Actions', icon: '⬆', label: 'Scroll to Top', hint: 'Back to top', action: () => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
            );

            return commands;
        }

        function renderResults(query) {
            const commands = getCommands();
            const filtered = query ?
                commands.filter(c =>
                    c.label.toLowerCase().includes(query.toLowerCase()) ||
                    c.hint.toLowerCase().includes(query.toLowerCase())
                ) : commands;

            currentItems = filtered;
            selectedIndex = -1;

            if (filtered.length === 0) {
                results.innerHTML = '<div class="cmd-palette-group"><div class="cmd-palette-item" style="color:var(--gray-400);">No results found</div></div>';
                return;
            }

            // Group results
            const groups = {};
            filtered.forEach(cmd => {
                if (!groups[cmd.group]) groups[cmd.group] = [];
                groups[cmd.group].push(cmd);
            });

            let html = '';
            Object.keys(groups).forEach(groupName => {
                html += `<div class="cmd-palette-group">`;
                html += `<div class="cmd-palette-group-title">${groupName}</div>`;
                groups[groupName].forEach((cmd, idx) => {
                    const globalIdx = filtered.indexOf(cmd);
                    html += `
                        <div class="cmd-palette-item" data-index="${globalIdx}">
                            <span class="cmd-item-icon">${cmd.icon}</span>
                            <span class="cmd-item-label">${cmd.label}</span>
                            <span class="cmd-item-hint">${cmd.hint}</span>
                        </div>
                    `;
                });
                html += `</div>`;
            });

            results.innerHTML = html;

            // Add click handlers
            results.querySelectorAll('.cmd-palette-item').forEach(item => {
                item.addEventListener('click', () => {
                    const idx = parseInt(item.dataset.index);
                    if (filtered[idx]) filtered[idx].action();
                    closeCmdPalette();
                });
            });
        }

        function updateSelection() {
            results.querySelectorAll('.cmd-palette-item').forEach((item, i) => {
                item.classList.toggle('selected', i === selectedIndex);
                if (i === selectedIndex) {
                    item.scrollIntoView({ block: 'nearest' });
                }
            });
        }

        input.addEventListener('input', () => renderResults(input.value));

        input.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                selectedIndex = Math.min(selectedIndex + 1, currentItems.length - 1);
                updateSelection();
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                selectedIndex = Math.max(selectedIndex - 1, 0);
                updateSelection();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (selectedIndex >= 0 && currentItems[selectedIndex]) {
                    currentItems[selectedIndex].action();
                    closeCmdPalette();
                }
            }
        });

        function openCmdPalette() {
            overlay.classList.add('active');
            input.value = '';
            renderResults('');
            setTimeout(() => input.focus(), 50);
        }

        function closeCmdPalette() {
            overlay.classList.remove('active');
        }

        // Expose globally
        window.openCmdPalette = openCmdPalette;
        window.closeCmdPalette = closeCmdPalette;

        // Keyboard shortcut: Ctrl+K or Cmd+K
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                if (overlay.classList.contains('active')) {
                    closeCmdPalette();
                } else {
                    openCmdPalette();
                }
            }
            if (e.key === 'Escape' && overlay.classList.contains('active')) {
                closeCmdPalette();
            }
        });
    }

    // ===== KEYBOARD SHORTCUTS =====
    function initKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Don't trigger if typing in an input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
            if (e.ctrlKey || e.metaKey || e.altKey) return;

            switch (e.key.toLowerCase()) {
                case '/':
                    // Focus search
                    e.preventDefault();
                    const search = document.getElementById('searchInput');
                    if (search) { search.focus(); search.select(); }
                    break;
                case 'r':
                    // Random tool
                    if (typeof aiTools !== 'undefined' && !document.querySelector('.cmd-palette-overlay.active')) {
                        e.preventDefault();
                        const t = aiTools[Math.floor(Math.random() * aiTools.length)];
                        const basePath = window.location.pathname.includes('/categories/') || window.location.pathname.includes('/tool/') ? '../' : '';
                        window.location.href = `${basePath}tool/index.html?id=${t.id}`;
                    }
                    break;
                case 't':
                    // Toggle theme
                    e.preventDefault();
                    const themeBtn = document.querySelector('.theme-toggle-btn');
                    if (themeBtn) themeBtn.click();
                    break;
                case 'g':
                    // Go to top
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    break;
            }
        });

        // Show keyboard hint on search
        const searchInput = document.getElementById('searchInput');
        if (searchInput && !searchInput.nextElementSibling?.classList?.contains('kbd-hint')) {
            const hint = document.createElement('span');
            hint.className = 'kbd-hint';
            hint.textContent = '/';
            hint.style.cssText = 'position:absolute;right:120px;top:50%;transform:translateY(-50%);pointer-events:none;opacity:0.6;';
            const searchBox = searchInput.closest('.search-box');
            if (searchBox) {
                searchBox.style.position = 'relative';
                searchBox.appendChild(hint);
            }
        }
    }

    // ===== MAGNETIC BUTTONS =====
    function initMagneticButtons() {
        document.querySelectorAll('.btn-magnetic').forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    }

    // ===== ADD REVEAL CLASSES TO EXISTING ELEMENTS =====
    function autoAddRevealClasses() {
        // Add reveal to section titles and cards
        const selectors = [
            '.section-title',
            '.section-subtitle',
            '.category-card',
            '.tool-card',
            '.card',
            '.featured-grid > *',
            '.categories-grid > *',
            '.ai-showcase-grid > *',
            '.video-showcase-container'
        ];

        selectors.forEach(sel => {
            document.querySelectorAll(sel).forEach((el, i) => {
                if (!el.classList.contains('reveal') && !el.classList.contains('reveal-stagger')) {
                    // Add reveal to grids as stagger containers
                    if (sel.includes('grid')) {
                        const parent = el.parentElement;
                        if (parent && !parent.classList.contains('reveal-stagger') && !parent.classList.contains('reveal')) {
                            parent.classList.add('reveal-stagger');
                        }
                    } else {
                        el.classList.add('reveal');
                        if (i > 0 && i < 5) {
                            el.classList.add(`reveal-delay-${i}`);
                        }
                    }
                }
            });
        });
    }

    // ===== ADD SHINE EFFECT TO CARDS =====
    function addShineEffect() {
        document.querySelectorAll('.category-card, .tool-card').forEach(card => {
            card.classList.add('shine-effect');
        });
    }

    // ===== TOAST HELPER (global) =====
    window.showToast = function(message, type = 'success') {
        let toast = document.getElementById('toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'toast';
            toast.className = 'toast';
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.className = `toast show ${type}`;
        setTimeout(() => toast.classList.remove('show'), 3000);
    };

    // ===== SKIP LINK =====
    function initSkipLink() {
        const skipLink = document.createElement('a');
        skipLink.href = '#search';
        skipLink.className = 'skip-link';
        skipLink.textContent = 'Skip to content';
        document.body.insertBefore(skipLink, document.body.firstChild);
    }

    // ===== FOOTER SOCIAL LINKS =====
    function initFooterSocial() {
        const footerFirstDiv = document.querySelector('.footer-grid > div:first-child');
        if (footerFirstDiv && !footerFirstDiv.querySelector('.footer-social')) {
            const socialDiv = document.createElement('div');
            socialDiv.className = 'footer-social';
            socialDiv.innerHTML = `
                <a href="#" title="Twitter" aria-label="Twitter">𝕏</a>
                <a href="#" title="GitHub" aria-label="GitHub">🐙</a>
                <a href="#" title="Discord" aria-label="Discord">🎮</a>
                <a href="contact.html" title="Email" aria-label="Email">📧</a>
            `;
            footerFirstDiv.appendChild(socialDiv);
        }
    }

    // ===== ADD COMMAND PALETTE HINT TO NAVBAR =====
    function addCmdHintToNav() {
        const nav = document.querySelector('.nav-links');
        if (nav && !document.getElementById('cmdHint')) {
            const hint = document.createElement('li');
            hint.id = 'cmdHint';
            hint.style.cssText = 'display:flex;align-items:center;';
            hint.innerHTML = `<button onclick="openCmdPalette()" style="background:rgba(0,240,255,0.08);border:1px solid rgba(0,240,255,0.2);border-radius:8px;padding:6px 12px;cursor:pointer;color:var(--gray-400);font-size:0.8rem;font-weight:600;transition:all 0.2s;display:inline-flex;align-items:center;gap:6px;" onmouseover="this.style.color='var(--primary-light)';this.style.borderColor='var(--primary)'" onmouseout="this.style.color='var(--gray-400)';this.style.borderColor='rgba(0,240,255,0.2)'"><span>⌘K</span> <span style="font-size:0.75rem;">Search</span></button>`;
            // Insert before theme toggle
            const themeBtn = nav.querySelector('.theme-toggle-btn');
            if (themeBtn) {
                nav.insertBefore(hint, themeBtn.parentElement);
            } else {
                nav.appendChild(hint);
            }
        }
    }

    // ===== INIT ALL =====
    function init() {
        initSkipLink();
        initScrollProgress();
        autoAddRevealClasses();
        addShineEffect();
        initScrollReveal();
        initTypingAnimation();
        initTrendingTicker();
        initViewToggle();
        initToolOfTheDay();
        initNewsletter();
        initShareButtons();
        initCommandPalette();
        initKeyboardShortcuts();
        initMagneticButtons();
        initFooterSocial();
        addCmdHintToNav();
    }

    // Run on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Re-run reveal observer after dynamic content loads
    window.addEventListener('load', () => {
        setTimeout(() => {
            initScrollReveal();
        }, 500);
    });

})();