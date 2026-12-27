/* ============================================
   LIVING ASCII PORTRAIT ENGINE
   Video frames -> brightness -> ASCII letters
   ============================================ */

const CONFIG = {
  columns: 120,               // letters in one row
  cellWidth: 8,
  cellHeight: 8,
  characters: ['.', ':', '*', '+', '%', '#', '@'],   // dark to bright
  frameDelay: 83,             // milliseconds (12 fps)
  duration: 5 * 60 * 1000,    // 5 minutes
};

const canvas = document.getElementById("portrait");
const screen = canvas.getContext("2d");
const voice = document.getElementById("voice");

const rows = Math.floor(
  (CONFIG.columns * CONFIG.cellWidth * FRAMES.height) /
    FRAMES.width /
    CONFIG.cellHeight
);
canvas.width = CONFIG.columns * CONFIG.cellWidth;
canvas.height = rows * CONFIG.cellHeight;

// Small hidden canvas: one pixel = one letter
const sampler = document.createElement("canvas");
sampler.width = CONFIG.columns;
sampler.height = rows;
const pixels = sampler.getContext("2d", { willReadFrequently: true });

const sheet = new Image();
let endTime = 0;

/** Pick the frame: plays forward, then backward */
function frameIndex(time) {
  const cycle = 2 * FRAMES.count - 2;
  const step = Math.floor(time / CONFIG.frameDelay) % cycle;
  return step < FRAMES.count ? step : cycle - step;
}

/** Convert RGB colour into brightness from 0 to 1 */
function brightness(r, g, b) {
  const luminance = 0.3 * r + 0.59 * g + 0.11 * b;
  return Math.min(1, Math.max(0, (luminance - 30) / 200));
}

/** Copy one video frame into the sampler */
function sampleFrame(index) {
  pixels.drawImage(
    sheet,
    (index % 8) * FRAMES.width,
    Math.floor(index / 8) * FRAMES.height,
    FRAMES.width,
    FRAMES.height,
    0,
    0,
    CONFIG.columns,
    rows
  );
  return pixels.getImageData(0, 0, CONFIG.columns, rows).data;
}

/** Draw every letter of the portrait */
function paint(data) {
  screen.clearRect(0, 0, canvas.width, canvas.height);
  screen.font = "bold 9px sans-serif";
  screen.textBaseline = "top";

  for (let i = 0; i < data.length; i += 4) {
    const value = brightness(data[i], data[i + 1], data[i + 2]);

    const cell = i / 4;
    const x = (cell % CONFIG.columns) * CONFIG.cellWidth;
    const y = Math.floor(cell / CONFIG.columns) * CONFIG.cellHeight;
    const letter = Math.round(value * (CONFIG.characters.length - 1));

    const shade = Math.floor(45 + value * 210);
    screen.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
    screen.fillText(
      CONFIG.characters[letter],
      ...place(cell, x, y, canvas.width, canvas.height)
    );
  }
}

// Shuruaat: bikhre characters milkar portrait banate hain
const INTRO=3500;let born=null,p=0;
function place(i,x,y,w,h){const r=k=>{const v=Math.sin(i*k)*43758.5453;return v-Math.floor(v)};
 const e=1-Math.pow(1-p,3);return [r(12.98)*w*(1-e)+x*e,r(78.23)*h*(1-e)+y*e]}
function intro(t){if(born===null)born=t;p=Math.min(1,(t-born)/INTRO)}

/** Main animation loop */
function animate(time) {
  if (endTime && time > endTime) {
    voice.pause();
    endTime = 0;
    return;
  }
  intro(time);
  paint(sampleFrame(frameIndex(Math.max(0, time - born - INTRO))));
  requestAnimationFrame(animate);
}

/** One tap starts the voice and the 5 minute timer */
function start() {
  if (endTime) return;
  const stopped = voice.currentTime > 0;
  endTime = performance.now() + CONFIG.duration;
  voice.currentTime = 0;
  voice.play().catch(() => {});
  if (stopped) requestAnimationFrame(animate);
}

sheet.onload = () => requestAnimationFrame(animate);
sheet.src = FRAMES.image;
addEventListener("click", start);

// Tap par browser full screen
addEventListener('click',()=>{document.documentElement.requestFullscreen?.().catch(()=>{})});
