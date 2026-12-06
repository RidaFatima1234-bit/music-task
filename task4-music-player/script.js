// To add your own songs, copy your mp3 files into the "songs" folder
// and add a new line to this list.
const songs = [
  { title: "Morning Light", artist: "Sample Artist", file: "songs/morning-light.wav" },
  { title: "Slow River",    artist: "Sample Artist", file: "songs/slow-river.wav" },
  { title: "City Lights",   artist: "Sample Artist", file: "songs/city-lights.wav" }
];

const audio = document.getElementById("audio");
const titleEl = document.getElementById("title");
const artistEl = document.getElementById("artist");
const coverEl = document.getElementById("cover");
const playBtn = document.getElementById("playBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const autoplayBtn = document.getElementById("autoplayBtn");
const progress = document.getElementById("progress");
const volume = document.getElementById("volume");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");
const playlistEl = document.getElementById("playlist");

let index = 0;
let isPlaying = false;
let shuffle = false;
let autoplay = true;

function formatTime(seconds) {
  if (isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return m + ":" + (s < 10 ? "0" : "") + s;
}

function buildPlaylist() {
  playlistEl.innerHTML = "";
  songs.forEach(function (song, i) {
    const li = document.createElement("li");
    li.innerHTML = "<span>" + song.title + " <small>- " + song.artist + "</small></span><span class='len'>--:--</span>";
    li.addEventListener("click", function () {
      loadSong(i);
      play();
    });
    playlistEl.appendChild(li);

    // read each song's length for the playlist
    const temp = new Audio(song.file);
    temp.addEventListener("loadedmetadata", function () {
      li.querySelector(".len").textContent = formatTime(temp.duration);
    });
  });
}

function loadSong(i) {
  index = i;
  const song = songs[index];
  audio.src = song.file;
  titleEl.textContent = song.title;
  artistEl.textContent = song.artist;
  progress.value = 0;
  currentTimeEl.textContent = "0:00";
  durationEl.textContent = "0:00";
  Array.from(playlistEl.children).forEach(function (li, n) {
    li.classList.toggle("active", n === index);
  });
}

function play() {
  audio.play();
  isPlaying = true;
  playBtn.innerHTML = "&#10074;&#10074;";
  playBtn.title = "Pause";
  coverEl.classList.add("spin");
}

function pause() {
  audio.pause();
  isPlaying = false;
  playBtn.innerHTML = "&#9654;";
  playBtn.title = "Play";
  coverEl.classList.remove("spin");
}

function nextSong() {
  let next;
  if (shuffle && songs.length > 1) {
    do { next = Math.floor(Math.random() * songs.length); } while (next === index);
  } else {
    next = (index + 1) % songs.length;
  }
  loadSong(next);
  play();
}

function prevSong() {
  // if the song has played for a few seconds, restart it first
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  loadSong((index - 1 + songs.length) % songs.length);
  play();
}

playBtn.addEventListener("click", function () { isPlaying ? pause() : play(); });
nextBtn.addEventListener("click", nextSong);
prevBtn.addEventListener("click", prevSong);

shuffleBtn.addEventListener("click", function () {
  shuffle = !shuffle;
  shuffleBtn.classList.toggle("active", shuffle);
});
autoplayBtn.addEventListener("click", function () {
  autoplay = !autoplay;
  autoplayBtn.classList.toggle("active", autoplay);
});

// progress bar
audio.addEventListener("loadedmetadata", function () {
  durationEl.textContent = formatTime(audio.duration);
});
audio.addEventListener("timeupdate", function () {
  if (audio.duration) {
    progress.value = (audio.currentTime / audio.duration) * 100;
    currentTimeEl.textContent = formatTime(audio.currentTime);
  }
});
progress.addEventListener("input", function () {
  if (audio.duration) audio.currentTime = (progress.value / 100) * audio.duration;
});

// volume
audio.volume = volume.value;
volume.addEventListener("input", function () { audio.volume = volume.value; });

// when a song ends
audio.addEventListener("ended", function () {
  if (autoplay) nextSong();
  else pause();
});

buildPlaylist();
loadSong(0);
