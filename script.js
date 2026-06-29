/* ==========================================================================
   Deepika R's Premium Portfolio JavaScript
   Contains: Theme Switcher, Custom Cursor, Particle Engine, Typing Animation,
   Statistics Counter, Intersection Observers, Skill Filters & Form Handler.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize all features
  initTheme();
  initCustomCursor();
  initParticleSystem();
  initTypingAnimation();
  initScrollEffects();
  initSkillsFilter();
});

/* ==========================================================================
   1. Dark & Light Theme Management
   ========================================================================== */
function initTheme() {
  const themeToggle = document.getElementById('themeToggle');
  const icon = themeToggle.querySelector('i');
  
  // Check local storage or system preference
  const savedTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  if (savedTheme === 'light' || (!savedTheme && !systemPrefersDark)) {
    document.body.classList.remove('dark-theme');
    document.body.classList.add('light-theme');
    icon.className = 'fa-solid fa-sun';
  } else {
    document.body.classList.remove('light-theme');
    document.body.classList.add('dark-theme');
    icon.className = 'fa-solid fa-moon';
  }

  // Toggle Theme on Click
  themeToggle.addEventListener('click', () => {
    if (document.body.classList.contains('dark-theme')) {
      document.body.classList.replace('dark-theme', 'light-theme');
      icon.className = 'fa-solid fa-sun';
      localStorage.setItem('theme', 'light');
    } else {
      document.body.classList.replace('light-theme', 'dark-theme');
      icon.className = 'fa-solid fa-moon';
      localStorage.setItem('theme', 'dark');
    }
  });
}

/* ==========================================================================
   2. Custom Interactive Cursor
   ========================================================================== */
function initCustomCursor() {
  const dot = document.getElementById('cursorDot');
  const outline = document.getElementById('cursorOutline');
  
  if (!dot || !outline) return;

  let mouseX = 0;
  let mouseY = 0;
  let outlineX = 0;
  let outlineY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Position dot immediately
    dot.style.left = mouseX + 'px';
    dot.style.top = mouseY + 'px';
  });

  // Smooth out cursor outline with requestAnimationFrame (Lerp animation)
  function animateOutline() {
    const ease = 0.15; // Delay effect factor
    
    outlineX += (mouseX - outlineX) * ease;
    outlineY += (mouseY - outlineY) * ease;
    
    outline.style.left = outlineX + 'px';
    outline.style.top = outlineY + 'px';
    
    requestAnimationFrame(animateOutline);
  }
  animateOutline();

  // Hide cursor when leaving the window
  document.addEventListener('mouseleave', () => {
    dot.style.opacity = '0';
    outline.style.opacity = '0';
  });

  document.addEventListener('mouseenter', () => {
    dot.style.opacity = '1';
    outline.style.opacity = '1';
  });

  // Grow cursor outline when hovering over interactive elements
  const interactives = document.querySelectorAll('a, button, input, textarea, .filter-btn, .project-card');
  interactives.forEach(el => {
    el.addEventListener('mouseenter', () => {
      outline.style.width = '60px';
      outline.style.height = '60px';
      outline.style.borderColor = 'var(--primary)';
      outline.style.backgroundColor = 'rgba(99, 102, 241, 0.05)';
      dot.style.transform = 'translate(-50%, -50%) scale(1.5)';
    });

    el.addEventListener('mouseleave', () => {
      outline.style.width = '40px';
      outline.style.height = '40px';
      outline.style.borderColor = 'var(--secondary)';
      outline.style.backgroundColor = 'transparent';
      dot.style.transform = 'translate(-50%, -50%) scale(1)';
    });
  });
}

/* ==========================================================================
   3. Canvas Background Particle Engine
   ========================================================================== */
function initParticleSystem() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  let particlesArray = [];
  const maxParticles = 60;
  
  // Track window resizing
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 1;
      this.speedX = Math.random() * 0.4 - 0.2;
      this.speedY = Math.random() * 0.4 - 0.2;
    }
    
    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      // Wrap-around screen bounds
      if (this.x > canvas.width) this.x = 0;
      if (this.x < 0) this.x = canvas.width;
      if (this.y > canvas.height) this.y = 0;
      if (this.y < 0) this.y = canvas.height;
    }

    draw() {
      // Set particle color matching dark/light mode
      const color = document.body.classList.contains('dark-theme') 
        ? 'rgba(255, 255, 255, 0.2)' 
        : 'rgba(99, 102, 241, 0.15)';
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Populate particles
  for (let i = 0; i < maxParticles; i++) {
    particlesArray.push(new Particle());
  }

  // Connect particles drawing web lines
  function connect() {
    let opacityValue = 1;
    const distanceThreshold = 120;
    
    for (let a = 0; a < particlesArray.length; a++) {
      for (let b = a; b < particlesArray.length; b++) {
        let dx = particlesArray[a].x - particlesArray[b].x;
        let dy = particlesArray[a].y - particlesArray[b].y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < distanceThreshold) {
          opacityValue = 1 - (distance / distanceThreshold);
          const lineAlpha = opacityValue * 0.12;
          const lineColor = document.body.classList.contains('dark-theme')
            ? `rgba(255, 255, 255, ${lineAlpha})`
            : `rgba(99, 102, 241, ${lineAlpha})`;
            
          ctx.strokeStyle = lineColor;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
          ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
          ctx.stroke();
        }
      }
    }
  }

  // Animation cycle
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particlesArray.length; i++) {
      particlesArray[i].update();
      particlesArray[i].draw();
    }
    connect();
    requestAnimationFrame(animate);
  }
  animate();
}

/* ==========================================================================
   4. Typing and Deleting Animation Loop
   ========================================================================== */
function initTypingAnimation() {
  const element = document.getElementById('typingText');
  if (!element) return;
  
  const words = ["Full Stack Developer", "BCA Graduate", "Problem Solver"];
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingSpeed = 100;

  function type() {
    const currentWord = words[wordIndex];
    
    if (isDeleting) {
      // Remove character
      element.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
      typingSpeed = 50; // deletion is faster
    } else {
      // Add character
      element.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
      typingSpeed = 120; // typing speed
    }

    // Switch logic
    if (!isDeleting && charIndex === currentWord.length) {
      // Pause at full word
      typingSpeed = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      typingSpeed = 500; // brief pause before typing next
    }

    setTimeout(type, typingSpeed);
  }
  
  // Start loop
  setTimeout(type, 1000);
}

/* ==========================================================================
   5. Dynamic Scroll Indicators & Scroll Reveal Observers
   ========================================================================== */
function initScrollEffects() {
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const scrollToTopBtn = document.getElementById('scrollToTop');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section');

  // Mobile Menu toggler setup
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navMenu');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('active');
    });

    // Close menu on navlink click
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });
  }

  // Scroll Progress and Sticky Nav state
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollTop / docHeight) * 100;
    
    if (scrollProgress) {
      scrollProgress.style.width = scrollPercent + '%';
    }

    // Sticky nav layout addition on scrolling down
    if (scrollTop > 50) {
      navbar.classList.add('nav-scrolled');
    } else {
      navbar.classList.remove('nav-scrolled');
    }

    // Scroll to Top visibility
    if (scrollTop > 500) {
      scrollToTopBtn.classList.add('visible');
    } else {
      scrollToTopBtn.classList.remove('visible');
    }

    // Dynamic Navigation Active Highlight matching section bounds
    let current = 'home';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (scrollTop >= (sectionTop - 150)) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });

  // Scroll to Top Click action
  if (scrollToTopBtn) {
    scrollToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // Intersection Observer for scroll fades (.scroll-reveal)
  const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // If it's a stats element, trigger numbers countdown
        if (entry.target.classList.contains('about-section')) {
          animateStats();
        }
        // If it's a skills section, trigger skill bars animate
        if (entry.target.classList.contains('skills-section')) {
          animateSkillBars();
        }
      }
    });
  };

  const revealObserver = new IntersectionObserver(revealCallback, {
    root: null,
    threshold: 0.15
  });

  document.querySelectorAll('.scroll-reveal').forEach(el => {
    revealObserver.observe(el);
  });
}

/* --- Stats counter animation helper --- */
let statsAnimated = false;
function animateStats() {
  if (statsAnimated) return;
  statsAnimated = true;
  
  const stats = document.querySelectorAll('.stat-number');
  stats.forEach(stat => {
    const target = parseFloat(stat.getAttribute('data-count'));
    const isFloat = target % 1 !== 0;
    const duration = 2000; // 2 seconds
    let startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const rate = Math.min(progress / duration, 1);
      
      // Eased counter
      const easeRate = 1 - Math.pow(1 - rate, 3); // cubic ease-out
      let currentVal = easeRate * target;

      if (isFloat) {
        stat.textContent = currentVal.toFixed(2);
      } else {
        stat.textContent = Math.floor(currentVal);
      }

      if (rate < 1) {
        requestAnimationFrame(step);
      } else {
        stat.textContent = isFloat ? target.toFixed(2) : target;
      }
    }
    requestAnimationFrame(step);
  });
}

/* --- Skill bars width loader --- */
let skillBarsAnimated = false;
function animateSkillBars() {
  if (skillBarsAnimated) return;
  skillBarsAnimated = true;
  
  const bars = document.querySelectorAll('.skill-progress-bar');
  bars.forEach(bar => {
    const width = bar.style.getPropertyValue('--width') || '0%';
    bar.style.width = width;
  });
}

/* ==========================================================================
   6. Skill Categories Filtering Tabs
   ========================================================================== */
function initSkillsFilter() {
  const filters = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.skill-card');

  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active tab states
      filters.forEach(f => f.classList.remove('active'));
      btn.classList.add('active');

      const filterVal = btn.getAttribute('data-filter');

      cards.forEach(card => {
        const category = card.getAttribute('data-category');
        
        if (filterVal === 'all' || category === filterVal) {
          card.style.opacity = '0';
          card.classList.remove('hidden');
          // Brief timeout to trigger fade-in transition
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(15px)';
          setTimeout(() => {
            card.classList.add('hidden');
          }, 300);
        }
      });
    });
  });
}

/* ==========================================================================
   7. Contact Form Handler (Mock API Submit)
   ========================================================================== */
function handleFormSubmit(event) {
  event.preventDefault();
  
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const subject = document.getElementById('subject').value.trim();
  const message = document.getElementById('message').value.trim();
  const alertBox = document.getElementById('formAlert');
  const submitBtn = document.querySelector('.btn-submit');
  const submitBtnText = submitBtn.querySelector('span');
  const submitBtnIcon = submitBtn.querySelector('i');

  if (!name || !email || !subject || !message) {
    showAlert(alertBox, 'Please complete all required fields.', 'error');
    return false;
  }

  // Update button state to loading
  submitBtn.disabled = true;
  submitBtnText.textContent = 'Sending Message...';
  submitBtnIcon.className = 'fa-solid fa-spinner fa-spin';

  // Mock API Server Post Timeout
  setTimeout(() => {
    submitBtn.disabled = false;
    submitBtnText.textContent = 'Send Message';
    submitBtnIcon.className = 'fa-solid fa-paper-plane';
    
    // Clear inputs on success
    document.getElementById('contactForm').reset();
    
    // Show success message
    showAlert(
      alertBox, 
      `Thank you, ${name}! Your message was successfully sent. I will contact you back shortly at ${email}.`, 
      'success'
    );
  }, 2000);

  return false;
}

function showAlert(box, msg, type) {
  box.textContent = msg;
  box.className = `form-alert ${type}`;
  
  // Auto-close alert after 6 seconds
  setTimeout(() => {
    box.style.display = 'none';
  }, 6000);
}
