import './style.css';
import data from './data.json';
// If Lenis is not installed, we can remove it or keep it if it is. 
// Given package.json only showed vite, I'll assume we might need to rely on native smooth scroll or check if lenis is actually in node_modules.
// But for safety in this environment without running npm install, I will use a simple native approach or check if I can use it.
// The previous file had "import Lenis from 'lenis'", so I'll assume it's available or the user intends to use it.
// However, to be safe and ensure it works "out of the box" if dependencies aren't perfect, I'll wrap it.

// Helper for animations and responsive behavior
const observeElements = () => {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('section, .fade-up').forEach(el => observer.observe(el));
};

// Responsive utilities
const isMobile = () => window.innerWidth <= 768;
const isTablet = () => window.innerWidth > 768 && window.innerWidth <= 1024;
const isDesktop = () => window.innerWidth > 1024;

document.addEventListener('DOMContentLoaded', () => {
    
    // Simulate Loader with responsive timing
    setTimeout(() => {
        document.body.classList.remove('loading');
    }, isMobile() ? 1000 : 1500);

    // Render Content
    renderWebsite(data);

    // Initialize Animations
    observeElements();

    // Mobile Menu Toggle with enhanced functionality
    const menuBtn = document.querySelector('.menu-toggle');
    const navOverlay = document.querySelector('.nav-overlay');
    
    if (menuBtn && navOverlay) {
        menuBtn.addEventListener('click', () => {
            menuBtn.classList.toggle('active');
            navOverlay.classList.toggle('active');
            
            if (navOverlay.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
                // Add close button to mobile menu
                if (!navOverlay.querySelector('.close-menu')) {
                    const closeBtn = document.createElement('button');
                    closeBtn.innerHTML = '×';
                    closeBtn.className = 'close-menu';
                    closeBtn.style.cssText = `
                        position: absolute;
                        top: 2rem;
                        right: 2rem;
                        background: none;
                        border: none;
                        color: var(--c-gold);
                        font-size: 2rem;
                        cursor: pointer;
                        z-index: 1000;
                    `;
                    closeBtn.addEventListener('click', () => {
                        navOverlay.classList.remove('active');
                        menuBtn.classList.remove('active');
                        document.body.style.overflow = 'auto';
                    });
                    navOverlay.appendChild(closeBtn);
                }
            } else {
                document.body.style.overflow = 'auto';
            }
        });
        
        // Close menu when clicking on links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navOverlay.classList.remove('active');
                menuBtn.classList.remove('active');
                document.body.style.overflow = 'auto';
            });
        });
    }

    // Header Scroll Effect with responsive behavior
    const header = document.querySelector('.header');
    let lastScrollY = window.scrollY;
    
    window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;
        
        if (currentScrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Hide header on scroll down (mobile only)
        if (isMobile() && currentScrollY > lastScrollY && currentScrollY > 100) {
            header.style.transform = 'translateY(-100%)';
        } else {
            header.style.transform = 'translateY(0)';
        }
        
        lastScrollY = currentScrollY;
    });

    // Responsive image loading
    const loadResponsiveImages = () => {
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            if (img.src.includes('images.unsplash.com')) {
                const width = img.clientWidth || img.parentElement.clientWidth;
                const pixelRatio = window.devicePixelRatio || 1;
                const optimalWidth = Math.min(width * pixelRatio, 2000);
                
                // Update URL with optimal size
                const url = new URL(img.src);
                url.searchParams.set('w', optimalWidth);
                url.searchParams.set('q', Math.min(pixelRatio * 80, 95));
                img.src = url.toString();
            }
        });
    };

    // Load responsive images on resize and load
    window.addEventListener('load', loadResponsiveImages);
    window.addEventListener('resize', debounce(loadResponsiveImages, 250));

    // Form validation with responsive feedback
    const form = document.getElementById('consultation-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Simple validation
            const formData = new FormData(form);
            const requiredFields = ['name', 'company', 'email'];
            let isValid = true;
            
            requiredFields.forEach(field => {
                const input = form.querySelector(`[name="${field}"]`);
                if (!input.value.trim()) {
                    input.style.borderBottomColor = 'red';
                    isValid = false;
                } else {
                    input.style.borderBottomColor = 'var(--c-gold)';
                }
            });
            
            if (isValid) {
                // Show success message
                const submitBtn = form.querySelector('.btn-submit');
                const originalText = submitBtn.innerHTML;
                submitBtn.innerHTML = '✓ Sent Successfully';
                submitBtn.style.color = 'var(--c-gold)';
                
                setTimeout(() => {
                    submitBtn.innerHTML = originalText;
                    submitBtn.style.color = '';
                    form.reset();
                }, 3000);
            }
        });
    }

    // Smooth scroll behavior for all browsers
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offset = isMobile() ? 60 : 90;
                const targetPosition = target.offsetTop - offset;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Gallery touch interactions for mobile
    const galleryItems = document.querySelectorAll('.gallery-item');
    galleryItems.forEach(item => {
        item.addEventListener('touchstart', () => {
            item.classList.add('touch-active');
        });
        
        item.addEventListener('touchend', () => {
            setTimeout(() => {
                item.classList.remove('touch-active');
            }, 300);
        });
    });

    // Performance optimization: Lazy load images
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src || img.src;
                    img.classList.remove('lazy');
                    observer.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
});

// Utility function for debouncing
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function renderWebsite(data) {
    renderHero(data.hero);
    renderMetrics(data.leadership.stats); // Using leadership stats as global metrics
    renderAbout(data.about);
    renderVision(data.vision);
    renderServices(data.services);
    renderProjects(data.projects);
    renderLeadership(data.leadership); // Only cards
    renderWhyDnb(data.whyDnb);
    renderContact(data.cta);
    renderFooter(data.footer);
}

function renderHero(hero) {
    const container = document.getElementById('hero-content');
    if (!container) return;

    // Use the title and subtitle from JSON
    container.innerHTML = `
        <h1 class="hero-title fade-up">${hero.title}</h1>
        <p class="hero-subtitle fade-up" style="animation-delay: 0.2s">${hero.subtitle}</p>
        <div class="hero-btns fade-up" style="animation-delay: 0.4s">
            <a href="#contact" class="btn-submit" style="border: 1px solid var(--c-gold); padding: 1rem 2rem; display: inline-flex;">${hero.ctaPrimary}</a>
        </div>
    `;
}

function renderMetrics(stats) {
    const grid = document.getElementById('metrics-grid');
    if (!grid || !stats) return;

    // Parse stats like "40+ Years" -> "40+" and "Years"
    // Assuming simple string format, we'll just display them.
    // Ideally, update data.json to have value/label split.
    // For now, regex split or manual.
    
    grid.innerHTML = stats.map(stat => {
        // Simple heuristic: First number part is value, rest is label
        const match = stat.match(/^([\d\+\.\,]+)\s*(.*)$/);
        const value = match ? match[1] : '';
        const label = match ? match[2] : stat;

        return `
            <div class="metric-item">
                <span class="metric-value">${value || 'DNB'}</span>
                <span class="metric-label">${label}</span>
            </div>
        `;
    }).join('');
}

function renderAbout(about) {
    const content = document.getElementById('about-content');
    if (!content) return;

    const bulletsHtml = about.bullets.map(b => `<li style="margin-bottom: 0.5rem; color: var(--text-muted);">— ${b}</li>`).join('');

    content.innerHTML = `
        <p class="about-lead">${about.description}</p>
        <ul class="about-list">
            ${bulletsHtml}
        </ul>
    `;
}

function renderVision(vision) {
    const grid = document.getElementById('vision-grid');
    if (!grid) return;

    grid.innerHTML = vision.items.map(item => `
        <div class="grid-item">
            <div class="vision-title">${item.title}</div>
            <p style="font-size: 0.9rem;">${item.text || item.list.join(', ')}</p>
        </div>
    `).join('');
}

function renderServices(services) {
    const stack = document.getElementById('services-stack');
    if (!stack) return;

    stack.innerHTML = services.items.map((service, index) => `
        <div class="service-card">
            <div>
                <span class="service-num">0${index + 1}</span>
                <h3 class="service-title">${service.title}</h3>
                <p style="margin-bottom: 1.5rem;">${service.description}</p>
            </div>
            <ul class="service-list">
                ${service.bullets.map(b => `<li>${b}</li>`).join('')}
            </ul>
        </div>
    `).join('');
}

function renderProjects(projects) {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;

    grid.innerHTML = projects.items.map(p => `
        <div class="gallery-item">
            <img src="${p.image}" alt="${p.name}" class="gallery-img">
            <div class="gallery-overlay">
                <div class="gallery-meta">${p.type}</div>
                <div class="gallery-title">${p.name}</div>
                <div style="font-size: 0.8rem; opacity: 0.8; margin-top: 0.5rem;">${p.location}</div>
            </div>
        </div>
    `).join('');
}

function renderLeadership(leadership) {
    const grid = document.getElementById('leadership-grid');
    if (!grid) return;

    grid.innerHTML = leadership.cards.map(card => `
        <div class="leader-card">
            <img src="${card.image}" alt="${card.name}" class="leader-img">
            <div class="leader-info">
                <h3>${card.name}</h3>
                <span class="leader-role">${card.title}</span>
                <p class="leader-bio">${card.summary}</p>
            </div>
        </div>
    `).join('');
}

function renderWhyDnb(why) {
    const content = document.getElementById('why-dnb-content');
    if (!content) return;

    content.innerHTML = `
        <p style="font-size: 1.25rem; margin-bottom: 2rem; color: var(--c-white);">${why.visualText}</p>
        <ul style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            ${why.bullets.map(b => `<li style="color: var(--text-muted); display: flex; gap: 10px;"><span style="color: var(--c-gold);">✓</span> ${b}</li>`).join('')}
        </ul>
    `;
}

function renderContact(cta) {
    const text = document.getElementById('cta-text');
    if (!text) return;

    text.innerHTML = `
        <h2 style="margin-bottom: 1rem;">${cta.headline}</h2>
        <p>${cta.subtext}</p>
        <div style="margin-top: 2rem;">
            <div style="font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-muted); margin-bottom: 0.5rem;">Email Us</div>
            <a href="mailto:info@dnb-hospitality.com" style="font-size: 1.25rem; color: var(--c-gold);">info@dnb-hospitality.com</a>
        </div>
    `;
}

function renderFooter(footer) {
    const grid = document.getElementById('footer-content');
    const bottom = document.getElementById('footer-bottom');
    if (!grid) return;

    // Get current year for copyright
    const currentYear = new Date().getFullYear();

    grid.innerHTML = footer.columns.map(col => `
        <div>
            <h4>${col.title}</h4>
            <ul>
                ${col.content ? col.content.map(c => `<li>${c}</li>`).join('') : ''}
                ${col.links ? col.links.map(l => `<li><a href="${l.url}">${l.label}</a></li>`).join('') : ''}
            </ul>
        </div>
    `).join('');

    if (bottom) {
        const currentYear = new Date().getFullYear();
        bottom.innerHTML = `
            <span>© ${currentYear} DNB Hospitality & Facility Management. All rights reserved.</span>
            <div style="display: flex; gap: 1.5rem;">
                ${footer.links.map(l => `<a href="#">${l}</a>`).join('')}
            </div>
        `;
    }
}
