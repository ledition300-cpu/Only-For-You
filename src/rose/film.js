const W = 1080,
  H = 1920,
  L = 28,
  canvas = document.querySelector("#roseCanvas");
let c, atlas, halo, small;
let seed = 143;
const random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
function layer(w = W, h = H) {
  const a = document.createElement("canvas");
  a.width = w;
  a.height = h;
  return a.getContext("2d");
}
const clamp = (x) => Math.min(1, Math.max(0, x)),
  S = (a, b, t) => {
    let x = clamp((t - a) / (b - a));
    return x * x * (3 - 2 * x);
  },
  mix = (a, b, t) => a + (b - a) * t;
const { PI, sin, cos, abs, pow } = Math;
function lettering() {
  languages.forEach(([name, s], i) => {
    let x = (i % 8) * 512 + 256,
      y = Math.floor(i / 8) * 128 + 64;
    atlas.font = "58px Georgia, serif";
    atlas.textAlign = "center";
    atlas.direction = /[\u0590-\u08ff]/.test(s) ? "rtl" : "ltr";
    let m = atlas.measureText(s);
    let size = Math.min(
      85,
      (58 * 468) / m.width,
      (58 * 102) / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent),
    );
    atlas.font = size + "px Georgia, serif";
    m = atlas.measureText(s);
    atlas.fillStyle = "white";
    atlas.fillText(
      s,
      x,
      y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
    );
  });
}
function glow(img) {
  c.save();
  c.drawImage(img, 0, 0);
  halo.clearRect(0, 0, 540, 960);
  halo.drawImage(img, 0, 0, 540, 960);
  small.clearRect(0, 0, 180, 320);
  small.drawImage(halo.canvas, 0, 0, 180, 320);
  c.globalCompositeOperation = "lighter";
  c.filter = "blur(5px)";
  c.globalAlpha = 0.48;
  c.drawImage(halo.canvas, 0, 0, W, H);
  c.filter = "blur(30px)";
  c.globalAlpha = 0.44;
  c.drawImage(small.canvas, 0, 0, W, H);
  c.restore();
}
async function init() {
  if (!c) {
    c = canvas.getContext("2d", { alpha: false });
    if (!c) throw Error("Could not initialize the rose canvas.");
    atlas = layer(8 * 512, 18 * 128);
    halo = layer(540, 960);
    small = layer(180, 320);
  }
  await Promise.all(
    ["100px Instrument", "italic 100px Instrument"].map((f) =>
      document.fonts.load(f),
    ),
  );
  lettering();
  let flower = (window.flower = garden(atlas.canvas, random));
  const paint = (t) => {
    air(t);
    fairy(t, false);
    glow(flower(t));
    fairy(t, true);
  };
  window.frame = paint;
  window.cover = () => {
    air(3);
    c.save();
    c.translate(540, 1120);
    c.scale(1.03, 1.03);
    c.translate(-540, -960);
    glow(flower(9.12));
    c.restore();
  };
  window.draw = (t) => {
    frame(t);
    return canvas.toDataURL("image/jpeg", 0.97).split(",")[1];
  };
}
