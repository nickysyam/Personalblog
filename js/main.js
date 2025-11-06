// DOM Elements
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const filterBtns = document.querySelectorAll('.filter-btn');
const portfolioGrid = document.getElementById('portfolioGrid');
const blogGrid = document.getElementById('blogGrid');
const modal = document.getElementById('postModal');
const modalTitle = document.querySelector('.modal-title');
const modalCategory = document.querySelector('.modal-category');
const modalLanguage = document.querySelector('.modal-language');
const modalBody = document.querySelector('.modal-body');
const closeModal = document.querySelector('.close-modal');
const contactForm = document.getElementById('contactForm');
// Dark Mode Functionality
const initDarkMode = () => {
    // Check for saved theme preference or default to light mode
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
    
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeIcon(theme);
};

const toggleDarkMode = () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
    
    // Add transition effect
    document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
    
    // Show notification
    showNotification(`Switched to ${newTheme} mode`);
};

const updateThemeIcon = (theme) => {
    // The icon is handled by CSS pseudo-elements
    console.log(`Theme updated to: ${theme}`);
};

// Theme toggle event listener
themeToggle.addEventListener('click', toggleDarkMode);

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
        const newTheme = e.matches ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        updateThemeIcon(newTheme);
    }
});

// Initialize dark mode on page load
initDarkMode();

// Mobile Navigation Toggle
menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
    });
});

// Initialize Portfolio and Blog
document.addEventListener('DOMContentLoaded', () => {
    loadPortfolioItems();
    loadBlogItems();
});

// Load Portfolio Items
function loadPortfolioItems() {
    portfolioGrid.innerHTML = '';
    portfolioData.forEach(item => {
        const portfolioItem = document.createElement('div');
        portfolioItem.className = 'portfolio-item';
        portfolioItem.setAttribute('data-category', item.category);
        
        portfolioItem.innerHTML = `
            <div class="portfolio-content">
                <span class="portfolio-category">${getCategoryName(item.category)}</span>
                <h3 class="portfolio-title">${item.title}</h3>
                <p class="portfolio-summary">${item.summary}</p>
                <div class="portfolio-meta">
                    <span class="language-tag">${item.language}</span>
                    <a href="#" class="read-more" data-post="${item.id}">Read More <i class="fas fa-arrow-right"></i></a>
                </div>
            </div>
        `;
        
        portfolioGrid.appendChild(portfolioItem);
    });
    
    // Add event listeners to new read-more links
    addReadMoreListeners();
}

// Load Blog Items
async function loadBlogItems() {
    const blogData = await loadBlogData();
    blogGrid.innerHTML = '';
    
    blogData.forEach(item => {
        const blogCard = document.createElement('div');
        blogCard.className = 'blog-card';
        
        // Tambahkan badge untuk featured posts
        const featuredBadge = item.featured ? '<span class="featured-badge">Featured</span>' : '';
        
        blogCard.innerHTML = `
            <div class="blog-img">
                <i class="fas ${item.icon}"></i>
                ${featuredBadge}
            </div>
            <div class="blog-content">
                <p class="blog-date">${item.date} • ${item.readTime}</p>
                <h3 class="blog-title">${item.title}</h3>
                <p class="blog-excerpt">${item.excerpt}</p>
                <div class="blog-tags">
                    ${item.tags.slice(0, 3).map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
                <a href="#" class="read-more" data-post="${item.id}">Read More <i class="fas fa-arrow-right"></i></a>
            </div>
        `;
        
        blogGrid.appendChild(blogCard);
    });
    
    addReadMoreListeners();
}

// Load Blog Data from JSON
async function loadBlogData() {
    try {
        const response = await fetch('data/blog-posts.json');
        const data = await response.json();
        return data.blogPosts;
    } catch (error) {
        console.error('Error loading blog data:', error);
        return [];
    }
}

// Get Category Display Name
function getCategoryName(category) {
    const categoryNames = {
        'stem': 'STEM & Technology',
        'education': 'Education & Data Literacy',
        'creative': 'Creative Writing'
    };
    return categoryNames[category] || category;
}

// Portfolio Filter
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all buttons
        filterBtns.forEach(btn => btn.classList.remove('active'));
        // Add active class to clicked button
        btn.classList.add('active');
        
        const filter = btn.getAttribute('data-filter');
        
        document.querySelectorAll('.portfolio-item').forEach(item => {
            if (filter === 'all' || item.getAttribute('data-category') === filter) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    });
});

// Add Read More Listeners
function addReadMoreListeners() {
    document.querySelectorAll('.read-more').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const postId = link.getAttribute('data-post');
            openModal(postId);
        });
    });
}

// Open Modal
async function openModal(postId) {
    const blogData = await loadBlogData();
    let post = blogData.find(p => p.id === postId);
    
    if (!post) {
        // Coba di portfolio data jika tidak ditemukan di blog
        post = portfolioData.find(p => p.id === postId);
    }
    
    if (post) {
        modalTitle.textContent = post.title;
        modalCategory.textContent = post.category ? getCategoryName(post.category) : 'Blog';
        modalLanguage.textContent = post.language || 'English';
        
        // Render content dari struktur JSON
        if (post.content && post.content.sections) {
            let contentHTML = `
                <p><strong>${post.date}</strong> • ${post.readTime}</p>
                <p>${post.content.introduction}</p>
            `;
            
            post.content.sections.forEach(section => {
                contentHTML += `
                    <h3>${section.heading}</h3>
                    <p>${section.content}</p>
                    <ul>
                        ${section.points.map(point => `<li>${point}</li>`).join('')}
                    </ul>
                `;
            });
            
            contentHTML += `<p><strong>${post.content.conclusion}</strong></p>`;
            
            // Tambahkan tags jika ada
            if (post.tags) {
                contentHTML += `
                    <div class="post-tags">
                        <strong>Tags:</strong> ${post.tags.map(tag => `<span class="tag">${tag}</span>`).join(' ')}
                    </div>
                `;
            }
            
            modalBody.innerHTML = contentHTML;
        } else {
            // Fallback ke content string jika ada
            modalBody.innerHTML = post.content || 'Content not available.';
        }
        
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

// Close Modal
closeModal.addEventListener('click', () => {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// Contact Form Submission
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Get form values
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const message = document.getElementById('message').value;
    
    // Here you would normally send the form data to a server
    // For this demo, we'll just show a success message
    showNotification(`Thank you, ${name}! Your message has been sent. I'll get back to you at ${email} soon.`);
    
    // Reset form
    contactForm.reset();
});

// Show Notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove notification after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 5000);
}

// Smooth Scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            window.scrollTo({
                top: target.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});

// Header Scroll Effect
window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (window.scrollY > 100) {
        header.style.boxShadow = '0 2px 15px rgba(0, 0, 0, 0.1)';
    } else {
        header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    }
});

// Active Navigation Highlight
window.addEventListener('scroll', () => {
    let current = '';
    const sections = document.querySelectorAll('section');
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (scrollY >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').slice(1) === current) {
            link.classList.add('active');
        }
    });
});

// Performance optimization: Debounce scroll events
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

// Apply debounce to scroll events
window.addEventListener('scroll', debounce(() => {
    // Scroll-related functions here
}, 100));

// Keyboard shortcut for dark mode (Ctrl/Cmd + Shift + D)
document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        toggleDarkMode();
    }
});
// Mobile Navigation Toggle
menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
    });
});

// Initialize Portfolio and Blog
document.addEventListener('DOMContentLoaded', () => {
    loadPortfolioItems();
    loadBlogItems();
});

// Load Portfolio Items
function loadPortfolioItems() {
    portfolioGrid.innerHTML = '';
    portfolioData.forEach(item => {
        const portfolioItem = document.createElement('div');
        portfolioItem.className = 'portfolio-item';
        portfolioItem.setAttribute('data-category', item.category);
        
        portfolioItem.innerHTML = `
            <div class="portfolio-content">
                <span class="portfolio-category">${getCategoryName(item.category)}</span>
                <h3 class="portfolio-title">${item.title}</h3>
                <p class="portfolio-summary">${item.summary}</p>
                <div class="portfolio-meta">
                    <span class="language-tag">${item.language}</span>
                    <a href="#" class="read-more" data-post="${item.id}">Read More <i class="fas fa-arrow-right"></i></a>
                </div>
            </div>
        `;
        
        portfolioGrid.appendChild(portfolioItem);
    });
    
    // Add event listeners to new read-more links
    addReadMoreListeners();
}

// Load Blog Items
function loadBlogItems() {
    blogGrid.innerHTML = '';
    blogData.forEach(item => {
        const blogCard = document.createElement('div');
        blogCard.className = 'blog-card';
        
        blogCard.innerHTML = `
            <div class="blog-img">
                <i class="fas ${item.icon}"></i>
            </div>
            <div class="blog-content">
                <p class="blog-date">${item.date}</p>
                <h3 class="blog-title">${item.title}</h3>
                <p class="blog-excerpt">${item.excerpt}</p>
                <a href="#" class="read-more" data-post="${item.id}">Read More <i class="fas fa-arrow-right"></i></a>
            </div>
        `;
        
        blogGrid.appendChild(blogCard);
    });
    
    // Add event listeners to new read-more links
    addReadMoreListeners();
}

// Get Category Display Name
function getCategoryName(category) {
    const categoryNames = {
        'stem': 'STEM & Technology',
        'education': 'Education & Data Literacy',
        'creative': 'Creative Writing'
    };
    return categoryNames[category] || category;
}

// Portfolio Filter
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all buttons
        filterBtns.forEach(btn => btn.classList.remove('active'));
        // Add active class to clicked button
        btn.classList.add('active');
        
        const filter = btn.getAttribute('data-filter');
        
        document.querySelectorAll('.portfolio-item').forEach(item => {
            if (filter === 'all' || item.getAttribute('data-category') === filter) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    });
});

// Add Read More Listeners
function addReadMoreListeners() {
    document.querySelectorAll('.read-more').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const postId = link.getAttribute('data-post');
            openModal(postId);
        });
    });
}

// Open Modal
function openModal(postId) {
    // Find content from portfolio or blog data
    let post = portfolioData.find(p => p.id === postId);
    if (!post) {
        post = blogData.find(b => b.id === postId);
    }
    
    if (post) {
        modalTitle.textContent = post.title;
        modalCategory.textContent = post.category ? getCategoryName(post.category) : 'Blog';
        modalLanguage.textContent = post.language || 'English';
        modalBody.innerHTML = post.content;
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

// Close Modal
closeModal.addEventListener('click', () => {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// Contact Form Submission
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Get form values
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const message = document.getElementById('message').value;
    
    // Here you would normally send the form data to a server
    // For this demo, we'll just show a success message
    showNotification(`Thank you, ${name}! Your message has been sent. I'll get back to you at ${email} soon.`);
    
    // Reset form
    contactForm.reset();
});

// Show Notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: var(--primary-color);
        color: white;
        padding: 15px 20px;
        border-radius: 5px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    
    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Remove notification after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 5000);
}

// Smooth Scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            window.scrollTo({
                top: target.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});

// Header Scroll Effect
window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (window.scrollY > 100) {
        header.style.boxShadow = '0 2px 15px rgba(0, 0, 0, 0.1)';
    } else {
        header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    }
});

// Active Navigation Highlight
window.addEventListener('scroll', () => {
    let current = '';
    const sections = document.querySelectorAll('section');
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (scrollY >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').slice(1) === current) {
            link.classList.add('active');
        }
    });
});

// Lazy Loading for Images (if needed)
function lazyLoadImages() {
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                imageObserver.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}

// Initialize lazy loading
lazyLoadImages();

// Performance optimization: Debounce scroll events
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

// Apply debounce to scroll events
window.addEventListener('scroll', debounce(() => {
    // Scroll-related functions here
}, 100));
// Tambahkan ke main.js untuk PWA features
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Install prompt for PWA
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    
    // Show install button
    const installButton = document.createElement('button');
    installButton.textContent = 'Install App';
    installButton.className = 'install-btn';
    document.body.appendChild(installButton);
    
    installButton.addEventListener('click', () => {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('User accepted the A2HS prompt');
            } else {
                console.log('User dismissed the A2HS prompt');
            }
            deferredPrompt = null;
            document.body.removeChild(installButton);
        });
    });
});