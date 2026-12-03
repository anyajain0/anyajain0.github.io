const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const buttons = [...document.querySelectorAll("[data-audio-toggle]")];
const visibleVideos = new Set();
let active = null;

function syncPlayback(video) {
  const shouldPlay = !document.hidden &&
    (active?.video === video || (visibleVideos.has(video) && !reducedMotion.matches));

  if (!shouldPlay) {
    video.pause();
  } else if (video.paused) {
    video.play().catch(() => {});
  }
}

function mute() {
  if (!active) return;
  const { button, video } = active;
  active = null;
  video.muted = true;
  button.setAttribute("aria-pressed", "false");
  syncPlayback(video);
}

const observer = new IntersectionObserver(entries => {
  for (const { target: video, isIntersecting, intersectionRatio } of entries) {
    if (isIntersecting && intersectionRatio >= 0.15) {
      visibleVideos.add(video);
    } else {
      visibleVideos.delete(video);
      if (active?.video === video) mute();
    }
    syncPlayback(video);
  }
}, { threshold: 0.15 });

for (const button of buttons) {
  const video = button.querySelector("video");
  observer.observe(video);

  button.addEventListener("click", async () => {
    const wasActive = active?.button === button;
    mute();
    if (wasActive) return;

    const request = { button, video };
    active = request;
    video.muted = button.hasAttribute("data-silent");
    try {
      await video.play();
      if (active === request) button.setAttribute("aria-pressed", "true");
    } catch {
      if (active === request) mute();
    }
  });
}

function syncAllPlayback() {
  if (document.hidden) mute();
  for (const button of buttons) syncPlayback(button.querySelector("video"));
}

document.addEventListener("visibilitychange", syncAllPlayback);
reducedMotion.addEventListener("change", syncAllPlayback);
