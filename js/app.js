/**
 * NexusDummy Main Script
 * Combined to ensure compatibility with file:// protocol (no ES modules needed)
 */

/* ===========================
   PARTICLE BACKGROUND
   =========================== */
class ParticleNetwork {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return; // Guard clause
        this.ctx = this.canvas.getContext('2d');
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.particles = [];
        this.mouse = { x: null, y: null };
        
        this.isSnowing = false;
        
        this.init();
        this.animate();
        this.addEventListeners();
    }
    
    toggleMode(isSnowing) {
        this.isSnowing = isSnowing;
        this.createParticles(); // Re-create with new settings
    }

    init() {
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.createParticles();
    }

    createParticles() {
        this.particles = [];
        // Responsive particle count
        const particleCount = Math.floor((this.width * this.height) / 15000); 
        
        for (let i = 0; i < particleCount; i++) {
            if (this.isSnowing) {
                this.particles.push({
                    x: Math.random() * this.width,
                    y: Math.random() * this.height,
                    vx: (Math.random() - 0.5) * 0.5,
                    vy: Math.random() * 1.5 + 0.5, // Faster snow fall again
                    size: Math.random() * 3 + 2,
                    color: 'rgba(255, 255, 255, 0.8)'
                });
            } else {
                // Network particles
                this.particles.push({
                    x: Math.random() * this.width,
                    y: Math.random() * this.height,
                    vx: (Math.random() - 0.5) * 0.5,
                    vy: (Math.random() - 0.5) * 0.5,
                    size: Math.random() * 2 + 1,
                    color: 'rgba(255, 255, 255, 0.3)'
                });
            }
        }
    }

    addEventListeners() {
        window.addEventListener('resize', () => {
            this.width = window.innerWidth;
            this.height = window.innerHeight;
            this.init();
        });

        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
        
        window.addEventListener('mouseout', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Update and draw particles
        this.particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;

            // Bounce off edges (or wrap for snow)
            if (this.isSnowing) {
                if (p.y > this.height) {
                    p.y = -10;
                    p.x = Math.random() * this.width;
                }
                if (p.x > this.width) p.x = 0;
                if (p.x < 0) p.x = this.width;
            } else {
                if (p.x < 0 || p.x > this.width) p.vx *= -1;
                if (p.y < 0 || p.y > this.height) p.vy *= -1;
            }

            // Draw particle
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color || 'rgba(255, 255, 255, 0.3)';
            this.ctx.fill();
            
            // Mouse Interaction Logic
            let distanceToMouse = Infinity;
            if (this.mouse.x != null) {
                let dx = this.mouse.x - p.x;
                let dy = this.mouse.y - p.y;
                distanceToMouse = Math.sqrt(dx*dx + dy*dy);
                
                // Connect to mouse
                if (distanceToMouse < 150) {
                    this.ctx.beginPath();
                    if (this.isSnowing) {
                        this.ctx.strokeStyle = `rgba(0, 255, 128, ${1 - distanceToMouse/150})`; // Brighter festive green for mouse
                    } else {
                        this.ctx.strokeStyle = `rgba(0, 242, 255, ${1 - distanceToMouse/150})`;
                    }
                    this.ctx.lineWidth = 1;
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(this.mouse.x, this.mouse.y);
                    this.ctx.stroke();
                }
            }

            // Connect nearby particles
            this.particles.forEach(p2 => {
                let dx = p.x - p2.x;
                let dy = p.y - p2.y;
                if (Math.abs(dx) > 100 || Math.abs(dy) > 100) return;

                let distance = Math.sqrt(dx*dx + dy*dy);
                const connectionDistance = 60;

                if (distance < connectionDistance) {
                    this.ctx.beginPath();
                    if (this.isSnowing) {
                        this.ctx.strokeStyle = `rgba(0, 100, 0, ${0.3 * (1 - distance/connectionDistance)})`; // Faint snow green
                        this.ctx.lineWidth = 0.5;
                    } else {
                        this.ctx.strokeStyle = `rgba(100, 100, 255, ${0.1 * (1 - distance/connectionDistance)})`;
                        this.ctx.lineWidth = 0.5;
                    }
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.stroke();
                }
            });
        });
    }
}

/* ===========================
   COMPONENTS (METRICS & FAQ)
   =========================== */
function initComponents() {
    initMetrics();
    initFAQ();
    initTestimonials();
}

function initMetrics() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counters = entry.target.querySelectorAll('.metric-value');
                counters.forEach(counter => {
                    const target = parseFloat(counter.getAttribute('data-target'));
                    animateValue(counter, 0, target, 2000);
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    const grid = document.querySelector('#metrics-grid');
    if (grid) observer.observe(grid);
}

function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentVal = (easeOutQuart * (end - start) + start);
        
        if (end % 1 !== 0) {
             obj.innerHTML = currentVal.toFixed(1);
        } else {
            obj.innerHTML = Math.floor(currentVal);
        }

        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
             obj.innerHTML = end; // Snap to final
        }
    };
    window.requestAnimationFrame(step);
}

function initFAQ() {
    const questions = document.querySelectorAll('.faq-question');
    questions.forEach(q => {
        q.addEventListener('click', () => {
            const item = q.parentElement;
            item.classList.toggle('active');
            const span = q.querySelector('span');
            // Assuming the span exists and contains the + or -
            if(span) span.textContent = item.classList.contains('active') ? '-' : '+';
        });
    });
}

function initTestimonials() {
    const track = document.querySelector('.carousel-track');
    const container = document.querySelector('.carousel-container');
    if (!track || !container) return;
    
    let slides = Array.from(track.children);
    let currentIndex = 1; // Start at index 1 so 0 is left, 2 is right (given 3-up view)

    function updateCarousel() {
        if (slides.length === 0) return;
        
        const cardWidth = slides[0].getBoundingClientRect().width;
        // Check computed style for gap if we had one, but we set gap:0 in CSS.
        // If we add gap later, we need to include it here. 
        // For now, width is enough as margins are 0.
        
        const containerWidth = container.clientWidth;
        
        // Calculate offset to center the target slide
        // Center of container = containerWidth / 2
        // Center of slide = cardWidth / 2
        // We want the left edge of the slide to be at: (containerWidth / 2) - (cardWidth / 2)
        // This is the "target position" for the active slide.
        // The slide is currently at: index * cardWidth (relative to track start)
        // So we need to shift the track left by: (index * cardWidth) - targetPosition
        
        const targetPosition = (containerWidth / 2) - (cardWidth / 2);
        const currentPosition = currentIndex * cardWidth;
        const offset = targetPosition - currentPosition;

        track.style.transform = `translateX(${offset}px)`;

        // Update classes
        slides.forEach((slide, i) => {
            slide.classList.remove('active');
            if (i === currentIndex) {
                slide.classList.add('active');
            }
        });
    }

    // Click to rotate
    slides.forEach((slide, index) => {
        slide.addEventListener('click', () => {
             currentIndex = index;
             updateCarousel();
             resetInterval();
        });
    });

    // Auto rotate
    let intervalId;
    function startInterval() {
        intervalId = setInterval(() => {
            currentIndex = (currentIndex + 1) % slides.length;
            updateCarousel();
        }, 3000);
    }
    
    function resetInterval() {
        clearInterval(intervalId);
        startInterval();
    }

    // Init
    updateCarousel();
    startInterval();
    
    // Handle Window Resize
    window.addEventListener('resize', updateCarousel);
}

/* ===========================
   MAIN INIT
   =========================== */
document.addEventListener('DOMContentLoaded', () => {
    // 1. Init Background
    const particles = new ParticleNetwork('canvas-bg');

    // Toggle Christmas Mode
    const toggleBtn = document.getElementById('christmas-toggle');
    if(toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('christmas-mode');
            const isChristmas = document.body.classList.contains('christmas-mode');
            particles.toggleMode(isChristmas);
            toggleBtn.textContent = isChristmas ? '🎅' : '🎄';
        });
    }

    // 2. Init Components
    initComponents();

    // 3. Scroll Observer for Section Fade-ins
    const sections = document.querySelectorAll('section');
    
    // Fallback: If IntersectionObserver fails or JS is slow, 
    // we want content to be visible. But assuming modern browsers:
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1 });

    sections.forEach(section => {
        observer.observe(section);
    });

    // 4. Smooth Scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if(target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
});
