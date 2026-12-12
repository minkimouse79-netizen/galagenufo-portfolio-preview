const video = document.querySelector('.hero__video');
const playToggle = document.getElementById('play-toggle');
const soundToggle = document.getElementById('sound-toggle');
const retryButton = document.getElementById('video-retry');
const fullscreenButton = document.getElementById('fullscreen-toggle');
const note = document.getElementById('video-note');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function syncPlayLabel() {
  playToggle.textContent = video.paused ? 'Смотреть' : 'Пауза';
}

function showVideoError() {
  note.hidden = false;
}

function playVideo() {
  video.play().catch(showVideoError);
}

if (video) {
  const mobilePoster = window.matchMedia('(max-width: 768px)');
  const syncPoster = () => {
    video.poster = mobilePoster.matches ? 'assets/img/showreel-poster-mobile.jpg' : 'assets/img/showreel-poster.jpg';
  };
  syncPoster();
  mobilePoster.addEventListener('change', syncPoster);

  const loading = document.createElement('div');
  loading.className = 'video-loading';
  loading.setAttribute('role', 'status');
  loading.setAttribute('aria-label', 'Загрузка видео');
  video.parentElement.append(loading);
  const showLoading = () => { loading.hidden = false; };
  const hideLoading = () => { loading.hidden = true; };
  if (video.readyState < 3) showLoading();
  video.addEventListener('loadstart', showLoading);
  video.addEventListener('waiting', showLoading);
  video.addEventListener('canplay', hideLoading);
  video.addEventListener('playing', hideLoading);
  video.addEventListener('error', hideLoading);

  if (reducedMotion.matches) {
    video.removeAttribute('autoplay');
    video.pause();
  }

  playToggle.addEventListener('click', () => {
    if (video.paused) { playVideo(); } else { video.pause(); }
  });

  soundToggle.addEventListener('click', () => {
    video.muted = !video.muted;
    soundToggle.textContent = video.muted ? 'Звук' : 'Без звука';
  });

  fullscreenButton.addEventListener('click', async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else if (video.parentElement.requestFullscreen) {
      await video.parentElement.requestFullscreen();
    } else if (video.webkitEnterFullscreen) {
      video.webkitEnterFullscreen();
    }
  });

  document.addEventListener('fullscreenchange', () => {
    fullscreenButton.textContent = document.fullscreenElement ? 'Выйти из полноэкранного режима' : 'На весь экран';
  });

  video.addEventListener('play', syncPlayLabel);
  video.addEventListener('pause', syncPlayLabel);
  video.addEventListener('playing', () => { note.hidden = true; });

  video.addEventListener('error', showVideoError);

  retryButton.addEventListener('click', () => {
    note.hidden = true;
    video.load();
    playVideo();
  });

  if (video.error) showVideoError();

  syncPlayLabel();
}

if (!reducedMotion.matches) {
  const revealItems = [
    document.querySelector('.works__head'),
    ...document.querySelectorAll('.project-card')
  ].filter(Boolean);

  revealItems.forEach((item, index) => {
    item.classList.add('reveal');
    item.style.setProperty('--reveal-delay', `${index * 70}ms`);
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px' });

  revealItems.forEach(item => revealObserver.observe(item));
}

if (window.matchMedia('(pointer: fine)').matches && !reducedMotion.matches) {
  document.querySelectorAll('.project-card').forEach(card => {
    let preview;
    card.addEventListener('mouseenter', () => {
      if (!preview) {
        const project = card.getAttribute('href').split('/').pop().replace('.html', '');
        preview = document.createElement('video');
        preview.className = 'project-card__preview';
        preview.src = `assets/video/${project}/episode-1.mp4`;
        preview.poster = card.querySelector('img').src;
        preview.muted = true;
        preview.loop = true;
        preview.playsInline = true;
        preview.preload = 'none';
        preview.setAttribute('aria-hidden', 'true');
        preview.addEventListener('playing', () => preview.classList.add('is-playing'));
        card.insertBefore(preview, card.querySelector('.project-card__info'));
      }
      preview.play().catch(() => {});
    });
    card.addEventListener('mouseleave', () => {
      if (preview) {
        preview.pause();
        preview.classList.remove('is-playing');
      }
    });
  });
}

const sectionLinks = [...document.querySelectorAll('.nav__section-link[href^="#"]')];
if (sectionLinks.length) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach(link => {
        const active = link.getAttribute('href') === `#${entry.target.id}`;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-20% 0px -65% 0px' });
  sectionLinks.forEach(link => sectionObserver.observe(document.querySelector(link.getAttribute('href'))));
}
