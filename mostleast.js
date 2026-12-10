// Most and Least: three boxes, A, B and C, each hold a different number of the same picture
// (from 1 up to `largestCount`). The question asks which has the most (or the fewest);
// answer with the A, B or C key, or a click.
// Right answers fuel the craft and wrong ones are strikes (see mission.js).
// Settings are under `mostAndLeast` in config.js; the title screen calls MostLeast.start() and .stop().

const MostLeast = (() => {
  const LABELS = ["A", "B", "C"];
  // Spots in each box's 3×3 grid (row / column), laid out like the dots on dice.
  const DICE = {
    1: ["2 / 2"],
    2: ["1 / 1", "3 / 3"],
    3: ["1 / 1", "2 / 2", "3 / 3"],
    4: ["1 / 1", "1 / 3", "3 / 1", "3 / 3"],
    5: ["1 / 1", "1 / 3", "2 / 2", "3 / 1", "3 / 3"],
    6: ["1 / 1", "2 / 1", "3 / 1", "1 / 3", "2 / 3", "3 / 3"],
  };

  const settings = CONFIG.mostAndLeast;
  const pictures = Object.keys(CONFIG.pictures).filter((name) => !settings.skipPictures.includes(name));
  const counts = Array.from({ length: settings.largestCount }, (_, i) => i + 1); // 1, 2, 3...
  const mission = makeMission(settings, ask);

  const quizEl = document.getElementById("quiz");
  const promptEl = document.getElementById("quiz-prompt");
  const choicesEl = document.getElementById("quiz-choices");

  let picture = "";
  let answer = 0; // index of the right box
  let choiceEls = [];
  let waiting = false; // true while showing how an answer went

  return { start, stop };

  // Every game begins in the first scene, the one behind the title screen, with its own
  // special craft (Artemis I) on the pad.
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

  // A new question: a different picture, and three different counts in a random order.
  function ask() {
    waiting = false;
    picture = pickPicture();
    const shown = Page.shuffle([...counts]).slice(0, 3);
    const most = Math.random() < 0.5;
    answer = shown.indexOf(most ? Math.max(...shown) : Math.min(...shown));

    const keyWord = document.createElement("span");
    keyWord.className = "quiz-word";
    keyWord.textContent = most ? "most" : "fewest";
    promptEl.replaceChildren("Which has ", keyWord, "?");

    choiceEls = shown.map((count, i) => {
      const box = document.createElement("div");
      box.className = "choice-box";
      box.append(...DICE[count].map((spot) => {
        const img = new Image();
        img.src = CONFIG.pictures[picture];
        img.alt = "";
        img.style.gridArea = spot;
        return img;
      }));
      const key = document.createElement("div");
      key.className = "choice-key";
      key.textContent = LABELS[i];
      const choice = document.createElement("div");
      choice.className = "choice";
      choice.dataset.index = i;
      choice.setAttribute("aria-label", `${LABELS[i]}: ${count}`);
      choice.append(box, key);
      return choice;
    });
    choicesEl.replaceChildren(...choiceEls);
    choiceEls.forEach((el, i) =>
      el.animate(Page.ENTER, { duration: 350, delay: i * 80, easing: "ease-out", fill: "backwards" }));
  }

  // Any picture but the last one, so each question looks new.
  function pickPicture() {
    const others = pictures.filter((name) => name !== picture);
    const pool = others.length ? others : pictures;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return; // leave grown-up shortcuts alone
    e.preventDefault(); // no scrolling, tabbing, etc.
    if (e.repeat) return;
    const i = LABELS.indexOf(e.key.toUpperCase());
    if (i >= 0) choose(i);
  }

  function onClick(e) {
    const choice = e.target.closest(".choice");
    if (choice) choose(Number(choice.dataset.index));
  }

  // The right box glows and pops; a wrong pick wiggles and fades, then the right box glows.
  function choose(i) {
    if (waiting) return;
    waiting = true;
    Sound.wake();
    if (i === answer) {
      const el = choiceEls[answer];
      el.classList.add("right");
      el.animate(Page.POP, { duration: 400, easing: "ease-out" });
      mission.right(el);
    } else {
      choiceEls[i].classList.add("wrong");
      if (CONFIG.wiggleOnMistake) choiceEls[i].animate(Page.WIGGLE, { duration: 400 });
      mission.wrong(() => choiceEls[answer].classList.add("right"));
    }
  }
})();
