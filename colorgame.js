// The Color Game: a coloring-book page (see coloringpages.js). Click a shape to pick it, then
// click a paint on the palette (or point at it and press Enter) to fill it. Undo takes back the last change, Start over
// clears the page (and can be undone too), and Next picture moves on. Every page starts out
// all white each time it's shown. The title screen calls ColorGame.start() and .stop().

const ColorGame = (() => {
  const PAINTS = [
    "#e63946", "#f77f00", "#ffd23f", "#2dc653", "#8ecae6",
    "#1982c4", "#7b2cbf", "#ff8fab", "#8b5e34", "#1b1b1b",
    "#ffffff", // white, which also works as an eraser for one shape
  ];
  // Where each paint sits on the palette (its drawing is 320 × 210): around the edge, clear
  // of the thumb hole, with white in the middle.
  const SPOTS = [
    [70, 85], [105, 52], [150, 38], [197, 40], [240, 55],
    [272, 88], [275, 130], [245, 163], [200, 172], [155, 168],
    [165, 105],
  ];
  const SVG_NS = "http://www.w3.org/2000/svg";

  const gameEl = document.getElementById("color-game");
  const pageEl = document.getElementById("coloring-page");
  const paintsEl = document.getElementById("paints");
  const undoBtn = document.getElementById("undo-color");
  const resetBtn = document.getElementById("reset-page");
  const nextBtn = document.getElementById("next-page");

  // Each page is drawn once, and wiped clean whenever it's shown. `history` is its undo
  // list: each entry is a list of [shape, the fill it had before].
  const pages = COLORING_PAGES.map(({ svg }) => {
    const holder = document.createElement("div");
    holder.innerHTML = svg;
    return { svg: holder.firstElementChild, history: [] };
  });

  let current = 0; // index into pages
  let picked = null; // the shape picked for coloring
  let highlight = null; // the dashed outline drawn over it

  makePaints();

  return { start, stop };

  function start() {
    gameEl.hidden = false;
    showPage();
    pageEl.addEventListener("click", onPageClick);
    paintsEl.addEventListener("click", onPaintClick);
    undoBtn.addEventListener("click", undo);
    resetBtn.addEventListener("click", reset);
    nextBtn.addEventListener("click", next);
    window.addEventListener("keydown", onKey);
  }

  // Back to the title screen.
  function stop() {
    pageEl.removeEventListener("click", onPageClick);
    paintsEl.removeEventListener("click", onPaintClick);
    undoBtn.removeEventListener("click", undo);
    resetBtn.removeEventListener("click", reset);
    nextBtn.removeEventListener("click", next);
    window.removeEventListener("keydown", onKey);
    pick(null);
    gameEl.hidden = true;
    Sound.stop();
  }

  function makePaints() {
    paintsEl.replaceChildren(...PAINTS.map((color, i) => {
      const [cx, cy] = SPOTS[i];
      const blob = document.createElementNS(SVG_NS, "circle");
      blob.setAttribute("class", "paint");
      blob.setAttribute("cx", cx);
      blob.setAttribute("cy", cy);
      blob.setAttribute("r", 20);
      blob.setAttribute("fill", color);
      blob.dataset.color = color;
      return blob;
    }));
  }

  // Shows the current page, all white, with nothing to undo.
  function showPage() {
    pick(null);
    const page = pages[current];
    page.svg.querySelectorAll(".region").forEach((shape) => (shape.style.fill = ""));
    page.history = [];
    pageEl.replaceChildren(page.svg);
  }

  // Clicking a shape picks it; clicking anything else (or between pages) lets go.
  function onPageClick(e) {
    Sound.wake();
    const shape = e.target.closest(".region");
    pick(shape);
    if (shape) Sound.chime(Sound.SCALE[0], 0, 0.15);
  }

  function onPaintClick(e) {
    const blob = e.target.closest(".paint");
    if (blob) usePaint(blob);
  }

  // Enter uses the paint the mouse pointer is resting on, just like clicking it.
  function onKey(e) {
    if (e.key !== "Enter" || e.repeat) return;
    const blob = paintsEl.querySelector(".paint:hover");
    if (!blob) return;
    e.preventDefault();
    usePaint(blob);
  }

  // Fills the picked shape with this paint, or wiggles it if no shape is picked yet.
  function usePaint(blob) {
    Sound.wake();
    if (!picked) {
      blob.animate(Page.WIGGLE, { duration: 400 }); // nothing to color yet: pick a shape first
      return;
    }
    blob.animate(Page.POP, { duration: 300, easing: "ease-out" });
    paint([[picked, blob.dataset.color]]);
    Sound.chime(Sound.SCALE[2 + Math.floor(Math.random() * 6)]);
  }

  // Applies [shape, color] changes as one undoable step.
  function paint(changes) {
    pages[current].history.push(changes.map(([shape]) => [shape, shape.style.fill]));
    changes.forEach(([shape, color]) => (shape.style.fill = color));
  }

  function undo(e) {
    e.currentTarget.blur(); // so a later Space or Enter doesn't press it again
    Sound.wake();
    const step = pages[current].history.pop();
    if (!step) {
      undoBtn.animate(Page.WIGGLE, { duration: 400 });
      return;
    }
    step.forEach(([shape, fill]) => (shape.style.fill = fill));
    Sound.chime(Sound.SCALE[1], 0, 0.3);
  }

  // Clears the whole page back to white, as one step that Undo can bring back.
  function reset(e) {
    e.currentTarget.blur();
    Sound.wake();
    const colored = [...pages[current].svg.querySelectorAll(".region")].filter((shape) => shape.style.fill);
    if (!colored.length) return;
    paint(colored.map((shape) => [shape, ""]));
    pick(null);
    [4, 2, 0].forEach((note, i) => Sound.chime(Sound.SCALE[note], i * 0.08, 0.3));
  }

  function next(e) {
    e.currentTarget.blur();
    Sound.wake();
    current = (current + 1) % pages.length;
    showPage();
    Sound.fanfare();
  }

  // Marks `shape` (or nothing) as picked, with a moving dashed outline drawn over the whole
  // page, so it shows even where other shapes overlap it.
  function pick(shape) {
    highlight?.remove();
    highlight = null;
    picked = shape;
    if (!shape) return;

    const svg = shape.ownerSVGElement;
    const m = svg.getScreenCTM().inverse().multiply(shape.getScreenCTM()); // shape's place on the page
    highlight = shape.cloneNode(false);
    highlight.removeAttribute("style");
    highlight.setAttribute("class", "highlight");
    highlight.setAttribute("transform", `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})`);
    svg.append(highlight);
  }
})();
