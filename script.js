const navItems = document.querySelectorAll('.brand, .site-nav a');
navItems.forEach((item) => {
  item.classList.add('in-view');
});

const revealItems = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12,
    rootMargin: '0px 0px -12% 0px',
  }
);

revealItems.forEach((item) => revealObserver.observe(item));

const videos = document.querySelectorAll('video');
const videoObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const video = entry.target;
      const userPlaying = video.dataset.userPlaying === 'true';

      if (entry.isIntersecting && userPlaying) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  },
  {
    threshold: 0.35,
  }
);

videos.forEach((video) => {
  video.dataset.userPlaying = 'false';
  video.pause();
  video.muted = true;
  videoObserver.observe(video);
});

const updateVideoControl = (video, button) => {
  const slot = button.closest('.video-slot');
  const videoIndex = Array.from(document.querySelectorAll('.video-slot')).indexOf(slot) + 1;
  const isPlaying = !video.paused;

  button.classList.toggle('is-playing', isPlaying);
  button.setAttribute('aria-label', `${isPlaying ? 'Pause' : 'Play'} video ${videoIndex}`);
};

const pauseAndMuteOtherVideos = (activeVideo) => {
  document.querySelectorAll('.video-slot').forEach((slot) => {
    const video = slot.querySelector('.work-video');
    const button = slot.querySelector('.video-control');
    if (video !== activeVideo) {
      video.pause();
      video.muted = true;
      video.dataset.userPlaying = 'false';
      updateVideoControl(video, button);
    }
  });
};

document.querySelectorAll('.video-slot').forEach((slot) => {
  const video = slot.querySelector('.work-video');
  const button = slot.querySelector('.video-control');
  const scrubber = slot.querySelector('.video-scrubber');

  updateVideoControl(video, button);

  const syncScrubber = () => {
    if (!Number.isFinite(video.duration) || video.duration <= 0) {
      scrubber.value = 0;
      return;
    }

    scrubber.value = (video.currentTime / video.duration) * 100;
  };

  const seekFromScrubber = () => {
    if (!Number.isFinite(video.duration) || video.duration <= 0) {
      return;
    }

    const percent = Number(scrubber.value) / 100;
    video.currentTime = percent * video.duration;
  };

  video.addEventListener('loadedmetadata', syncScrubber);
  video.addEventListener('timeupdate', syncScrubber);
  scrubber.addEventListener('input', seekFromScrubber);
  scrubber.addEventListener('change', seekFromScrubber);

  button.addEventListener('click', () => {
    if (video.paused) {
      pauseAndMuteOtherVideos(video);
      video.muted = false;
      video.dataset.userPlaying = 'true';
      video.play().catch(() => {});
      updateVideoControl(video, button);
      return;
    }

    if (video.muted) {
      pauseAndMuteOtherVideos(video);
      video.muted = false;
      video.dataset.userPlaying = 'true';
      video.play().catch(() => {});
      updateVideoControl(video, button);
      return;
    }

    video.pause();
    video.dataset.userPlaying = 'false';
    updateVideoControl(video, button);
  });

  video.addEventListener('click', () => {
    button.click();
  });

  video.addEventListener('play', () => updateVideoControl(video, button));
  video.addEventListener('pause', () => updateVideoControl(video, button));
});
