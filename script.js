/* =========================================================
1. Helpers   2. Countdown   3. Hearts   4. Dragging
5. Photos and player        6. Opening and zoom
Settings (dates, songs, photos) are in config.js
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
    // Only touch the class when needed, so animations don't restart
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

/* ---------- 3. Hearts ---------- */

// Bursts `amount` hearts from the point (x, y)
function throwHearts(amount, x, y, spread) {
  for (let i = 0; i < amount; i++) {
    const heart = document.createElement("span");
    heart.className = "heart";
    heart.textContent = "\u2665\uFE0E";
    heart.style.left = `${x}px`;
    heart.style.top = `${y}px`;
    heart.style.fontSize = `${14 + Math.random() * 22}px`;
    heart.style.setProperty("--dx", `${(Math.random() - 0.5) * spread}px`);
    heart.style.setProperty("--dy", `${-60 - Math.random() * spread}px`);
    heart.style.setProperty("--r", `${(Math.random() - 0.5) * 60}deg`);
    heart.addEventListener("animationend", () => heart.remove());
    document.body.append(heart);
  }
}

/* ---------- 4. Dragging ---------- */

// item: what moves. handle: where the finger grabs it. onTap: optional.
function makeDraggable(item, handle, onTap) {
  let grab = null; // finger position relative to the item, while touching
  let moved = false;

  handle.addEventListener("pointerdown", (event) => {
    grab = { x: event.clientX - item.offsetLeft, y: event.clientY - item.offsetTop };
    moved = false;
    handle.setPointerCapture(event.pointerId);
    item.style.zIndex = ++topLayer;
    item.classList.add("drag");
  });

  handle.addEventListener("pointermove", (event) => {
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

  handle.addEventListener("pointerup", () => {
    release();
    if (!moved && onTap) onTap();
  });
  handle.addEventListener("pointercancel", release);
}

/* ---------- 5. Photos and player ---------- */

// Adds an item in the middle of the screen, then lets it fly to its place
function popIn(item, { x, y, tilt }) {
  Object.assign(item.style, { left: "30vw", top: "35vh", transform: "scale(0.2)" });
  $("#table").append(item);
  item.offsetWidth; // forces the browser to notice the starting position
  Object.assign(item.style, {
    left: `${x}vw`,
    top: `${y}vh`,
    transform: `rotate(${tilt}deg)`,
    zIndex: ++topLayer,
  });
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
  popIn(frame, picture);
  makeDraggable(frame, frame, () => {
    if (image.isConnected) openZoom(picture.file);
  });
}

function addPlayer() {
  const player = $("#player-template").content.firstElementChild.cloneNode(true);
  player.querySelector("#play").href = PLAYLIST;

  SONGS.forEach((song) => {
    const row = document.createElement("li");
    const link = document.createElement("a");
    const artist = document.createElement("small");

    link.href = song.url || PLAYLIST;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = song.title;
    artist.textContent = song.artist;

    link.append(artist);
    row.append(link);
    player.querySelector("#tracks").append(row);
  });

  popIn(player, PLAYER_POSITION);
  // Dragged by its top only, so the song list can scroll
  makeDraggable(player, player.querySelector("#handle"));
}

/* ---------- 6. Opening and zoom ---------- */

function openLetter() {
  $("#env").classList.add("opening");

  // Wait for the envelope animation to finish
  setTimeout(() => {
    showScreen("table");
    throwHearts(40, innerWidth / 2, innerHeight * 0.55, innerWidth);

    const additions = [...PICTURES.map((picture) => () => addPicture(picture)), addPlayer];
    additions.forEach((add, index) => setTimeout(add, index * 250));
  }, 1000);
}

function openZoom(file) {
  $("#zoom-image").src = file;
  $("#zoom").hidden = false;
}

// once: true stops a double tap from opening everything twice
$("#env").addEventListener("click", openLetter, { once: true });
$("#close").addEventListener("click", () => ($("#zoom").hidden = true));

// Secret: tapping the flying envelope releases hearts
$("#mail").addEventListener("click", (event) => throwHearts(8, event.clientX, event.clientY, 160));

update();
setInterval(update, 1000);