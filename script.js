// Show the page only when the main images and fonts are ready
const reveal = () => document.body.classList.add("ready");

const loadImage = (src) =>
  new Promise((done) => {
    const image = new Image();
    image.onload = image.onerror = done;
    image.src = src;
  });

Promise.all([
  loadImage("assets/bkgr.webp"),
  loadImage("assets/envelope.png"),
  document.fonts.load('400 1em "Young Serif"'),
  document.fonts.load("600 1em Figtree"),
]).then(reveal, reveal);

setTimeout(reveal, 10000); // safety net for a very slow connection

/* =========================================================
1. Helpers   2. Countdown   3. Dragging
4. Pictures  5. Opening and zoom
Dates and pictures are set in config.js
   ========================================================= */

/* ---------- 1. Helpers ---------- */

const $ = (selector) => document.querySelector(selector);

// ?preview=wait or ?preview=open, for testing
const preview = new URLSearchParams(location.search).get("preview");

let currentScreen = "";
let topLayer = 1; // the last touched item goes on top

function showScreen(id) {
  currentScreen = id;
  document.querySelectorAll("section").forEach((section) => {
    section.classList.toggle("on", section.id === id);
  });
}

/* ---------- 2. Countdown ---------- */

function plural(amount, word) {
  return `${amount} ${word}${amount === 1 ? "" : "s"}`;
}

// Puts the envelope on the path according to how much of the trip has passed
function moveEnvelope(now) {
  const progress = Math.min(1, Math.max(0, (now - DEPART) / (ARRIVE - DEPART)));
  const path = $("#path");
  const point = path.getPointAtLength(progress * path.getTotalLength());
  $("#mail").setAttribute("transform", `translate(${point.x} ${point.y})`);
}

// Runs every second
function update() {
  if (currentScreen === "table") return; // already opened

  const now = Date.now();
  const hasArrived = preview === "open" || (preview !== "wait" && now >= ARRIVE);

  if (hasArrived) {
    showScreen("arrived");
    return;
  }

  showScreen("wait");
  const minutesLeft = Math.max(0, Math.ceil((ARRIVE - now) / 60000));
  const hours = Math.floor(minutesLeft / 60);
  const minutes = minutesLeft % 60;
  $("#count").textContent = `Arriving in ${plural(hours, "hour")} and ${plural(minutes, "minute")}`;
  moveEnvelope(now);
}

/* ---------- 3. Dragging ---------- */

// Lets a finger move the item. A touch without movement counts as a tap.
function makeDraggable(item, onTap) {
  let grab = null; // finger position relative to the item, while touching
  let moved = false;

  item.addEventListener("pointerdown", (event) => {
    grab = { x: event.clientX - item.offsetLeft, y: event.clientY - item.offsetTop };
    moved = false;
    item.setPointerCapture(event.pointerId);
    item.style.zIndex = ++topLayer;
    item.classList.add("drag");
  });

  item.addEventListener("pointermove", (event) => {
    if (!grab) return;
    const x = event.clientX - grab.x;
    const y = event.clientY - grab.y;

    // A tiny wobble of the finger still counts as a tap
    if (Math.hypot(x - item.offsetLeft, y - item.offsetTop) > 6) moved = true;
    if (!moved) return;

    // Keep at least 60px of the item on screen
    item.style.left = `${Math.min(innerWidth - 60, Math.max(60 - item.offsetWidth, x))}px`;
    item.style.top = `${Math.min(innerHeight - 60, Math.max(0, y))}px`;
  });

  const release = () => {
    grab = null;
    item.classList.remove("drag");
  };

  item.addEventListener("pointerup", () => {
    release();
    if (!moved) onTap();
  });
  item.addEventListener("pointercancel", release);
}

/* ---------- 4. Pictures ---------- */

// Places an item below the screen, then lets it float up to its spot
function floatIn(item, { x, y, tilt }) {
  Object.assign(item.style, {
    left: `${x}vw`,
    top: "105vh",
    transform: `rotate(${tilt}deg)`,
    zIndex: ++topLayer,
  });
  $("#table").append(item);
  item.offsetWidth; // forces the browser to notice the starting position
  item.style.top = `${y}vh`;
}

function addPicture(picture) {
  const frame = document.createElement("div");
  frame.className = "item pic";
  frame.style.width = `${picture.width}vw`;

  const image = new Image();
  image.alt = picture.file;
  image.src = picture.file;

  // If the file is not found, show its name instead
  image.addEventListener("error", () => {
    const placeholder = document.createElement("div");
    placeholder.className = "missing";
    placeholder.textContent = picture.file;
    image.replaceWith(placeholder);
  });

  frame.append(image);
  floatIn(frame, picture);
  makeDraggable(frame, () => {
    if (image.isConnected) openZoom(picture.file);
  });
}

/* ---------- 5. Opening and zoom ---------- */

function openLetter() {
  $("#env").classList.add("opening");

  // Wait for the envelope to fade out, then add one picture every 400 ms
  setTimeout(() => {
    showScreen("table");
    PICTURES.forEach((picture, index) => {
      setTimeout(() => addPicture(picture), index * 80);
    });
  }, 1000);
}

function openZoom(file) {
  $("#zoom-image").src = file;
  $("#zoom").hidden = false;
}

// once: true stops a double tap from opening everything twice
$("#env").addEventListener("click", openLetter, { once: true });
$("#close").addEventListener("click", () => ($("#zoom").hidden = true));

// download the pictures in advance
PICTURES.forEach((picture) => (new Image().src = picture.file));

update();
setInterval(update, 1000);