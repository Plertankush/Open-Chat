import { type ArtifactStyle, fontsOf, onAccent } from "../style";
import { escapeHtml, markdownToHtml } from "./html";
import { splitDeck } from "../slides";

/**
 * The deck as one HTML file: full-screen slides, arrow keys and swipe to move, and a print layout of one slide per
 * 16:9 page, so the same file is the HTML slideshow and the source of the PDF slides.
 */

const SCRIPT = `
const slides = [...document.querySelectorAll(".slide")];
let index = Math.max(0, Math.min(slides.length - 1, Number(location.hash.slice(1)) - 1 || 0));
const show = (next) => {
  index = Math.max(0, Math.min(slides.length - 1, next));
  slides.forEach((slide, position) => { slide.hidden = position !== index; });
  document.getElementById("count").textContent = (index + 1) + " / " + slides.length;
  history.replaceState(null, "", "#" + (index + 1));
};
addEventListener("keydown", (event) => {
  if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(event.key)) show(index + 1);
  if (["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key)) show(index - 1);
});
let startX = 0;
addEventListener("touchstart", (event) => { startX = event.touches[0].clientX; });
addEventListener("touchend", (event) => {
  const delta = event.changedTouches[0].clientX - startX;
  if (Math.abs(delta) > 40) show(index + (delta < 0 ? 1 : -1));
});
document.getElementById("next").onclick = () => show(index + 1);
document.getElementById("prev").onclick = () => show(index - 1);
show(index);
`;

function styles(style: ArtifactStyle): string {
  const fonts = fontsOf(style).css;
  const scale = style.headingScale / 1.2;
  const covered = style.cover === "none" ? "" : `.slide:first-child{background:${style.accent};color:${onAccent(style)}}\n.slide:first-child h1,.slide:first-child h2,.slide:first-child a{color:inherit}`;
  const headings = style.headingStyle === "caps" ? ".slide h1,.slide h2{text-transform:uppercase;letter-spacing:.04em}" : style.headingStyle === "bar" ? `.slide h1,.slide h2{border-left:.5vw solid ${style.accent};padding-left:.6em}` : style.headingStyle === "underline" ? `.slide h1,.slide h2{border-bottom:.5vh solid ${style.accent};padding-bottom:.2em}` : "";
  return `
*{box-sizing:border-box}
html,body{margin:0;height:100%;background:${style.background};color:${style.text};font-family:${fonts.body}}
.slide{min-height:100vh;padding:6vh 8vw;display:flex;flex-direction:column;justify-content:center;border-top:1.2vh solid ${style.accent}}
${covered}
.slide h1,.slide h2{font-family:${fonts.heading};color:${style.heading};font-size:clamp(${Math.round(28 * scale)}px,${(5 * scale).toFixed(2)}vw,${Math.round(56 * scale)}px);line-height:1.15;margin:0 0 .5em}
${headings}
.slide p,.slide li{font-size:clamp(16px,2.4vw,28px);line-height:${style.lineHeight}}
.slide a{color:${style.link}}
.slide ul,.slide ol{padding-left:1.2em}
.slide table{border-collapse:collapse;font-size:clamp(14px,2vw,22px)}
.slide th,.slide td{border:1px solid ${style.border};padding:.4em .8em;text-align:left}
.slide pre{background:${style.codeBackground};color:${style.codeText};border-radius:${style.radius}px;padding:1em;overflow:auto;font-size:clamp(12px,1.8vw,20px)}
.slide code{font-family:${fonts.code}}
#bar{position:fixed;bottom:2vh;right:3vw;display:flex;gap:8px;align-items:center;font-size:14px;color:${style.muted}}
#bar button{border:1px solid ${style.border};background:${style.background};color:${style.text};border-radius:${Math.min(style.radius, 12)}px;padding:6px 12px;cursor:pointer}
@page{size:1280px 720px;margin:0}
@media print{
  .slide[hidden]{display:flex!important}
  .slide{height:720px;min-height:0;page-break-after:always;break-after:page;padding:48px 64px;border-top-width:8px}
  #bar{display:none}
}
`;
}

type SlidesHtmlOptions = { title: string; style: ArtifactStyle };

/** The deck as a complete HTML slideshow in the chosen style. */
export function toSlidesHtml(markdown: string, { title, style }: SlidesHtmlOptions): string {
  const slides = splitDeck(markdown)
    .map((text) => `<section class="slide">${markdownToHtml(text.split(/^\s*notes?:/im)[0])}</section>`)
    .join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>${styles(style)}</style>
</head>
<body>
${slides}
<div id="bar"><button id="prev" type="button" aria-label="Previous slide">&larr;</button><span id="count"></span><button id="next" type="button" aria-label="Next slide">&rarr;</button></div>
<script>${SCRIPT}</script>
</body>
</html>
`;
}
