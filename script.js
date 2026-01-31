// ===================================
// SPARK EFFECT
// ===================================

const sparkCanvas = document.getElementById('sparkCanvas');
if (sparkCanvas) {
  sparkCanvas.style.pointerEvents = 'none';
  const ctx = sparkCanvas.getContext('2d');
  let sparks = [];
  
  const config = { color: '#0F5', size: 17, radius: 67, count: 10, duration: 400 };
  
  function resize() {
    sparkCanvas.width = window.innerWidth;
    sparkCanvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);
  
  function draw(t) {
    ctx.clearRect(0, 0, sparkCanvas.width, sparkCanvas.height);
    sparks = sparks.filter(s => {
      const e = t - s.t;
      if (e >= config.duration) return false;
      const p = e / config.duration;
      const ease = p * (2 - p);
      const d = ease * config.radius;
      const len = config.size * (1 - ease);
      ctx.strokeStyle = config.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x + d * Math.cos(s.a), s.y + d * Math.sin(s.a));
      ctx.lineTo(s.x + (d + len) * Math.cos(s.a), s.y + (d + len) * Math.sin(s.a));
      ctx.stroke();
      return true;
    });
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  
  document.addEventListener('click', e => {
    const now = performance.now();
    for (let i = 0; i < config.count; i++) {
      sparks.push({ x: e.clientX, y: e.clientY, a: (2 * Math.PI * i) / config.count, t: now });
    }
  });
}

// ===================================
// THEME
// ===================================

let isDark = true;

function initTheme() {
  if (localStorage.getItem('theme') === 'light') {
    isDark = false;
    document.body.classList.add('light-mode');
  }
}

function toggleTheme() {
  isDark = !isDark;
  document.body.classList.toggle('light-mode', !isDark);
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

function initThemeBtn() {
  const btn = document.getElementById('globalThemeToggle');
  if (btn) btn.addEventListener('click', e => { e.stopPropagation(); toggleTheme(); });
}

// ===================================
// SPOTLIGHT PARTICLES
// ===================================

function createSpotlightParticles() {
  const container = document.querySelector('.spotlight-particles');
  if (!container) return;
  
  container.innerHTML = '';
  for (let i = 0; i < 30; i++) {
    const particle = document.createElement('div');
    particle.className = 'dust-particle';
    particle.style.left = `${20 + Math.random() * 60}%`;
    particle.style.top = `${Math.random() * 100}%`;
    particle.style.animationDelay = `${Math.random() * 8}s`;
    particle.style.animationDuration = `${6 + Math.random() * 4}s`;
    container.appendChild(particle);
  }
}

// ===================================
// RABBIT ANIMATION - SLOWER WITH PING-PONG
// ===================================

let rabbitAnimationId = null;
let rabbitFrameIndex = 0;
let rabbitDirection = 1;
const rabbitFrames = [3, 4, 5, 6, 7, 8, 9];
const rabbitFrameDelay = 200;

function initRabbit() {
  const rabbitImg = document.getElementById('rabbitSvg');
  if (rabbitImg) {
    rabbitImg.src = './rabbit/rabbit1.png';
  }
}

function startRabbitAnimation() {
  const rabbitImg = document.getElementById('rabbitSvg');
  if (!rabbitImg) return;
  
  stopRabbitAnimation();
  
  rabbitFrameIndex = 0;
  rabbitDirection = 1;
  let lastTime = 0;
  
  function animate(currentTime) {
    if (currentTime - lastTime >= rabbitFrameDelay) {
      rabbitImg.src = `./rabbit/rabbit${rabbitFrames[rabbitFrameIndex]}.png`;
      
      rabbitFrameIndex += rabbitDirection;
      
      if (rabbitFrameIndex >= rabbitFrames.length - 1) {
        rabbitFrameIndex = rabbitFrames.length - 1;
        rabbitDirection = -1;
      } else if (rabbitFrameIndex <= 0) {
        rabbitFrameIndex = 0;
        rabbitDirection = 1;
      }
      
      lastTime = currentTime;
    }
    rabbitAnimationId = requestAnimationFrame(animate);
  }
  
  rabbitAnimationId = requestAnimationFrame(animate);
}

function stopRabbitAnimation() {
  if (rabbitAnimationId) {
    cancelAnimationFrame(rabbitAnimationId);
    rabbitAnimationId = null;
  }
  
  const rabbitImg = document.getElementById('rabbitSvg');
  if (rabbitImg) {
    rabbitImg.src = './rabbit/rabbit1.png';
  }
  
  rabbitFrameIndex = 0;
  rabbitDirection = 1;
}

// ===================================
// CURTAIN - FIXED GLITCH ON HOVER OFF
// ===================================

let curtainOpen = false;
let curtainBusy = false;
let curtainAnimationId = null;
let mouseInStage = false;

function initCurtain() {
  const stage = document.querySelector('.theater-stage');
  const curtain = document.getElementById('mainCurtain');
  const char = document.querySelector('.character');
  const spot = document.querySelector('.spotlight');
  const beam = document.querySelector('.spotlight-beam');
  const particles = document.querySelector('.spotlight-particles');
  const btn = document.getElementById('enterBtn');
  
  if (!stage || !curtain) return;
  
  initRabbit();
  
  const allFrames = [3, 5, 6, 7, 8, 9, 10];
  allFrames.forEach(frame => {
    const img = new Image();
    img.src = `./curt/${frame}.png`;
  });
  
  [1, 3, 4, 5, 6, 7, 8, 9].forEach(frame => {
    const img = new Image();
    img.src = `./rabbit/rabbit${frame}.png`;
  });
  
  curtain.style.backgroundImage = "url('./curt/3.png')";
  createSpotlightParticles();
  
  function openCurtain() {
    if (curtainOpen || curtainBusy) return;
    curtainBusy = true;
    curtainOpen = true;
    
    if (curtainAnimationId) {
      cancelAnimationFrame(curtainAnimationId);
      curtainAnimationId = null;
    }
    
    const frames = [5, 6, 7, 8, 9, 10];
    let frameIndex = 0;
    let lastTime = 0;
    const frameDelay = 100;
    
    function animate(currentTime) {
      if (frameIndex >= frames.length) {
        curtainBusy = false;
        if (char) char.classList.add('visible');
        if (spot) spot.classList.add('visible');
        if (beam) beam.classList.add('visible');
        if (particles) particles.classList.add('visible');
        if (btn) {
          btn.classList.add('visible');
          btn.style.pointerEvents = 'auto';
        }
        
        startRabbitAnimation();
        curtainAnimationId = null;
        return;
      }
      
      if (currentTime - lastTime >= frameDelay) {
        curtain.style.backgroundImage = `url('./curt/${frames[frameIndex]}.png')`;
        frameIndex++;
        lastTime = currentTime;
      }
      
      curtainAnimationId = requestAnimationFrame(animate);
    }
    
    curtainAnimationId = requestAnimationFrame(animate);
  }
  
  function closeCurtain() {
    const intro = document.getElementById('intro');
    if (!intro?.classList.contains('active')) return;
    if (curtainBusy || !curtainOpen) return;
    if (mouseInStage) return; // Don't close if mouse is still in stage
    
    curtainBusy = true;
    
    if (curtainAnimationId) {
      cancelAnimationFrame(curtainAnimationId);
      curtainAnimationId = null;
    }
    
    stopRabbitAnimation();
    
    if (char) char.classList.remove('visible');
    if (spot) spot.classList.remove('visible');
    if (beam) beam.classList.remove('visible');
    if (particles) particles.classList.remove('visible');
    if (btn) {
      btn.classList.remove('visible');
      btn.style.pointerEvents = 'none';
    }
    
    const frames = [10, 9, 8, 7, 6, 5, 3];
    let frameIndex = 0;
    let lastTime = 0;
    const frameDelay = 80;
    
    function animate(currentTime) {
      if (frameIndex >= frames.length) {
        curtainOpen = false;
        curtainBusy = false;
        curtainAnimationId = null;
        return;
      }
      
      if (currentTime - lastTime >= frameDelay) {
        curtain.style.backgroundImage = `url('./curt/${frames[frameIndex]}.png')`;
        frameIndex++;
        lastTime = currentTime;
      }
      
      curtainAnimationId = requestAnimationFrame(animate);
    }
    
    curtainAnimationId = requestAnimationFrame(animate);
  }
  
  // Track mouse enter/leave on stage
  stage.addEventListener('mouseenter', () => {
    mouseInStage = true;
    openCurtain();
  });
  
  stage.addEventListener('mouseleave', (e) => {
    // Check if mouse actually left the stage (not just moved to a child element)
    const rect = stage.getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;
    
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      mouseInStage = false;
      // Small delay to prevent glitches
      setTimeout(() => {
        if (!mouseInStage) {
          closeCurtain();
        }
      }, 100);
    }
  });
  
  // Mobile: tap to open
  stage.addEventListener('touchstart', (e) => {
    if (e.target.closest('.pill-nav-container') || 
        e.target.closest('.theme-toggle') || 
        e.target.closest('.enter-btn')) {
      return;
    }
    
    if (!curtainOpen && !curtainBusy) {
      openCurtain();
    }
  }, { passive: true });
}

// ===================================
// SCENES - WITH SUBTLE QUICK FADE
// ===================================

let history = ['intro'];
let isTransitioning = false;

function showScene(id) {
  if (!id || isTransitioning) return;
  
  const currentScene = document.querySelector('.scene.active');
  const targetScene = document.getElementById(id);
  
  if (!targetScene) return;
  if (currentScene && currentScene.id === id) return;
  
  if (currentScene && typeof gsap !== 'undefined') {
    isTransitioning = true;
    
    gsap.to(currentScene, {
      opacity: 0.3,
      duration: 0.15,
      ease: 'power1.out',
      onComplete: () => {
        currentScene.classList.remove('active');
        gsap.set(currentScene, { opacity: 1 });
        
        targetScene.classList.add('active');
        
        gsap.fromTo(targetScene, 
          { opacity: 0.3 },
          { 
            opacity: 1, 
            duration: 0.15,
            ease: 'power1.out',
            onComplete: () => {
              isTransitioning = false;
              if (history[history.length - 1] !== id) history.push(id);
              setTimeout(() => { 
                initPixelatedCards(); 
                initFolders(); 
              }, 100);
            }
          }
        );
      }
    });
  } else {
    document.querySelectorAll('.scene').forEach(s => s.classList.remove('active'));
    targetScene.classList.add('active');
    if (history[history.length - 1] !== id) history.push(id);
    setTimeout(() => { 
      initPixelatedCards(); 
      initFolders(); 
    }, 100);
  }
}

function goBack() {
  if (history.length > 1 && !isTransitioning) {
    history.pop();
    showScene(history[history.length - 1]);
  }
}

function restartToIntro() {
  if (isTransitioning) return;
  
  history = ['intro'];
  curtainOpen = false;
  curtainBusy = false;
  mouseInStage = false;
  
  if (curtainAnimationId) {
    cancelAnimationFrame(curtainAnimationId);
    curtainAnimationId = null;
  }
  
  stopRabbitAnimation();
  
  const curtain = document.getElementById('mainCurtain');
  if (curtain) curtain.style.backgroundImage = "url('./curt/3.png')";
  
  const char = document.querySelector('.character');
  const spot = document.querySelector('.spotlight');
  const beam = document.querySelector('.spotlight-beam');
  const particles = document.querySelector('.spotlight-particles');
  const enterBtn = document.getElementById('enterBtn');
  
  if (char) char.classList.remove('visible');
  if (spot) spot.classList.remove('visible');
  if (beam) beam.classList.remove('visible');
  if (particles) particles.classList.remove('visible');
  if (enterBtn) {
    enterBtn.classList.remove('visible');
    enterBtn.style.pointerEvents = 'none';
  }
  
  showScene('intro');
}

// ===================================
// ENTER BUTTON
// ===================================

function initEnterBtn() {
  const btn = document.getElementById('enterBtn');
  if (!btn) return;
  
  btn.addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    this.classList.remove('visible');
    this.style.pointerEvents = 'none';
    
    stopRabbitAnimation();
    showScene('loading');
  });
}

// ===================================
// PILL NAVIGATION - FIXED CONTACT ANIMATION
// ===================================

function initPillNav() {
  const pills = document.querySelectorAll('.pill');
  const logo = document.querySelector('.pill-logo');
  const logoText = document.querySelector('.logo-text');
  const navItems = document.querySelector('.pill-nav-items');
  
  const ease = 'power3.out';
  
  if (logo && typeof gsap !== 'undefined') {
    gsap.set(logo, { scale: 0 });
    gsap.to(logo, { scale: 1, duration: 0.6, ease });
  }
  
  if (navItems && typeof gsap !== 'undefined') {
    gsap.set(navItems, { width: 0, overflow: 'hidden' });
    gsap.to(navItems, { width: 'auto', duration: 0.6, ease, delay: 0.2 });
  }
  
  pills.forEach((pill) => {
    if (pill.dataset.pillInitialized) return;
    pill.dataset.pillInitialized = 'true';
    
    const circle = pill.querySelector('.hover-circle');
    const label = pill.querySelector('.pill-label');
    const labelHover = pill.querySelector('.pill-label-hover');
    
    if (!circle || typeof gsap === 'undefined') return;
    
    function layoutCircle() {
      const rect = pill.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const R = ((w * w) / 4 + h * h) / (2 * h);
      const D = Math.ceil(2 * R) + 2;
      const delta = Math.ceil(R - Math.sqrt(Math.max(0, R * R - (w * w) / 4))) + 1;
      const originY = D - delta;
      
      circle.style.width = `${D}px`;
      circle.style.height = `${D}px`;
      circle.style.bottom = `-${delta}px`;
      
      gsap.set(circle, { xPercent: -50, scale: 0, transformOrigin: `50% ${originY}px` });
      if (label) gsap.set(label, { y: 0 });
      if (labelHover) gsap.set(labelHover, { y: h + 12, opacity: 0 });
      
      return { h };
    }
    
    const { h } = layoutCircle();
    
    const tl = gsap.timeline({ paused: true });
    tl.to(circle, { scale: 1.2, xPercent: -50, duration: 0.3, ease }, 0);
    if (label) tl.to(label, { y: -(h + 8), duration: 0.3, ease }, 0);
    if (labelHover) tl.to(labelHover, { y: 0, opacity: 1, duration: 0.3, ease }, 0);
    
    pill._timeline = tl;
    
    let isAnimating = false;
    
    pill.addEventListener('mouseenter', () => {
      isAnimating = true;
      tl.play();
    });
    
    pill.addEventListener('mouseleave', () => {
      isAnimating = false;
      tl.reverse();
    });
    
    pill.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const action = pill.getAttribute('data-action');
      
      // Play animation forward fully
      tl.play().then(() => {
        // Wait a moment at full animation
        setTimeout(() => {
          // Reverse animation
          tl.reverse();
          
          // After reverse completes, do the action
          setTimeout(() => {
            if (action === 'resume') {
              window.open('resume.pdf', '_blank');
            } else if (action === 'contact') {
              showScene('contact');
            } else if (action === 'reviews') {
              console.log('Reviews clicked');
            }
          }, 300);
        }, 150);
      });
    });
    
    window.addEventListener('resize', layoutCircle);
  });
  
  if (logo && !logo.dataset.logoInitialized) {
    logo.dataset.logoInitialized = 'true';
    
    if (logoText && typeof gsap !== 'undefined') {
      logo.addEventListener('mouseenter', () => gsap.to(logoText, { rotation: 360, duration: 0.3, ease }));
      logo.addEventListener('mouseleave', () => gsap.set(logoText, { rotation: 0 }));
    }
    
    logo.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      restartToIntro();
    });
  }
}

// ===================================
// MOBILE MENU
// ===================================

function initMobileMenu() {
  const btn = document.querySelector('.mobile-menu-button');
  const popover = document.querySelector('.mobile-menu-popover');
  const hamburgerLines = document.querySelectorAll('.hamburger-line');
  
  if (!btn || !popover) return;
  
  let isOpen = false;
  const ease = 'power3.out';
  
  if (typeof gsap !== 'undefined') {
    gsap.set(popover, { visibility: 'hidden', opacity: 0, y: 10 });
  }
  
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    isOpen = !isOpen;
    
    if (typeof gsap !== 'undefined') {
      if (isOpen) {
        gsap.to(hamburgerLines[0], { rotation: 45, y: 3, duration: 0.3, ease });
        gsap.to(hamburgerLines[1], { rotation: -45, y: -3, duration: 0.3, ease });
        gsap.set(popover, { visibility: 'visible' });
        gsap.to(popover, { opacity: 1, y: 0, duration: 0.3, ease });
        popover.classList.add('open');
      } else {
        gsap.to(hamburgerLines[0], { rotation: 0, y: 0, duration: 0.3, ease });
        gsap.to(hamburgerLines[1], { rotation: 0, y: 0, duration: 0.3, ease });
        gsap.to(popover, { opacity: 0, y: 10, duration: 0.2, ease, onComplete: () => gsap.set(popover, { visibility: 'hidden' }) });
        popover.classList.remove('open');
      }
    }
  });
  
  document.addEventListener('click', (e) => {
    if (isOpen && !popover.contains(e.target) && !btn.contains(e.target)) {
      isOpen = false;
      if (typeof gsap !== 'undefined') {
        gsap.to(hamburgerLines[0], { rotation: 0, y: 0, duration: 0.3, ease });
        gsap.to(hamburgerLines[1], { rotation: 0, y: 0, duration: 0.3, ease });
        gsap.to(popover, { opacity: 0, y: 10, duration: 0.2, ease, onComplete: () => gsap.set(popover, { visibility: 'hidden' }) });
      }
      popover.classList.remove('open');
    }
  });
  
  const mobileLinks = popover.querySelectorAll('.mobile-menu-link');
  mobileLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const action = link.getAttribute('data-action');
      isOpen = false;
      
      if (typeof gsap !== 'undefined') {
        gsap.to(hamburgerLines[0], { rotation: 0, y: 0, duration: 0.3, ease });
        gsap.to(hamburgerLines[1], { rotation: 0, y: 0, duration: 0.3, ease });
        gsap.to(popover, { opacity: 0, y: 10, duration: 0.2, ease, onComplete: () => gsap.set(popover, { visibility: 'hidden' }) });
      }
      popover.classList.remove('open');
      
      setTimeout(() => {
        if (action === 'resume') {
          window.open('resume.pdf', '_blank');
        } else if (action === 'contact') {
          showScene('contact');
        } else if (action === 'reviews') {
          console.log('Reviews clicked');
        }
      }, 300);
    });
  });
}

// ===================================
// GRID MOTION MENU
// ===================================

function initGridMotion() {
  const container = document.getElementById('menuGrid');
  if (!container) return;
  
  const items = container.querySelectorAll('.row__item-inner');
  
  items.forEach(item => {
    item.style.cursor = 'pointer';
    item.style.pointerEvents = 'auto';
    
    item.addEventListener('mouseenter', function() { this.classList.add('hovered'); });
    item.addEventListener('mouseleave', function() { this.classList.remove('hovered'); });
    
    item.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      const target = this.getAttribute('data-target');
      if (target) showScene(target);
    });
  });
}

// ===================================
// PIXELATED CARDS
// ===================================

function initPixelatedCards() {
  const cards = document.querySelectorAll('.pixelated-card');
  const gridSize = 7;
  const animationStepDuration = 0.3;
  
  cards.forEach(card => {
    if (card.dataset.pixelInitialized) return;
    card.dataset.pixelInitialized = 'true';
    
    const pixelsContainer = card.querySelector('.pixelated-card__pixels');
    const defaultContent = card.querySelector('.pixelated-card__default');
    const activeContent = card.querySelector('.pixelated-card__active');
    
    if (!pixelsContainer) return;
    
    pixelsContainer.innerHTML = '';
    const pixelColor = getComputedStyle(card).getPropertyValue('--pixel-color').trim() || '#0F5';
    
    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        const pixel = document.createElement('div');
        pixel.classList.add('pixelated-card__pixel');
        pixel.style.backgroundColor = pixelColor;
        const size = 100 / gridSize;
        pixel.style.width = `${size}%`;
        pixel.style.height = `${size}%`;
        pixel.style.left = `${col * size}%`;
        pixel.style.top = `${row * size}%`;
        pixelsContainer.appendChild(pixel);
      }
    }
    
    const pixels = pixelsContainer.querySelectorAll('.pixelated-card__pixel');
    let isActive = false;
    let delayedCall = null;
    
    function animatePixels(activate) {
      if (typeof gsap === 'undefined') return;
      isActive = activate;
      gsap.killTweensOf(pixels);
      if (delayedCall) { delayedCall.kill(); delayedCall = null; }
      
      gsap.set(pixels, { display: 'none' });
      const totalPixels = pixels.length;
      const staggerDuration = animationStepDuration / totalPixels;
      
      gsap.to(pixels, { display: 'block', duration: 0, stagger: { each: staggerDuration, from: 'random' } });
      
      delayedCall = gsap.delayedCall(animationStepDuration, () => {
        if (defaultContent) defaultContent.style.display = activate ? 'none' : 'flex';
        if (activeContent) {
          activeContent.style.display = activate ? 'flex' : 'none';
          activeContent.style.pointerEvents = activate ? 'none' : '';
        }
      });
      
      gsap.to(pixels, { display: 'none', duration: 0, delay: animationStepDuration, stagger: { each: staggerDuration, from: 'random' } });
    }
    
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    if (isTouchDevice) {
      card.addEventListener('click', () => { animatePixels(!isActive); });
    } else {
      card.addEventListener('mouseenter', () => { if (!isActive) animatePixels(true); });
      card.addEventListener('mouseleave', () => { if (isActive) animatePixels(false); });
    }
    
    card.setAttribute('tabindex', '0');
    card.addEventListener('focus', () => { if (!isTouchDevice && !isActive) animatePixels(true); });
    card.addEventListener('blur', () => { if (!isTouchDevice && isActive) animatePixels(false); });
  });
}

// ===================================
// FOLDERS
// ===================================

function initFolders() {
  const folders = document.querySelectorAll('.folder');
  
  folders.forEach(folder => {
    if (folder.dataset.initialized) return;
    folder.dataset.initialized = 'true';
    
    folder.addEventListener('click', function(e) {
      if (e.target.closest('.clickable-paper')) return;
      this.classList.toggle('open');
    });
  });
  
  const domePaper = document.getElementById('domeGalleryPaper');
  if (domePaper && !domePaper.dataset.initialized) {
    domePaper.dataset.initialized = 'true';
    
    domePaper.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      const overlay = document.getElementById('codeOverlay');
      if (overlay) {
        overlay.classList.add('active');
        setTimeout(() => {
          initCircularGallery();
        }, 200);
      }
    });
  }
}

// ===================================
// CODE OVERLAY
// ===================================

function initCodeOverlay() {
  const closeBtn = document.getElementById('closeCodeOverlay');
  const overlay = document.getElementById('codeOverlay');
  
  if (closeBtn && overlay) {
    closeBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      overlay.classList.remove('active');
      destroyCircularGallery();
    });
    
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) {
        overlay.classList.remove('active');
        destroyCircularGallery();
      }
    });
    
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && overlay.classList.contains('active')) {
        overlay.classList.remove('active');
        destroyCircularGallery();
      }
    });
  }
}

// ===================================
// CIRCULAR GALLERY
// ===================================

let circularGalleryInstance = null;

function destroyCircularGallery() {
  if (circularGalleryInstance) {
    if (circularGalleryInstance.destroy) {
      circularGalleryInstance.destroy();
    }
    circularGalleryInstance = null;
  }
  const container = document.getElementById('circularGalleryContainer');
  if (container) {
    container.innerHTML = '';
  }
}

function initCircularGallery() {
  const container = document.getElementById('circularGalleryContainer');
  if (!container) return;
  
  destroyCircularGallery();
  
  const items = [
    { image: 'https://picsum.photos/seed/proj1/600/400', text: 'Project Alpha' },
    { image: 'https://picsum.photos/seed/proj2/600/400', text: 'Project Beta' },
    { image: 'https://picsum.photos/seed/proj3/600/400', text: 'Project Gamma' },
    { image: 'https://picsum.photos/seed/proj4/600/400', text: 'Project Delta' },
    { image: 'https://picsum.photos/seed/proj5/600/400', text: 'Project Epsilon' },
    { image: 'https://picsum.photos/seed/proj6/600/400', text: 'Project Zeta' },
    { image: 'https://picsum.photos/seed/proj7/600/400', text: 'Project Eta' },
    { image: 'https://picsum.photos/seed/proj8/600/400', text: 'Project Theta' }
  ];
  
  container.style.cssText = `
    display: flex;
    gap: 20px;
    padding: 27px 40px;
    overflow-x: auto;
    overflow-y: hidden;
    align-items: center;
    height: 100%;
    cursor: grab;
    user-select: none;
    scroll-behavior: auto;
    -webkit-overflow-scrolling: touch;
  `;
  
  container.style.scrollbarWidth = 'none';
  container.style.msOverflowStyle = 'none';
  
  const styleId = 'gallery-scrollbar-hide';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `#circularGalleryContainer::-webkit-scrollbar { display: none; }`;
    document.head.appendChild(style);
  }
  
  items.forEach((item) => {
    const card = document.createElement('div');
    card.style.cssText = `
      flex-shrink: 0;
      width: 215px;
      height: 160px;
      border-radius: 14px;
      overflow: hidden;
      border: 2px solid #0F5;
      position: relative;
      background: #111;
      box-shadow: 0 7px 27px rgba(0, 255, 85, 0.2);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    `;
    
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'scale(1.05)';
      card.style.boxShadow = '0 10px 34px rgba(0, 255, 85, 0.4)';
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'scale(1)';
      card.style.boxShadow = '0 7px 27px rgba(0, 255, 85, 0.2)';
    });
    
    const img = document.createElement('img');
    img.src = item.image;
    img.alt = item.text;
    img.draggable = false;
    img.style.cssText = `width: 100%; height: 100%; object-fit: cover; pointer-events: none;`;
    
    const label = document.createElement('div');
    label.textContent = item.text;
    label.style.cssText = `
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      padding: 10px;
      background: linear-gradient(transparent, rgba(0,0,0,0.9));
      color: #0F5;
      text-align: center;
      font-weight: 700;
      font-size: 0.75rem;
      letter-spacing: 1px;
    `;
    
    card.appendChild(img);
    card.appendChild(label);
    container.appendChild(card);
  });
  
  let isDown = false;
  let startX;
  let scrollLeft;
  
  container.addEventListener('mousedown', (e) => {
    isDown = true;
    container.style.cursor = 'grabbing';
    startX = e.pageX - container.offsetLeft;
    scrollLeft = container.scrollLeft;
  });
  
  container.addEventListener('mouseleave', () => {
    isDown = false;
    container.style.cursor = 'grab';
  });
  
  container.addEventListener('mouseup', () => {
    isDown = false;
    container.style.cursor = 'grab';
  });
  
  container.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - container.offsetLeft;
    const walk = (x - startX) * 2;
    container.scrollLeft = scrollLeft - walk;
  });
  
  let touchStartX;
  let touchScrollLeft;
  
  container.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].pageX - container.offsetLeft;
    touchScrollLeft = container.scrollLeft;
  }, { passive: true });
  
  container.addEventListener('touchmove', (e) => {
    const x = e.touches[0].pageX - container.offsetLeft;
    const walk = (x - touchStartX) * 2;
    container.scrollLeft = touchScrollLeft - walk;
  }, { passive: true });
  
  container.addEventListener('wheel', (e) => {
    e.preventDefault();
    container.scrollLeft += e.deltaY;
  }, { passive: false });
  
  let autoScrollDirection = 1;
  let autoScrollSpeed = 1;
  let autoScrollPaused = false;
  let autoScrollFrame = null;
  
  function autoScroll() {
    if (!autoScrollPaused && container) {
      container.scrollLeft += autoScrollSpeed * autoScrollDirection;
      
      const maxScroll = container.scrollWidth - container.clientWidth;
      if (container.scrollLeft >= maxScroll - 5) {
        autoScrollDirection = -1;
      } else if (container.scrollLeft <= 5) {
        autoScrollDirection = 1;
      }
    }
    autoScrollFrame = requestAnimationFrame(autoScroll);
  }
  
  autoScrollFrame = requestAnimationFrame(autoScroll);
  
  container.addEventListener('mouseenter', () => { autoScrollPaused = true; });
  container.addEventListener('mouseleave', () => { autoScrollPaused = false; });
  container.addEventListener('touchstart', () => { autoScrollPaused = true; }, { passive: true });
  container.addEventListener('touchend', () => { autoScrollPaused = false; }, { passive: true });
  
  circularGalleryInstance = {
    destroy: () => {
      if (autoScrollFrame) cancelAnimationFrame(autoScrollFrame);
      container.innerHTML = '';
      container.style.cssText = '';
    }
  };
}

// ===================================
// NAVIGATION BUTTONS
// ===================================

function initNavButtons() {
  document.querySelectorAll('.back').forEach(btn => {
    if (btn.dataset.initialized) return;
    btn.dataset.initialized = 'true';
    btn.addEventListener('click', (e) => { e.preventDefault(); goBack(); });
  });
  
  document.querySelectorAll('.next').forEach(btn => {
    if (btn.dataset.initialized) return;
    btn.dataset.initialized = 'true';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const currentScene = document.querySelector('.scene.active');
      if (!currentScene) return;
      const currentId = currentScene.id;
      const order = ['about', 'projects', 'skills', 'contact'];
      const currentIndex = order.indexOf(currentId);
      if (currentIndex !== -1 && currentIndex < order.length - 1) {
        showScene(order[currentIndex + 1]);
      }
    });
  });
  
  const restartBtn = document.getElementById('restart');
  if (restartBtn && !restartBtn.dataset.initialized) {
    restartBtn.dataset.initialized = 'true';
    restartBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); restartToIntro(); });
  }
}

// ===================================
// MAGNET EFFECT
// ===================================

function initMagnetEffect() {
  const btn = document.getElementById('instagramBtn');
  if (!btn) return;
  
  let isHovering = false;
  let isMagnetActive = false;
  let currentX = 0;
  let currentY = 0;
  let targetX = 0;
  let targetY = 0;
  let animationFrame = null;
  let magnetTimeout = null;
  let lastMouseX = 0;
  let lastMouseY = 0;
  
  const magnetStrength = 0.4;
  const magnetDuration = 3000;
  
  function animate() {
    const dx = targetX - currentX;
    const dy = targetY - currentY;
    
    currentX += dx * 0.15;
    currentY += dy * 0.15;
    
    btn.style.transform = `translate(${currentX}px, ${currentY}px)`;
    
    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
      animationFrame = requestAnimationFrame(animate);
    } else {
      animationFrame = null;
      if (targetX === 0 && targetY === 0) {
        btn.style.transform = 'translate(0, 0)';
      }
    }
  }
  
  function startAnimation() {
    if (!animationFrame) {
      animationFrame = requestAnimationFrame(animate);
    }
  }
  
  function resetMagnet() {
    isMagnetActive = false;
    targetX = 0;
    targetY = 0;
    startAnimation();
  }
  
  function updatePosition() {
    if (!isMagnetActive) return;
    
    const rect = btn.getBoundingClientRect();
    const btnCenterX = rect.left + rect.width / 2 - currentX;
    const btnCenterY = rect.top + rect.height / 2 - currentY;
    
    const distX = lastMouseX - btnCenterX;
    const distY = lastMouseY - btnCenterY;
    
    targetX = distX * magnetStrength;
    targetY = distY * magnetStrength;
    
    startAnimation();
  }
  
  btn.addEventListener('mouseenter', (e) => {
    isHovering = true;
    isMagnetActive = true;
    
    if (magnetTimeout) clearTimeout(magnetTimeout);
    
    magnetTimeout = setTimeout(() => {
      if (!isHovering) resetMagnet();
    }, magnetDuration);
    
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    updatePosition();
  });
  
  btn.addEventListener('mouseleave', () => {
    isHovering = false;
    
    if (isMagnetActive) {
      if (magnetTimeout) clearTimeout(magnetTimeout);
      magnetTimeout = setTimeout(() => { resetMagnet(); }, magnetDuration);
    }
  });
  
  document.addEventListener('mousemove', (e) => {
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    if (isMagnetActive) updatePosition();
  });
}

// ===================================
// GRIDSCAN EFFECT
// ===================================

function initGridscan() {
  const container = document.getElementById('gridscanContainer');
  if (!container) return;
  
  const gridSize = 27;
  const width = container.offsetWidth || 540;
  const height = container.offsetHeight || 340;
  
  container.innerHTML = '';
  container.style.cssText = `
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    pointer-events: none;
  `;
  
  for (let y = 0; y < height; y += gridSize) {
    const line = document.createElement('div');
    line.style.cssText = `
      position: absolute;
      left: 0;
      top: ${y}px;
      width: 100%;
      height: 1px;
      background: rgba(0, 255, 85, 0.08);
    `;
    container.appendChild(line);
  }
  
  for (let x = 0; x < width; x += gridSize) {
    const line = document.createElement('div');
    line.style.cssText = `
      position: absolute;
      left: ${x}px;
      top: 0;
      width: 1px;
      height: 100%;
      background: rgba(0, 255, 85, 0.08);
    `;
    container.appendChild(line);
  }
  
  const scanLine = document.createElement('div');
  scanLine.style.cssText = `
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(0, 255, 85, 0.4), transparent);
    animation: scanMove 3s linear infinite;
  `;
  container.appendChild(scanLine);
  
  if (!document.getElementById('gridscan-style')) {
    const style = document.createElement('style');
    style.id = 'gridscan-style';
    style.textContent = `
      @keyframes scanMove {
        0% { top: 0; opacity: 0; }
        10% { opacity: 1; }
        90% { opacity: 1; }
        100% { top: 100%; opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
}

// ===================================
// INITIALIZATION
// ===================================

document.addEventListener('DOMContentLoaded', () => {
  console.log('Portfolio initialized');
  
  initTheme();
  initThemeBtn();
  initRabbit();
  initCurtain();
  initEnterBtn();
  
  initGridMotion();
  initPillNav();
  initMobileMenu();
  initNavButtons();
  
  initFolders();
  initPixelatedCards();
  initCodeOverlay();
  initMagnetEffect();
  initGridscan();
  
  showScene('intro');
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    document.querySelectorAll('.dome-sphere').forEach(el => {
      el.style.animationPlayState = 'paused';
    });
  }
});

window.addEventListener('resize', () => {
  const contactScene = document.getElementById('contact');
  if (contactScene && contactScene.classList.contains('active')) {
    initGridscan();
  }
});