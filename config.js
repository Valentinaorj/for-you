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
  { file: "photo-1.jpg", width: 42, x: 4, y: 8, tilt: -8 },
  { file: "photo-2.jpg", width: 40, x: 54, y: 6, tilt: 7 },
  { file: "photo-3.jpg", width: 40, x: 56, y: 34, tilt: -5 },
  { file: "letter-1.jpg", width: 56, x: 8, y: 24, tilt: 3 },
];

const PLAYER_POSITION = { x: 9, y: 54, tilt: -2 };