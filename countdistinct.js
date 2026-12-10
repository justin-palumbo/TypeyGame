// Count Distinct: a row of shapes on a card (`shapes` of them), colored with crayons from a
// box, using 1 up to `mostColors` different colors (each equally likely). Press how many
// different colors there are, on the number keys or keypad, or click one of the buttons.
// Right answers fuel the craft and wrong ones are strikes (see mission.js).
// Settings are under `countDistinct` in config.js; the title screen calls CountDistinct.start() and .stop().

const CountDistinct = (() => {
  // Crayola's classic box (without white, which was hard to tell from the card).
  const CRAYONS = {
    black: "#1b1b1b",
    blue: "#1f75fe",
    green: "#1cac78",
    yellow: "#fce883",
    red: "#ee204d",
    orange: "#ff7538",
    purple: "#926eae",
    brown: "#b4674d",
  };

  // Each shape, drawn in a 100 × 100 box.
  const SHAPES = [
    `<rect x="18" y="18" width="64" height="64" />`, // square
    `<rect x="6" y="28" width="88" height="44" />`, // rectangle, lying down
    `<rect x="28" y="6" width="44" height="88" />`, // rectangle, standing up
    `<path d="M16 86 V14 L86 86 Z" />`, // right triangle
    `<path d="M50 12 L93 86 H7 Z" />`, // equilateral triangle
    `<circle cx="50" cy="50" r="24" />`, // small circle
    `<circle cx="50" cy="50" r="44" />`, // big circle
    `<polygon points="${polygon(5, 44, 54)}" />`, // pentagon
    `<polygon points="${polygon(6, 44, 50)}" />`, // hexagon
  ];

  const settings = CONFIG.countDistinct;
  const ANSWERS = Array.from({ length: settings.mostColors }, (_, i) => i + 1); // 1, 2, 3...
  const mission = makeMission(settings, ask);

  const quizEl = document.getElementById("quiz");
  const promptEl = document.getElementById("quiz-prompt");
  const choicesEl = document.getElementById("quiz-choices");

  let answer = 1; // how many different colors there are
  let keyEls = [];
  let waiting = false; // true while showing how an answer went

  return { start, stop };

  function start() {
    quizEl.hidden = false;
    mission.start();
    window.addEventListener("keydown", onKey);
    choicesEl.addEventListener("click", onClick);
  }

  // Back to the title screen: clear away the question and anything still on its way.
  function stop() {
    window.removeEventListener("keydown", onKey);
    choicesEl.removeEventListener("click", onClick);
    mission.stop();
    quizEl.hidden = true;
    choicesEl.replaceChildren();
  }

  // A new question: pick how many colors, pick that many crayons, then color the random
  // shapes so every one of those crayons is used at least once.
  function ask() {
    waiting = false;
    answer = ANSWERS[Math.floor(Math.random() * ANSWERS.length)];
    const crayons = Page.shuffle(Object.values(CRAYONS)).slice(0, answer);
    const colors = Page.shuffle([
      ...crayons,
      ...Array.from({ length: settings.shapes - answer }, () => crayons[Math.floor(Math.random() * answer)]),
    ]);

    const keyWord = document.createElement("span");
    keyWord.className = "quiz-word";
    keyWord.textContent = "colors";
    promptEl.replaceChildren("How many ", keyWord, "?");

    const card = document.createElement("div");
    card.className = "shape-card";
    card.innerHTML = colors.map((color) => {
      const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      return `<svg viewBox="0 0 100 100" aria-hidden="true"><g class="shape" fill="${color}">${shape}</g></svg>`;
    }).join("");

    const keys = document.createElement("div");
    keys.className = "count-keys";
    keyEls = ANSWERS.map((n) => {
      const key = document.createElement("div");
      key.className = "choice-key count-key";
      key.dataset.answer = n;
      key.textContent = n;
      return key;
    });
    keys.append(...keyEls);

    const round = document.createElement("div");
    round.className = "count-round";
    round.setAttribute("aria-label", `${answer} different colors`);
    round.append(card, keys);
    choicesEl.replaceChildren(round);
    [...card.children].forEach((el, i) =>
      el.animate(Page.ENTER, { duration: 350, delay: i * 70, easing: "ease-out", fill: "backwards" }));
  }

  // The number keys along the top and the keypad both give "1", "2", "3"...
  function onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return; // leave grown-up shortcuts alone
    e.preventDefault(); // no scrolling, tabbing, etc.
    if (e.repeat) return;
    const n = Number(e.key);
    if (ANSWERS.includes(n)) choose(n);
  }

  function onClick(e) {
    const key = e.target.closest(".count-key");
    if (key) choose(Number(key.dataset.answer));
  }

  // The right number glows and pops; a wrong one wiggles and fades, then the right one glows.
  function choose(n) {
    if (waiting) return;
    waiting = true;
    Sound.wake();
    const picked = keyEls[n - 1];
    if (n === answer) {
      picked.classList.add("right");
      picked.animate(Page.POP, { duration: 400, easing: "ease-out" });
      mission.right(picked);
    } else {
      picked.classList.add("wrong");
      if (CONFIG.wiggleOnMistake) picked.animate(Page.WIGGLE, { duration: 400 });
      mission.wrong(() => keyEls[answer - 1].classList.add("right"));
    }
  }

  // Points of a regular polygon with `sides` sides, radius `r`, centered at (50, cy),
  // one point straight up.
  function polygon(sides, r, cy) {
    return Array.from({ length: sides }, (_, i) => {
      const a = (2 * Math.PI * i) / sides - Math.PI / 2;
      return `${(50 + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
  }
})();
