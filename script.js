const PASSWORD = '13/1';

const STAR_MESSAGES = [
  'متزعليش مني ينور عنيا',
  'لقيتك عامله ريبوست عليه قولت لما اعملهولك',
  'مع انك معصباني بس مليش غيرك',
  'وديني م عارف اكتب اي ف النجوم دي',
  'بس المهم انك تتبسطي ينور عنيا',
  'بس اهم حاجه نضفي طيزك',
  'بحبك يرونتي'
];

// إحداثيات النجوم السبعة داخل viewBox (600x460)
const STAR_COORDS = [
  { x: 300, y: 155 },
  { x: 210, y: 105 },
  { x: 135, y: 175 },
  { x: 185, y: 280 },
  { x: 300, y: 380 },
  { x: 415, y: 280 },
  { x: 465, y: 175 }
];

// الصور في السلايدر
const SLIDER_IMAGES = [
  'media/1.jpg',
  'media/2.jpg'
];

// الصور والفيديوهات التي تظهر بالتمرير (Scroll)
const FEED_MEDIA = [
  { type: 'image', src: 'media/1.jpg' },
  { type: 'image', src: 'media/2.jpg' },
  { type: 'video', src: 'media/video1.mp4' },
  { type: 'video', src: 'media/video2.mp4' },
  { type: 'video', src: 'media/video3.mp4' },
  { type: 'video', src: 'media/video4.mp4' },
  { type: 'video', src: 'media/video5.mp4' }
];

// --- خلفية النجوم ---
const bgCanvas = document.getElementById('bg-stars');
const bgCtx = bgCanvas.getContext('2d');
let bgStars = [];

function initBgStars() {
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
  bgStars = Array.from({ length: 95 }, () => ({
    x: Math.random() * bgCanvas.width,
    y: Math.random() * bgCanvas.height,
    r: Math.random() * 1.8 + 0.4,
    a: Math.random(),
    da: (Math.random() * 0.02 + 0.005) * (Math.random() < 0.5 ? 1 : -1)
  }));
}

function drawBgStars() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  for (const s of bgStars) {
    s.a += s.da;
    if (s.a <= 0.1 || s.a >= 1) s.da *= -1;
    bgCtx.beginPath();
    bgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    bgCtx.fillStyle = `rgba(255, 255, 255, ${s.a})`;
    bgCtx.fill();
  }
  requestAnimationFrame(drawBgStars);
}

window.addEventListener('resize', initBgStars);
initBgStars();
drawBgStars();

// --- شاشة الباسوورد ---
const authScreen = document.getElementById('auth-screen');
const starsScreen = document.getElementById('stars-screen');
const galleryScreen = document.getElementById('gallery-screen');
const authForm = document.getElementById('auth-form');
const passwordInput = document.getElementById('password-input');
const authError = document.getElementById('auth-error');
const glassCard = document.querySelector('.glass-card');

authForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (passwordInput.value.trim() === PASSWORD) {
    authScreen.classList.remove('active');
    starsScreen.classList.add('active');
    buildStars();
  } else {
    authError.textContent = 'مش ده الباسوورد، جربي تاني';
    glassCard.classList.remove('shake');
    void glassCard.offsetWidth;
    glassCard.classList.add('shake');
  }
});

// --- شاشة النجوم ---
const starsLayer = document.getElementById('stars-layer');
const connectLine = document.getElementById('connect-line');
const heartPath = document.getElementById('heart-path');
const starProgress = document.getElementById('star-progress');
const starQuoteText = document.getElementById('star-quote-text');
const finaleBox = document.getElementById('finale-box');

let currentIndex = 0;
const openedPoints = [];

function buildStars() {
  starsLayer.innerHTML = '';
  currentIndex = 0;
  openedPoints.length = 0;

  STAR_COORDS.forEach((pt, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'star-node' + (idx === 0 ? ' unlocked' : '');
    btn.textContent = String(idx + 1);
    btn.style.left = `${(pt.x / 600) * 100}%`;
    btn.style.top = `${(pt.y / 460) * 100}%`;

    btn.addEventListener('click', () => handleStarClick(idx, btn));
    starsLayer.appendChild(btn);
  });
}

function handleStarClick(idx, btn) {
  if (idx !== currentIndex) return;

  btn.classList.remove('unlocked');
  btn.classList.add('opened');
  starQuoteText.textContent = STAR_MESSAGES[idx];

  const pt = STAR_COORDS[idx];
  openedPoints.push(`${pt.x},${pt.y}`);
  connectLine.setAttribute('points', openedPoints.join(' '));
  connectLine.style.strokeDashoffset = Math.max(0, 2000 - openedPoints.length * 290);

  currentIndex += 1;
  starProgress.textContent = `نجمة ${currentIndex} من 7`;

  if (currentIndex < 7) {
    const nextBtn = starsLayer.children[currentIndex];
    nextBtn.classList.add('unlocked');
  } else {
    setTimeout(() => {
      connectLine.style.strokeDashoffset = 0;
      heartPath.classList.add('draw');
      setTimeout(() => {
        finaleBox.classList.remove('hidden');
      }, 1400);
    }, 450);
  }
}

// --- الانتقال للمعرض وتشغيل الأغنية تلقائياً ---
const continueBtn = document.getElementById('continue-btn');
const bgAudio = document.getElementById('bg-audio');

function startSongAutomatically() {
  bgAudio.muted = false;
  bgAudio.volume = 1;
  bgAudio.currentTime = 0;

  const attemptPlay = () => {
    bgAudio.play().catch(() => {});
  };

  if (bgAudio.readyState >= 2) {
    attemptPlay();
  } else {
    bgAudio.load();
    bgAudio.addEventListener('canplay', attemptPlay, { once: true });
    attemptPlay();
  }
}

continueBtn.addEventListener('click', () => {
  starsScreen.classList.remove('active');
  galleryScreen.classList.add('active');
  buildGallery();
  startSongAutomatically();
});

// --- السلايدر + الـ Scroll (تشغيل تلقائي للفيديوهات بدون صوت) ---
const sliderTrack = document.getElementById('slider-track');
const sliderDots = document.getElementById('slider-dots');
const mediaFeed = document.getElementById('media-feed');
let slideIndex = 0;
let galleryBuilt = false;

function buildGallery() {
  if (galleryBuilt) return;
  galleryBuilt = true;

  sliderTrack.innerHTML = '';
  sliderDots.innerHTML = '';

  SLIDER_IMAGES.forEach((src, i) => {
    const slide = document.createElement('div');
    slide.className = 'slide-item';
    slide.innerHTML = `<img src="${src}" alt="صورة ${i + 1}" loading="lazy" />`;
    sliderTrack.appendChild(slide);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goToSlide(i));
    sliderDots.appendChild(dot);
  });

  mediaFeed.innerHTML = '';
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const card = entry.target;
      const vid = card.querySelector('video');

      if (entry.isIntersecting) {
        card.classList.add('visible');
        if (vid) {
          vid.muted = true;
          vid.play().catch(() => {});
        }
      } else if (vid) {
        vid.pause();
      }
    });
  }, { threshold: 0.25 });

  FEED_MEDIA.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'media-card';

    if (item.type === 'video') {
      card.innerHTML = `<video src="${item.src}" autoplay loop muted playsinline preload="auto"></video>`;
    } else {
      card.innerHTML = `<img src="${item.src}" alt="ذكرى" loading="lazy" />`;
    }

    mediaFeed.appendChild(card);
    observer.observe(card);
  });
}

function goToSlide(idx) {
  const total = SLIDER_IMAGES.length;
  slideIndex = (idx + total) % total;
  sliderTrack.style.transform = `translateX(${slideIndex * 100}%)`;
  [...sliderDots.children].forEach((d, i) => d.classList.toggle('active', i === slideIndex));
}

document.getElementById('prev-slide').addEventListener('click', () => goToSlide(slideIndex - 1));
document.getElementById('next-slide').addEventListener('click', () => goToSlide(slideIndex + 1));
