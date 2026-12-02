const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let active = null;

function mute() {
  if (!active) return;
  const { button, video } = active;
  active = null;
  video.muted = true;
  if (reducedMotion.matches) video.pause();
  button.setAttribute("aria-pressed", "false");
}

document.querySelectorAll("[data-audio-toggle]").forEach(button => {
  const video = button.querySelector("video");
  button.addEventListener("click", async () => {
    const wasActive = active?.button === button;
    mute();
    if (wasActive) return;

    const request = { button, video };
    active = request;
    if (button.hasAttribute("data-silent")) {
      button.setAttribute("aria-pressed", "true");
      return;
    }
    video.muted = false;
    try {
      await video.play();
      if (active === request) button.setAttribute("aria-pressed", "true");
    } catch {
      if (active !== request) return;
      mute();
      if (!reducedMotion.matches) video.play().catch(() => {});
    }
  });
});

if (reducedMotion.matches) {
  document.querySelectorAll("video").forEach(video => {
    video.autoplay = false;
    video.pause();
  });
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) mute();
});
