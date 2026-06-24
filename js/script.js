(function() {
    'use strict';

    const $ = document.querySelector.bind(document);
    const $$ = document.querySelectorAll.bind(document);
    const on = (el, evt, fn) => el && el.addEventListener(evt, fn);
    const ready = (fn) => {
        if (document.readyState !== 'loading') fn();
        else document.addEventListener('DOMContentLoaded', fn);
    };

    /* ============================================
       MOBILE NAVIGATION + DROPDOWN SUBMENUS
       ============================================ */
    const MobileNav = {
        menuToggle: null,
        navMenu: null,
        isOpen: false,

        init() {
            this.menuToggle = $('#menuToggle');
            this.navMenu = $('#navMenu');
            if (!this.menuToggle || !this.navMenu) return;

            on(this.menuToggle, 'click', (e) => {
                e.stopPropagation();
                this.toggleMenu();
            });

            this.initSubmenuToggles();

            on(document, 'click', (e) => {
                if (!e.target.closest('.navbar')) this.closeAll();
            });

            on(document, 'keydown', (e) => {
                if (e.key === 'Escape') this.closeAll();
            });

            let resizeTimer;
            on(window, 'resize', () => {
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(() => {
                    if (window.innerWidth >= 768) this.closeAll();
                }, 150);
            });
        },

        initSubmenuToggles() {
            $$('.has-dropdown > a').forEach(link => {
                on(link, 'click', function(e) {
                    if (window.innerWidth >= 768) return;
                    const parent = this.closest('.has-dropdown');
                    const submenu = parent.querySelector(':scope > .submenu, :scope > .mega-submenu');

                    if (submenu) {
                        e.preventDefault();
                        e.stopPropagation();

                        const siblings = parent.parentElement.querySelectorAll(':scope > .has-dropdown.active');
                        siblings.forEach(sib => {
                            if (sib !== parent) sib.classList.remove('active');
                        });

                        parent.classList.toggle('active');

                        const icon = this.querySelector('.fa-chevron-down, .fa-chevron-right');
                        if (icon) {
                            icon.style.transform = parent.classList.contains('active') ? 'rotate(180deg)' : '';
                        }
                    }
                });
            });

            $$('.has-submenu > a').forEach(link => {
                on(link, 'click', function(e) {
                    if (window.innerWidth >= 768) return;
                    e.preventDefault();
                    e.stopPropagation();

                    const parent = this.closest('.has-submenu');
                    parent.classList.toggle('active');

                    const icon = this.querySelector('.fa-chevron-right');
                    if (icon) {
                        icon.style.transform = parent.classList.contains('active') ? 'rotate(90deg)' : '';
                    }
                });
            });
        },

        toggleMenu() {
            this.isOpen = !this.isOpen;
            this.navMenu.classList.toggle('active', this.isOpen);
            this.menuToggle.setAttribute('aria-expanded', this.isOpen);
            const icon = this.menuToggle.querySelector('i');
            if (icon) icon.className = this.isOpen ? 'fas fa-times' : 'fas fa-bars';
            document.body.style.overflow = this.isOpen ? 'hidden' : '';
        },

        closeAll() {
            this.isOpen = false;
            if (this.navMenu) {
                this.navMenu.classList.remove('active');
                this.navMenu.querySelectorAll('.has-dropdown.active, .has-submenu.active').forEach(el => {
                    el.classList.remove('active');
                });
                this.navMenu.querySelectorAll('.fa-chevron-down, .fa-chevron-right').forEach(icon => {
                    icon.style.transform = '';
                });
            }
            if (this.menuToggle) {
                this.menuToggle.setAttribute('aria-expanded', 'false');
                const icon = this.menuToggle.querySelector('i');
                if (icon) icon.className = 'fas fa-bars';
            }
            document.body.style.overflow = '';
        }
    };

    /* ============================================
       STICKY NAVBAR
       ============================================ */
    const StickyNav = {
        navbar: null,
        offset: 0,
        isSticky: false,

        init() {
            this.navbar = $('#navbar');
            if (!this.navbar) return;
            this.offset = this.navbar.offsetTop || 100;

            let ticking = false;
            on(window, 'scroll', () => {
                if (!ticking) {
                    requestAnimationFrame(() => {
                        this.check();
                        ticking = false;
                    });
                    ticking = true;
                }
            });
        },

        check() {
            const shouldBeSticky = window.pageYOffset > this.offset;
            if (shouldBeSticky === this.isSticky) return;
            this.isSticky = shouldBeSticky;
            this.navbar.classList.toggle('sticky', shouldBeSticky);
        }
    };

    /* ============================================
       IMAGE SLIDER
       ============================================ */
    const Slider = {
        slides: null,
        prevBtn: null,
        nextBtn: null,
        current: 0,
        total: 0,
        autoPlayId: null,
        delay: 5000,

        init() {
            this.slides = $$('.slide');
            this.prevBtn = $('.slider-nav.prev');
            this.nextBtn = $('.slider-nav.next');
            this.total = this.slides.length;
            if (this.total === 0) return;

            this.show(0);
            this.bindEvents();
            this.startAutoPlay();
        },

        show(index) {
            this.slides.forEach((slide, i) => {
                slide.style.display = i === index ? 'flex' : 'none';
                slide.classList.toggle('active', i === index);
            });
            this.current = index;
        },

        next() {
            this.show((this.current + 1) % this.total);
            this.resetAutoPlay();
        },

        prev() {
            this.show((this.current - 1 + this.total) % this.total);
            this.resetAutoPlay();
        },

        bindEvents() {
            if (this.prevBtn) on(this.prevBtn, 'click', () => this.prev());
            if (this.nextBtn) on(this.nextBtn, 'click', () => this.next());

            let startX = 0;
            const slider = $('.hero-slider');
            if (!slider) return;

            on(slider, 'touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
            on(slider, 'touchend', (e) => {
                const endX = e.changedTouches[0].clientX;
                const diff = startX - endX;
                if (Math.abs(diff) > 50) diff > 0 ? this.next() : this.prev();
            }, { passive: true });

            on(slider, 'mouseenter', () => this.stopAutoPlay());
            on(slider, 'mouseleave', () => this.startAutoPlay());
        },

        startAutoPlay() {
            this.stopAutoPlay();
            this.autoPlayId = setInterval(() => this.next(), this.delay);
        },

        stopAutoPlay() {
            if (this.autoPlayId) clearInterval(this.autoPlayId);
        },

        resetAutoPlay() {
            this.stopAutoPlay();
            this.startAutoPlay();
        }
    };

    /* ============================================
       TAB SWITCHING WITH NAV ARROWS
       ============================================ */
    const TabSwitcher = {
        init() {
            $$('.section').forEach(section => {
                const tabs = section.querySelectorAll('.tabs a');
                const prevBtn = section.querySelector('.nav-arrows button:first-child, .nav-arrows .tab-prev');
                const nextBtn = section.querySelector('.nav-arrows button:last-child, .nav-arrows .tab-next');

                if (tabs.length === 0) return;

                let currentTab = 0;
                const totalTabs = tabs.length;

                // Check if tab content is filled (has products)
                const hasTabContent = (tabIndex) => {
                    const tabContent = section.querySelector(`[data-tab-content="${tabIndex}"]`);
                    if (!tabContent) return false;
                    const products = tabContent.querySelectorAll('.product-card');
                    return products.length > 0;
                };

                const switchToTab = (index) => {
                    if (index < 0) index = totalTabs - 1;
                    if (index >= totalTabs) index = 0;

                    // Check if target tab has content
                    if (!hasTabContent(index)) {
                        const tabName = tabs[index]?.textContent?.trim() || `Tab ${index + 1}`;
                        Toast.show(`تب "${tabName}" هنوز پر نشده است. لطفاً محصولات این دسته را اضافه کنید.`, 'warning');
                        return;
                    }

                    currentTab = index;

                    tabs.forEach((tab, i) => {
                        tab.classList.toggle('active', i === currentTab);
                    });

                    // Show/hide tab content
                    section.querySelectorAll('[data-tab-content]').forEach((content, i) => {
                        content.style.display = i === currentTab ? '' : 'none';
                    });
                };

                tabs.forEach((tab, index) => {
                    on(tab, 'click', (e) => {
                        e.preventDefault();
                        switchToTab(index);
                    });
                });

                if (prevBtn) {
                    on(prevBtn, 'click', () => switchToTab(currentTab - 1));
                }
                if (nextBtn) {
                    on(nextBtn, 'click', () => switchToTab(currentTab + 1));
                }
            });
        }
    };

    /* ============================================
       PRODUCT INTERACTIONS
       ============================================ */
    const ProductActions = {
        init() {
            this.initAddToCart();
            this.initWishlist();
            this.initCompare();
        },

        initAddToCart() {
            $$('.btn-cart').forEach(btn => {
                on(btn, 'click', function() {
                    const originalHTML = this.innerHTML;
                    const productCard = this.closest('.product-card');
                    const productName = productCard ? productCard.querySelector('.product-name')?.textContent : 'Product';

                    this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
                    this.disabled = true;

                    setTimeout(() => {
                        this.innerHTML = '<i class="fas fa-check"></i> Added!';
                        this.style.background = '#27ae60';
                        this.style.color = '#fff';
                        this.style.borderColor = '#27ae60';
                        Cart.updateCount(1);
                        Toast.show(`${productName} added to cart!`, 'success');

                        setTimeout(() => {
                            this.innerHTML = originalHTML;
                            this.style.background = '';
                            this.style.color = '';
                            this.style.borderColor = '';
                            this.disabled = false;
                        }, 1500);
                    }, 600);
                });
            });
        },

        initWishlist() {
            $$('.btn-wishlist').forEach(btn => {
                on(btn, 'click', function() {
                    const icon = this.querySelector('i');
                    if (icon.classList.contains('far')) {
                        icon.classList.remove('far');
                        icon.classList.add('fas');
                        this.style.background = '#e74c3c';
                        this.style.color = '#fff';
                        this.style.borderColor = '#e74c3c';
                        Toast.show('Added to wishlist!', 'success');
                    } else {
                        icon.classList.remove('fas');
                        icon.classList.add('far');
                        this.style.background = '';
                        this.style.color = '';
                        this.style.borderColor = '';
                        Toast.show('Removed from wishlist', 'info');
                    }
                });
            });
        },

        initCompare() {
            $$('.btn-compare').forEach(btn => {
                on(btn, 'click', () => Toast.show('Added to compare list!', 'info'));
            });
        }
    };

    /* ============================================
       SHOPPING CART
       ============================================ */
    const Cart = {
        count: 2,

        init() {
            this.loadFromStorage();
            this.updateDisplay();
        },

        loadFromStorage() {
            try {
                const saved = localStorage.getItem('market_cart');
                if (saved) this.count = JSON.parse(saved).count || 2;
            } catch (e) {}
        },

        saveToStorage() {
            try {
                localStorage.setItem('market_cart', JSON.stringify({ count: this.count }));
            } catch (e) {}
        },

        updateCount(delta) {
            this.count = Math.max(0, this.count + delta);
            this.saveToStorage();
            this.updateDisplay();
        },

        updateDisplay() {
            const cartBox = $('.cart-box strong');
            if (cartBox) cartBox.textContent = `${this.count} item(s) - $1,262.00`;
        }
    };

    /* ============================================
       BACK TO TOP
       ============================================ */
    const BackToTop = {
        btn: null,

        init() {
            this.btn = document.createElement('button');
            this.btn.className = 'back-to-top';
            this.btn.innerHTML = '<i class="fas fa-chevron-up"></i>';
            this.btn.setAttribute('aria-label', 'Back to top');
            this.btn.style.cssText = `
                position: fixed;
                bottom: 30px; right: 30px;
                width: 44px; height: 44px;
                background: var(--primary, #f5a623);
                color: #fff; border: none;
                border-radius: 50%;
                cursor: pointer;
                opacity: 0; visibility: hidden;
                transition: all 0.3s ease;
                z-index: 999;
                box-shadow: 0 2px 10px rgba(0,0,0,0.2);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 16px;
            `;
            document.body.appendChild(this.btn);

            on(this.btn, 'click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

            let ticking = false;
            on(window, 'scroll', () => {
                if (!ticking) {
                    requestAnimationFrame(() => {
                        this.toggle(window.pageYOffset > 400);
                        ticking = false;
                    });
                    ticking = true;
                }
            });
        },

        toggle(show) {
            this.btn.style.opacity = show ? '1' : '0';
            this.btn.style.visibility = show ? 'visible' : 'hidden';
        }
    };

    /* ============================================
       TOAST NOTIFICATIONS
       ============================================ */
    const Toast = {
        container: null,

        init() {
            this.container = document.createElement('div');
            this.container.className = 'toast-container';
            this.container.style.cssText = `
                position: fixed;
                top: 20px; right: 20px;
                z-index: 10000;
                display: flex;
                flex-direction: column;
                gap: 10px;
                pointer-events: none;
            `;
            document.body.appendChild(this.container);
        },

        show(message, type = 'info') {
            const colors = { success: '#27ae60', error: '#e74c3c', warning: '#f39c12', info: '#3498db' };
            const icons = { success: 'fa-check-circle', error: 'fa-times-circle', warning: 'fa-exclamation-circle', info: 'fa-info-circle' };

            const toast = document.createElement('div');
            toast.style.cssText = `
                background: ${colors[type] || colors.info};
                color: #fff;
                padding: 12px 20px;
                border-radius: 4px;
                font-size: 14px;
                font-weight: 600;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                display: flex;
                align-items: center;
                gap: 10px;
                animation: slideInRight 0.3s ease;
                pointer-events: auto;
                min-width: 250px;
            `;
            toast.innerHTML = `<i class="fas ${icons[type]}"></i> ${message}`;
            this.container.appendChild(toast);

            setTimeout(() => {
                toast.style.animation = 'slideOutRight 0.3s ease forwards';
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        }
    };

    /* ============================================
       SEARCH
       ============================================ */
    const Search = {
        init() {
            const searchInput = $('.search-box input');
            const searchBtn = $('.search-box button');

            if (searchInput) {
                on(searchInput, 'keypress', (e) => {
                    if (e.key === 'Enter') this.performSearch(searchInput.value);
                });
            }
            if (searchBtn) {
                on(searchBtn, 'click', () => this.performSearch(searchInput?.value || ''));
            }
        },

        performSearch(query) {
            if (!query.trim()) { Toast.show('Please enter a search term', 'warning'); return; }
            Toast.show(`Searching for "${query}"...`, 'info');
        }
    };

    /* ============================================
       INJECT ANIMATION STYLES
       ============================================ */
    const injectStyles = () => {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to   { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOutRight {
                from { transform: translateX(0); opacity: 1; }
                to   { transform: translateX(100%); opacity: 0; }
            }
            .back-to-top:hover {
                transform: translateY(-3px);
                box-shadow: 0 4px 15px rgba(0,0,0,0.3) !important;
            }
        `;
        document.head.appendChild(style);
    };



    /* ============================================
       TESTIMONIAL SLIDER
       ============================================ */
    const TestimonialSlider = {
        init() {
            const sliders = document.querySelectorAll('.testimonial-slider');
            sliders.forEach(slider => {
                const items = slider.querySelectorAll('.testimonial-item');
                const prevBtn = slider.parentElement.querySelector('.testimonial-prev');
                const nextBtn = slider.parentElement.querySelector('.testimonial-next');

                if (items.length <= 1) return;

                let current = 0;
                const total = items.length;

                const show = (index) => {
                    items.forEach((item, i) => {
                        item.classList.toggle('active', i === index);
                    });
                    current = index;
                };

                if (prevBtn) {
                    on(prevBtn, 'click', () => {
                        const newIndex = current > 0 ? current - 1 : total - 1;
                        show(newIndex);
                    });
                }

                if (nextBtn) {
                    on(nextBtn, 'click', () => {
                        const newIndex = current < total - 1 ? current + 1 : 0;
                        show(newIndex);
                    });
                }
            });
        }
    };

    /* ============================================
       INITIALIZE
       ============================================ */
    ready(() => {
        injectStyles();
        MobileNav.init();
        StickyNav.init();
        Slider.init();
        TabSwitcher.init();
        ProductActions.init();
        Cart.init();
        BackToTop.init();
        Search.init();
        Toast.init();
        TestimonialSlider.init();

        console.log('%c Market E-Commerce ', 'background: #f5a623; color: #fff; font-size: 14px; font-weight: bold; padding: 4px 8px; border-radius: 4px;', 'Initialized!');
    });

})();