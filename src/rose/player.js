// Initialize the WebGL rose only while its scene is active.
const button = document.querySelector("#roseButton");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let playing = !motion.matches;
let elapsed = 0;
let previous = null;
let request = 0;
let active = false;
let initialized = false;
let initialization = null;
const frameInterval = 1000 / 30;

function tick(now) {
  if (!active || !playing || document.hidden) {
    request = 0;
    previous = null;
    return;
  }
  if (previous !== null && now - previous < frameInterval) {
    request = requestAnimationFrame(tick);
    return;
  }
  if (previous !== null) elapsed = (elapsed + (now - previous) / 1000) % L;
  previous = now;
  frame(elapsed);
  request = requestAnimationFrame(tick);
}

function update() {
  cancelAnimationFrame(request);
  request = 0;
  previous = null;
  if (!initialized) return;
  button.setAttribute("aria-label", (playing ? "Pause" : "Play") + " A Rose for You");
  button.title = playing ? "Pause" : "Play";
  if (active && playing && !document.hidden) request = requestAnimationFrame(tick);
}

function initialize() {
  if (initialized) return Promise.resolve();
  if (initialization) return initialization;
  initialization = (async () => {
    try {
      if (languages.length !== 143 || [0, 1].some(i => new Set(languages.map(row => row[i])).size !== 143)) {
        throw Error("Expected 143 distinct languages and phrases");
      }
      await init();
      initialized = true;
      canvas.hidden = false;
      button.disabled = false;
      button.onclick = () => {
        playing = !playing;
        update();
      };
      if (active) {
        if (playing) frame(elapsed);
        else cover();
      }
      update();
    } catch (error) {
      console.warn("Showing the still cover.", error);
    } finally {
      initialization = null;
    }
  })();
  return initialization;
}

async function setActive(isActive) {
  active = isActive;
  if (!active) {
    cancelAnimationFrame(request);
    request = 0;
    previous = null;
    return;
  }
  await initialize();
  if (active) update();
}

window.addEventListener("birthday:scenechange", event => {
  setActive(event.detail === "rose");
});
document.addEventListener("visibilitychange", update);
motion.addEventListener("change", () => {
  playing = !motion.matches;
  if (initialized && active) {
    if (playing) frame(elapsed);
    else cover();
  }
  update();
});

const scene = button.closest(".scene");
if (!scene || scene.classList.contains("on")) setActive(true);
