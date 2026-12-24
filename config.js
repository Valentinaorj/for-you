/* Everything you are likely to change lives in this file. */

// Times are written in Iraq time (+03:00)
const DEPART = new Date("2026-12-24T01:00:00+03:00"); // when you send the link
const ARRIVE = new Date("2026-12-25T00:00:00+03:00"); // midnight, night of the 24th

const PLAYLIST = "https://open.spotify.com/playlist/58OrDMsyo5ikKP5F6TEBXI";

// url is optional: without it, the song opens the whole playlist
const SONGS = [
  { title: "Song one", artist: "Artist", url: "" },
  { title: "Song two", artist: "Artist", url: "" },
  { title: "Song three", artist: "Artist", url: "" },
];

// width and x are % of screen width, y is % of screen height, tilt is in degrees.
// Later items land on top of earlier ones.
const PICTURES = [
  { file: "assets/image1.webp", width: 42, x: 40, y: 6, tilt: 5 },
  { file: "assets/image2.webp", width: 42, x: 50, y: 12, tilt: -3 },
  { file: "assets/image3.webp", width: 42, x: 30, y: 18, tilt: 8 },
  { file: "assets/letter.webp", width: 80, x: 10, y: 40, tilt: -4 },
];

const PLAYER_POSITION = { x: 9, y: 58, tilt: -2 };