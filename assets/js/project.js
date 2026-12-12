const projectVideo = document.getElementById('project-video');
const projectKey = document.body.dataset.project;
const seriesButtons = document.querySelectorAll('[data-episode]');
const projectError = document.getElementById('project-error');
const projectRetry = document.getElementById('project-retry');

function showProjectError() {
  projectError.hidden = false;
}

function playProjectVideo() {
  projectVideo.play().catch(showProjectError);
}

function selectEpisode(button) {
  const episode = button.dataset.episode;
  projectVideo.querySelector('source').src = `../assets/video/${projectKey}/episode-${episode}.mp4`;
  projectVideo.poster = `../assets/img/projects/${projectKey}/poster-${episode}.jpg`;
  projectError.hidden = true;
  projectVideo.addEventListener('canplay', playProjectVideo, { once: true });
  projectVideo.load();

  seriesButtons.forEach(item => {
    const active = item === button;
    item.classList.toggle('is-active', active);
    item.setAttribute('aria-pressed', String(active));
  });

  document.querySelector('.project-watch').scrollIntoView({ behavior: 'smooth', block: 'center' });
  playProjectVideo();
}

seriesButtons.forEach(button => {
  button.addEventListener('click', () => selectEpisode(button));
});

projectVideo.addEventListener('error', showProjectError);
projectVideo.querySelector('source').addEventListener('error', showProjectError);
projectVideo.addEventListener('playing', () => { projectError.hidden = true; });

projectRetry.addEventListener('click', () => {
  projectError.hidden = true;
  projectVideo.load();
  playProjectVideo();
});

if (projectVideo.error) showProjectError();

const projectLoading = document.createElement('div');
projectLoading.className = 'video-loading';
projectLoading.setAttribute('role', 'status');
projectLoading.setAttribute('aria-label', 'Загрузка видео');
projectVideo.parentElement.append(projectLoading);
const showProjectLoading = () => { projectLoading.hidden = false; };
const hideProjectLoading = () => { projectLoading.hidden = true; };
if (projectVideo.readyState < 3) showProjectLoading();
projectVideo.addEventListener('loadstart', showProjectLoading);
projectVideo.addEventListener('waiting', showProjectLoading);
projectVideo.addEventListener('canplay', hideProjectLoading);
projectVideo.addEventListener('playing', hideProjectLoading);
projectVideo.addEventListener('error', hideProjectLoading);
projectVideo.querySelector('source').addEventListener('error', hideProjectLoading);

const frameDialog = document.getElementById('frame-dialog');
const dialogImage = document.getElementById('frame-dialog-image');
const dialogClose = frameDialog.querySelector('.frame-dialog__close');
let lastFrameButton = null;

document.querySelectorAll('.frame-button, .stats-shot').forEach(button => {
  button.addEventListener('click', () => {
    const image = button.querySelector('img');
    dialogImage.src = image.src;
    dialogImage.alt = image.alt;
    lastFrameButton = button;
    frameDialog.showModal();
  });
});

dialogClose.addEventListener('click', () => frameDialog.close());

frameDialog.addEventListener('click', (event) => {
  if (event.target === frameDialog) frameDialog.close();
});

frameDialog.addEventListener('close', () => {
  dialogImage.removeAttribute('src');
  if (lastFrameButton) lastFrameButton.focus();
});

let touchStart = null;
frameDialog.addEventListener('touchstart', event => {
  const touch = event.changedTouches[0];
  touchStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });
frameDialog.addEventListener('touchend', event => {
  if (!touchStart) return;
  const touch = event.changedTouches[0];
  const deltaY = touch.clientY - touchStart.y;
  const deltaX = touch.clientX - touchStart.x;
  if (Math.abs(deltaY) > 70 && Math.abs(deltaY) > Math.abs(deltaX)) frameDialog.close();
  touchStart = null;
}, { passive: true });
