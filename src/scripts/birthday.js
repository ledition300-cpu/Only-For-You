const PAGE_ORDER = ["lock", "rose", "hello", "letter", "gallery", "surprise", "garden"];
const PAGE_DWELL_MS = 10_000;
const BIRTHDAY_PIN = "0101";
const previewMode =
  new URLSearchParams(location.search).get("preview") === "1" ||
  location.hash === "#preview";

const C = {
  name: "My Dear Love",
  from: " Kuchhu Puchhu",
  target: new Date(2027, 0, 1, 0, 0, 0),
  letter: [
    "Sabai vanda pahila Happy Birthday 🥰😘 Dherai Dherai Subhkamna aaune naya din ko lagi. Malai tha xa aaj timro lagi khas din ho, tara m timi sang huna sakena. But I wish you a very Happy Returns of the day—when you came into this world and became destined to come into my life. 💗",
    "You make ordinary days feel like they are going somewhere beautiful. You are my favorite person to laugh with, to be quiet with, and to dream beside.",
    "And I am very sorry for not being with you on your special day. But I promise you that I will be with you soon, and we will celebrate together. 🥺",
    "I love you more than I can say, more than I can show, more than I can explain, and more than I can imagine."
  ],
  letterRomanizedNepali: {
    greeting: "Mero pyaro maya,",
    paragraphs: [
      "Sabai bhanda pahila, timilai janmadinko dherai dherai shubhakamana 🥰😘 Aune naya dinharuko lagi pani dherai dherai shubhakamana. Aaja timro lagi khas din ho bhanera malai thaha chha, tara ma timisanga huna sakina. Timi yo sansarma aayeko tyo din—mero jindagima aauna timro bhagya lekheko din—ko dherai dherai shubhakamana. 💗",
      "Timi le sadharan dinharulai pani kunai sundar thau tira badhirako jasto mahasus garaunchhau. Timisanga hasna, chupchap basna, ra sangai sapana dekhna malai sabai bhanda dherai man parchha.",
      "Timro yo khas dinma timisanga huna nasakeko ma, malai maaf gara. Tara ma chadai timisanga hunchhu bhanera wada garchhu, ani hami sangai yo din manaunechhau. 🥺",
      "Ma timilai bhanna, dekhauna, bujhauna, ra kalpana garna sakne bhanda pani dherai maya garchhu."
    ],
    signoff: "Sadhai timrai,"
  },
};

const galleryImages = [
  "1.png",
  "2.png",
  "3.png",
  "4.png",
  "5.png",
  "6.png",
  "7.png",
  "8.png",
  "9.png",
  "10.png",
  "08c0e640-0443-41cc-9090-5dcb1cd1375d.png",
  "08d1de4b-9204-4550-b290-09adf59c0450.png",
  "21ae7402-de04-4b1d-a059-d1d58e075eb5.png",
  "4b15bd0c-b692-4fab-9ec1-6013e90a166c.png",
  "7954a52b-da1b-472d-b04f-1a35bc22c8b1.png",
  "8429be44-93d4-467d-87e5-747fe5b5d614-1md.jpeg",
  "8429be44-93d4-467d-87e5-747fe5b5d614-md.png",
  "IMG_20260503_065619.jpg.jpeg",
  "IMG_20260506_135550.jpg.jpeg",
  "IMG_20260622_102204_294.jpg.jpeg",
  "IMG_20260622_102204_295.jpg.jpeg",
  "IMG_20260728_104821.jpg.jpeg",
  "Screenshot_2026-05-05-22-19-25-52_a63b0f8076346d26cbdc1b971a1da2a7.jpg.jpeg",
  "Screenshot_2026-05-05-22-19-43-15_a63b0f8076346d26cbdc1b971a1da2a7.jpg.jpeg",
  "Screenshot_2026-05-05-22-19-55-38_a63b0f8076346d26cbdc1b971a1da2a7.jpg.jpeg",
  "Screenshot_2026-05-05-22-20-26-53_a63b0f8076346d26cbdc1b971a1da2a7.jpg.jpeg",
  "Screenshot_2026-05-05-22-20-49-45_a63b0f8076346d26cbdc1b971a1da2a7.jpg.jpeg"
];

const $ = id => document.getElementById(id);
let started = false;
let particles = [];
let animating = false;
let galleryIndex = 0;
const galleryMotionDisabled = matchMedia("(prefers-reduced-motion: reduce)").matches;
let galleryRendered = false;
let galleryVisible = false;
let galleryBodies = [];
let galleryAnimationFrame = 0;
let galleryPreviousTimestamp = 0;
let galleryResizeFrame = 0;
let gardenLoaded = false;
const confettiCanvas = $("confetti");
let confettiContext = null;
let confettiPrevious = 0;
let activeSceneId = "lock";
let sceneUpdateFrame = 0;
let sceneSettleTimer = 0;
let pageAdvanceTimer = 0;
let pageClockInterval = 0;
let pageHoldActive = false;

function activateScene(id) {
  if (id === activeSceneId) return;
  activeSceneId = id;
  document.querySelectorAll(".scene").forEach(s => s.classList.toggle("on", s.id === id));
  galleryVisible = id === "gallery";
  if (galleryVisible && !galleryRendered) renderGallery();
  if (galleryRendered) syncGalleryMotion();
  if (id === "garden" && !gardenLoaded) {
    $("herGardenFrame").src = "her-garden/dist-single/index.html?reel&q=low";
    gardenLoaded = true;
  } else if (id !== "garden" && gardenLoaded) {
    $("herGardenFrame").src = "about:blank";
    gardenLoaded = false;
  }
  window.dispatchEvent(new CustomEvent("birthday:scenechange", { detail: id }));
}

function lockPageScroll() {
  pageHoldActive = true;
  document.documentElement.classList.add("scroll-held");
}

function releasePageScroll() {
  clearTimeout(pageAdvanceTimer);
  clearInterval(pageClockInterval);
  pageAdvanceTimer = 0;
  pageClockInterval = 0;
  pageHoldActive = false;
  document.documentElement.classList.remove("scroll-held");
  $("pageTimer").hidden = true;
  $("pageTimerFill").style.width = "0%";
}

function startPageHold(id) {
  clearTimeout(pageAdvanceTimer);
  clearInterval(pageClockInterval);
  if (!started || previewMode) return;
  lockPageScroll();

  const index = PAGE_ORDER.indexOf(id);
  if (index < 0) {
    releasePageScroll();
    return;
  }
  const hasNextPage = index < PAGE_ORDER.length - 1;
  const deadline = Date.now() + PAGE_DWELL_MS;
  $("pageTimer").hidden = false;
  $("pageTimerText").textContent = hasNextPage ? "Next page in" : "Scroll unlocks in";

  function updatePageTimer() {
    const remaining = Math.max(0, deadline - Date.now());
    const seconds = Math.ceil(remaining / 1000);
    $("pageTimerSeconds").textContent = String(seconds);
    $("pageTimer").setAttribute(
      "aria-label",
      `${hasNextPage ? "Next page" : "Scroll unlocks"} in ${seconds} seconds`
    );
    $("pageTimerFill").style.width = `${100 * (PAGE_DWELL_MS - remaining) / PAGE_DWELL_MS}%`;
  }

  updatePageTimer();
  pageClockInterval = setInterval(updatePageTimer, 1000);
  pageAdvanceTimer = setTimeout(() => {
    clearInterval(pageClockInterval);
    pageClockInterval = 0;
    pageAdvanceTimer = 0;
    if (activeSceneId !== id) return;
    if (hasNextPage) go(PAGE_ORDER[index + 1], true);
    else releasePageScroll();
  }, PAGE_DWELL_MS);
}

function updateActiveScene() {
  if (!$("birthdayPages").classList.contains("unlocked")) return;
  const center = innerHeight / 2;
  const scene = [...document.querySelectorAll("main > .scene")].find(element => {
    const bounds = element.getBoundingClientRect();
    return bounds.top <= center && bounds.bottom > center;
  });
  if (scene) activateScene(scene.id);
}

function schedulePageSettle() {
  clearTimeout(sceneSettleTimer);
  sceneSettleTimer = setTimeout(() => {
    sceneSettleTimer = 0;
    updateActiveScene();
    if (started && !previewMode) startPageHold(activeSceneId);
  }, 180);
}

function scheduleActiveSceneUpdate() {
  if (!sceneUpdateFrame) {
    sceneUpdateFrame = requestAnimationFrame(() => {
      sceneUpdateFrame = 0;
      updateActiveScene();
    });
  }
  schedulePageSettle();
}
window.addEventListener("scroll", scheduleActiveSceneUpdate, { passive: true });
window.addEventListener("resize", scheduleActiveSceneUpdate);

const sceneFadeObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    entry.target.classList.toggle("is-visible", entry.intersectionRatio >= 0.4);
  });
}, { threshold: [0.4] });
document.querySelectorAll("main > .scene").forEach(scene => sceneFadeObserver.observe(scene));

function go(id, automatic = false) {
  const scene = $(id);
  if (!scene || !scene.classList.contains("scene")) return;
  if (!$("birthdayPages").classList.contains("unlocked") && id !== "lock") return;
  if (pageHoldActive && !automatic) return;
  if (started && !pageHoldActive) lockPageScroll();
  scene.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    block: "start"
  });
  schedulePageSettle();
}
let countdownTimer = 0;
let countdownComplete = false;
let unlockTransitionTimer = 0;
function pad(n) { return String(n).padStart(2, "0"); }
let letterLanguage = "english";
function renderLetter() {
  const translated = letterLanguage === "romanized-nepali";
  const paragraphs = translated ? C.letterRomanizedNepali.paragraphs : C.letter;
  const paper = $("letterPaper");
  paper.replaceChildren();
  paper.lang = translated ? "ne-Latn" : "en";
  paper.dataset.language = letterLanguage;

  function appendLine(tagName, className, text, delay) {
    const line = document.createElement(tagName);
    line.className = className;
    line.textContent = text;
    line.style.animationDelay = `${delay}s`;
    paper.append(line);
  }

  appendLine(
    "div",
    "hand",
    translated ? C.letterRomanizedNepali.greeting : `Dear ${C.name},`,
    0
  );
  paragraphs.forEach((text, index) => appendLine("p", "", text, .25 + index * .8));
  appendLine(
    "div",
    "hand",
    translated
      ? `${C.letterRomanizedNepali.signoff}${C.from}`
      : `Yours, ${C.from}`,
    .25 + paragraphs.length * .8
  );

  $("letterEnglish").setAttribute("aria-pressed", String(!translated));
  $("letterRomanizedNepali").setAttribute("aria-pressed", String(translated));
}

function prepareBirthdayContent() {
  $("birthdayTitle").textContent = `Happy birthday, ${C.name}`;
  renderLetter();
}

$("letterEnglish").addEventListener("click", () => {
  letterLanguage = "english";
  renderLetter();
});
$("letterRomanizedNepali").addEventListener("click", () => {
  letterLanguage = "romanized-nepali";
  renderLetter();
});
$("letterPrint").addEventListener("click", () => window.print());

$("skipUnlock").addEventListener("click", finishUnlockTransition);

if (previewMode) {
  started = true;
  prepareBirthdayContent();
  $("birthdayPages").classList.add("unlocked");
  document.documentElement.classList.add("unlocked");
  $("previewEntry").hidden = true;
  $("previewModeNotice").hidden = false;
}

function showPinPrompt() {
  if (countdownComplete || started || previewMode) return;
  countdownComplete = true;
  document.documentElement.classList.add("pin-entry");
  $("countdown").hidden = true;
  $("countdownNote").textContent = "The wait is over, my love. Your surprise is one little secret away.";
  $("pinForm").hidden = false;
  $("pinInput").focus();
}

function updateBirthdayCountdown() {
  const remaining = Math.max(0, C.target - Date.now());
  const seconds = Math.floor(remaining / 1000);
  const units = [
    ["days", Math.floor(seconds / 86400)],
    ["hours", Math.floor(seconds % 86400 / 3600)],
    ["minutes", Math.floor(seconds % 3600 / 60)],
    ["seconds", seconds % 60]
  ];
  $("countdown").innerHTML = units.map(([name, value]) =>
    `<div><b>${pad(value)}</b><small>${name}</small></div>`
  ).join("");
  if (!started && remaining <= 0) showPinPrompt();
  if (remaining <= 0 || (started && !previewMode)) {
    clearInterval(countdownTimer);
    return;
  }
}
updateBirthdayCountdown();
if (!previewMode) countdownTimer = setInterval(updateBirthdayCountdown, 1000);

const peeks = [
  "The whole world can wait for a moment this lovely.",
  "Patience is the sweetest kind of anticipation.",
  "Your surprise is wrapped in all my love.",
  "One little secret is beating just for you."
];
let peekIndex = 0;
$("peek").addEventListener("click", () => {
  $("peekmsg").textContent = peeks[peekIndex++ % peeks.length];
  burst(18);
});

$("pinInput").addEventListener("input", () => {
  $("pinInput").value = $("pinInput").value.replace(/\D/g, "").slice(0, 4);
  $("pinFeedback").textContent = "";
});
$("pinForm").addEventListener("submit", event => {
  event.preventDefault();
  const pin = $("pinInput").value;
  if (!/^\d{4}$/.test(pin)) {
    $("pinFeedback").textContent = "Please enter all four digits.";
    $("pinInput").focus();
    return;
  }
  if (pin !== BIRTHDAY_PIN) {
    $("pinFeedback").textContent = "Not quite, my love. Try again.";
    $("pinInput").value = "";
    $("pinInput").focus();
    return;
  }
  $("pinFeedback").textContent = "";
  unlock();
});

function unlock() {
  if (started) return;
  started = true;
  clearInterval(countdownTimer);
  document.documentElement.classList.remove("pin-entry");
  $("pinForm").hidden = true;
  prepareBirthdayContent();
  $("birthdayPages").classList.add("unlocked");
  document.documentElement.classList.add("unlocked");
  lockPageScroll();
  burst(80);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    go("rose", true);
    $("rose").focus({ preventScroll: true });
    return;
  }

  $("unlockCurtain").hidden = false;
  $("unlockCurtain").classList.add("is-opening");
  $("skipUnlock").focus();
  unlockTransitionTimer = setTimeout(finishUnlockTransition, 2200);
}

function finishUnlockTransition() {
  const curtain = $("unlockCurtain");
  if (curtain.hidden || curtain.classList.contains("is-leaving")) return;
  clearTimeout(unlockTransitionTimer);
  unlockTransitionTimer = 0;
  curtain.classList.remove("is-opening");
  curtain.classList.add("is-leaving");
  setTimeout(() => {
    curtain.hidden = true;
    curtain.classList.remove("is-leaving");
    go("rose", true);
    $("rose").focus({ preventScroll: true });
  }, 450);
}

function renderGallery() {
  if (galleryRendered) return;
  galleryRendered = true;
  const field = $("galleryField");
  field.innerHTML = galleryImages.map((src, index) =>
    `<button class="gallery-item" type="button" data-gallery-index="${index}" aria-label="Open photo ${index + 1}">
      <img src="${galleryThumbnail(src)}" alt="" loading="lazy" decoding="async" fetchpriority="low">
    </button>`
  ).join("");
  field.addEventListener("click", e => {
    const item = e.target.closest("[data-gallery-index]");
    if (item) openGalleryPhoto(Number(item.dataset.galleryIndex));
  });
  for (const eventName of ["pointerenter", "pointerleave", "focusin", "focusout"]) {
    field.addEventListener(eventName, syncGalleryMotion);
  }
  galleryBodies = [...field.querySelectorAll(".gallery-item")].map(element => ({
    element,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    width: 0,
    height: 0,
    turnIn: 0
  }));
  positionGalleryBodies();
  syncGalleryMotion();
}

function galleryThumbnail(src) {
  return `assets/gallery/optimized/${src.replace(/\.[^.]+$/, ".webp")}`;
}

function galleryOriginal(src) {
  return `assets/gallery/originals/${src}`;
}

function syncGalleryMotion() {
  const field = $("galleryField");
  const moving = galleryVisible &&
    !galleryMotionDisabled &&
    !$("galleryDialog").open &&
    !field.matches(":hover, :focus-within");
  if (moving) {
    startGalleryMotion();
  } else {
    stopGalleryMotion();
  }
}

function positionGalleryBodies() {
  const field = $("galleryField");
  const columns = innerWidth <= 680 ? 4 : Math.ceil(Math.sqrt(galleryBodies.length * 1.7));
  const rows = Math.ceil(galleryBodies.length / columns);
  const width = field.clientWidth;
  const height = field.clientHeight;
  if (!width || !height) return;

  galleryBodies.forEach((body, index) => {
    body.width = body.element.offsetWidth;
    body.height = body.element.offsetHeight;
    const column = index % columns;
    const row = Math.floor(index / columns);
    const halfWidth = body.width / 2 + 14;
    const halfHeight = body.height / 2 + 14;
    const maxX = width - halfWidth;
    const maxY = height - halfHeight;
    const x = columns === 1 ? width / 2 : halfWidth + column * (maxX - halfWidth) / (columns - 1);
    const y = rows === 1 ? height / 2 : halfHeight + row * (maxY - halfHeight) / (rows - 1);
    const heading = Math.random() * Math.PI * 2;
    body.x = x + (Math.random() - .5) * 10;
    body.y = y + (Math.random() - .5) * 10;
    body.speed = 8 + Math.random() * 8;
    body.heading = heading;
    body.targetHeading = heading + (Math.random() - .5) * Math.PI;
    body.vx = Math.cos(heading) * body.speed;
    body.vy = Math.sin(heading) * body.speed;
    body.turnIn = 5 + Math.random() * 6;
    body.element.style.translate = `${body.x}px ${body.y}px`;
  });
}

function startGalleryMotion() {
  if (galleryAnimationFrame || galleryBodies.length === 0) return;
  galleryPreviousTimestamp = 0;
  galleryAnimationFrame = requestAnimationFrame(animateGalleryMotion);
}

function stopGalleryMotion() {
  if (galleryAnimationFrame) cancelAnimationFrame(galleryAnimationFrame);
  galleryAnimationFrame = 0;
  galleryPreviousTimestamp = 0;
}

function animateGalleryMotion(timestamp) {
  galleryAnimationFrame = 0;
  const field = $("galleryField");
  if (!galleryVisible || galleryMotionDisabled || $("galleryDialog").open || field.matches(":hover, :focus-within")) {
    return;
  }
  const delta = galleryPreviousTimestamp ? Math.min((timestamp - galleryPreviousTimestamp) / 1000, .05) : 0;
  galleryPreviousTimestamp = timestamp;

  for (const body of galleryBodies) {
    body.turnIn -= delta;
    if (body.turnIn <= 0) {
      body.targetHeading = Math.random() * Math.PI * 2;
      body.turnIn = 5 + Math.random() * 6;
    }
    const difference = Math.atan2(
      Math.sin(body.targetHeading - body.heading),
      Math.cos(body.targetHeading - body.heading)
    );
    body.heading += Math.sign(difference) * Math.min(Math.abs(difference), delta * .4);
    body.vx = Math.cos(body.heading) * body.speed;
    body.vy = Math.sin(body.heading) * body.speed;
    body.x += body.vx * delta;
    body.y += body.vy * delta;
    bounceGalleryBody(body, field.clientWidth, field.clientHeight);
  }

  resolveGalleryCollisions();
  for (const body of galleryBodies) {
    bounceGalleryBody(body, field.clientWidth, field.clientHeight);
    body.element.style.translate = `${body.x}px ${body.y}px`;
  }
  galleryAnimationFrame = requestAnimationFrame(animateGalleryMotion);
}

function bounceGalleryBody(body, width, height) {
  const halfWidth = body.width / 2 + 14;
  const halfHeight = body.height / 2 + 14;
  let bounced = false;
  if (body.x < halfWidth) {
    body.x = halfWidth;
    body.vx = Math.abs(body.vx);
    bounced = true;
  } else if (body.x > width - halfWidth) {
    body.x = width - halfWidth;
    body.vx = -Math.abs(body.vx);
    bounced = true;
  }
  if (body.y < halfHeight) {
    body.y = halfHeight;
    body.vy = Math.abs(body.vy);
    bounced = true;
  } else if (body.y > height - halfHeight) {
    body.y = height - halfHeight;
    body.vy = -Math.abs(body.vy);
    bounced = true;
  }
  if (bounced) {
    body.heading = Math.atan2(body.vy, body.vx);
    body.targetHeading = body.heading + (Math.random() - .5) * .35;
    body.turnIn = 5 + Math.random() * 6;
  }
}

function setGalleryCollisionHeading(body, heading) {
  body.heading = heading + (Math.random() - .5) * .9;
  body.targetHeading = body.heading + (Math.random() - .5) * .35;
  body.turnIn = 5 + Math.random() * 6;
  body.vx = Math.cos(body.heading) * body.speed;
  body.vy = Math.sin(body.heading) * body.speed;
}

function resolveGalleryCollisions() {
  for (let first = 0; first < galleryBodies.length; first++) {
    const a = galleryBodies[first];
    for (let second = first + 1; second < galleryBodies.length; second++) {
      const b = galleryBodies[second];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const overlapX = (a.width + b.width) / 2 - Math.abs(dx);
      const overlapY = (a.height + b.height) / 2 - Math.abs(dy);
      if (overlapX <= 0 || overlapY <= 0) continue;

      if (overlapX < overlapY) {
        const direction = dx === 0 ? (Math.random() < .5 ? -1 : 1) : Math.sign(dx);
        const separation = overlapX / 2 + .5;
        a.x -= direction * separation;
        b.x += direction * separation;
        setGalleryCollisionHeading(a, Math.atan2(a.vy, -direction * Math.abs(a.vx)));
        setGalleryCollisionHeading(b, Math.atan2(b.vy, direction * Math.abs(b.vx)));
      } else {
        const direction = dy === 0 ? (Math.random() < .5 ? -1 : 1) : Math.sign(dy);
        const separation = overlapY / 2 + .5;
        a.y -= direction * separation;
        b.y += direction * separation;
        setGalleryCollisionHeading(a, Math.atan2(-direction * Math.abs(a.vy), a.vx));
        setGalleryCollisionHeading(b, Math.atan2(direction * Math.abs(b.vy), b.vx));
      }
    }
  }
}

$("galleryDialog").addEventListener("close", syncGalleryMotion);
window.addEventListener("resize", () => {
  if (galleryRendered && !galleryResizeFrame) {
    galleryResizeFrame = requestAnimationFrame(() => {
      galleryResizeFrame = 0;
      positionGalleryBodies();
    });
  }
});

function openGalleryPhoto(index) {
  galleryIndex = (index + galleryImages.length) % galleryImages.length;
  $("galleryFullImage").src = galleryOriginal(galleryImages[galleryIndex]);
  $("galleryFullImage").alt = `Birthday photo ${galleryIndex + 1} of ${galleryImages.length}`;
  $("galleryCaption").textContent = "A little moment from our story";
  if (!$("galleryDialog").open) $("galleryDialog").showModal();
}

$("galleryClose").addEventListener("click", () => $("galleryDialog").close());
$("galleryPrev").addEventListener("click", () => openGalleryPhoto(galleryIndex - 1));
$("galleryNext").addEventListener("click", () => openGalleryPhoto(galleryIndex + 1));
$("galleryDialog").addEventListener("click", e => {
  if (e.target === $("galleryDialog")) $("galleryDialog").close();
});
document.addEventListener("keydown", e => {
  if (!$("galleryDialog").open) return;
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    openGalleryPhoto(galleryIndex - 1);
  }
  if (e.key === "ArrowRight") {
    e.preventDefault();
    openGalleryPhoto(galleryIndex + 1);
  }
});

$("surpriseBtn").addEventListener("click", () => {
  $("surpriseReveal").hidden = false;
  $("surpriseBtn").setAttribute("aria-expanded", "true");
  $("surpriseBtn").hidden = true;
  $("surpriseReveal").querySelector("h2").focus();
  typeSurpriseMessage();
  burst(100);
  heartShower(20);
});

let surpriseMessageTimer = 0;
function typeSurpriseMessage() {
  clearInterval(surpriseMessageTimer);
  const message = "You make my world a little brighter, every day. ♥";
  const output = $("surpriseMessage");
  output.textContent = "";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    output.textContent = message;
    return;
  }

  let index = 0;
  surpriseMessageTimer = setInterval(() => {
    output.textContent = message.slice(0, ++index);
    if (index >= message.length) {
      clearInterval(surpriseMessageTimer);
      surpriseMessageTimer = 0;
    }
  }, 32);
}

function heartShower(count) {
  for (let i = 0; i < count; i++) {
    const heart = document.createElement("span");
    heart.className = "burst-heart";
    heart.textContent = "♥";
    heart.style.left = `${Math.random() * 100}vw`;
    heart.style.bottom = "-30px";
    heart.style.fontSize = `${14 + Math.random() * 24}px`;
    heart.style.animationDelay = `${Math.random() * .8}s`;
    document.body.appendChild(heart);
    heart.addEventListener("animationend", () => heart.remove(), { once: true });
  }
}

const heartCanvas = $("hearts");
const heartContext = heartCanvas.getContext("2d");
const ambientMotion = matchMedia("(prefers-reduced-motion: reduce)");
let ambientFrame = 0;
let ambientPrevious = 0;
function sizeHeartCanvas() {
  if (!heartContext) return;
  heartCanvas.width = innerWidth;
  heartCanvas.height = innerHeight;
}
addEventListener("resize", sizeHeartCanvas);
const ambientHearts = Array.from({ length: 14 }, () => ({
  x: Math.random() * innerWidth,
  y: Math.random() * innerHeight,
  size: 3 + Math.random() * 9,
  speed: .12 + Math.random() * .32,
  drift: (Math.random() - .5) * .22,
  alpha: .08 + Math.random() * .13
}));
function drawAmbientHearts(now) {
  if (document.hidden || ambientMotion.matches) {
    ambientFrame = 0;
    return;
  }
  if (now - ambientPrevious < 1000 / 24) {
    ambientFrame = requestAnimationFrame(drawAmbientHearts);
    return;
  }
  ambientPrevious = now;
  if (!heartContext) {
    heartContext = heartCanvas.getContext("2d");
    sizeHeartCanvas();
  }
  heartContext.clearRect(0, 0, heartCanvas.width, heartCanvas.height);
  ambientHearts.forEach(heart => {
    heart.y -= heart.speed;
    heart.x += heart.drift;
    if (heart.y < -20) {
      heart.y = innerHeight + 20;
      heart.x = Math.random() * innerWidth;
    }
    heartContext.save();
    heartContext.translate(heart.x, heart.y);
    heartContext.scale(heart.size / 12, heart.size / 12);
    heartContext.globalAlpha = heart.alpha;
    heartContext.fillStyle = "#ffdbe4";
    heartContext.beginPath();
    heartContext.moveTo(0, 4);
    heartContext.bezierCurveTo(-12, -4, -8, -12, 0, -6);
    heartContext.bezierCurveTo(8, -12, 12, -4, 0, 4);
    heartContext.fill();
    heartContext.restore();
  });
  ambientFrame = requestAnimationFrame(drawAmbientHearts);
}
function updateAmbientHearts() {
  if (document.hidden || ambientMotion.matches) {
    cancelAnimationFrame(ambientFrame);
    ambientFrame = 0;
    ambientPrevious = 0;
  } else if (!ambientFrame) {
    ambientFrame = requestAnimationFrame(drawAmbientHearts);
  }
}
document.addEventListener("visibilitychange", updateAmbientHearts);
ambientMotion.addEventListener("change", updateAmbientHearts);
updateAmbientHearts();

/* A quiet, canvas-based heart confetti */
function sizeCanvas() {
  if (!confettiContext) return;
  confettiCanvas.width = innerWidth;
  confettiCanvas.height = innerHeight;
}
sizeCanvas();
addEventListener("resize", sizeCanvas);
function burst(count) {
  if (!confettiContext) {
    confettiContext = confettiCanvas.getContext("2d");
    sizeCanvas();
  }
  for (let i = 0; i < Math.min(count, 100); i++) {
    particles.push({
      x: innerWidth / 2,
      y: innerHeight * .58,
      vx: (Math.random() - .5) * 12,
      vy: -Math.random() * 12 - 3,
      size: Math.random() * 4 + 2,
      life: 1,
      color: ["#dfc48a","#ffdbe4","#e58aa5","#ffffff"][i % 4]
    });
  }
  if (!animating) {
    animating = true;
    requestAnimationFrame(drawConfetti);
  }
}
function drawConfetti(now) {
  if (now - confettiPrevious < 1000 / 30) {
    requestAnimationFrame(drawConfetti);
    return;
  }
  const frameScale = confettiPrevious
    ? Math.min((now - confettiPrevious) / (1000 / 60), 2)
    : 1;
  confettiPrevious = now;
  confettiContext.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    p.vy += .22 * frameScale;
    p.vx *= Math.pow(.99, frameScale);
    p.x += p.vx * frameScale;
    p.y += p.vy * frameScale;
    p.life -= .008 * frameScale;
    confettiContext.globalAlpha = p.life;
    confettiContext.fillStyle = p.color;
    confettiContext.save();
    confettiContext.translate(p.x, p.y);
    confettiContext.scale(p.size / 12, p.size / 12);
    confettiContext.beginPath();
    confettiContext.moveTo(0, 4);
    confettiContext.bezierCurveTo(-12, -4, -8, -12, 0, -6);
    confettiContext.bezierCurveTo(8, -12, 12, -4, 0, 4);
    confettiContext.fill();
    confettiContext.restore();
  }
  confettiContext.globalAlpha = 1;
  if (particles.length) requestAnimationFrame(drawConfetti);
  else {
    animating = false;
    confettiPrevious = 0;
  }
}
