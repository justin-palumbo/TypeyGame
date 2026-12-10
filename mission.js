// Shared by the quiz games (Most and Least, Count Distinct): the craft that right answers
// fuel and wrong ones put at risk, the strike X's under the pad, and the trip from scene to
// scene. A game makes one with makeMission(settings, ask), where `ask` puts up a new
// question, then calls start() and stop(), and for each answer right(el) or wrong(showAnswer).
//
// `settings` (from config.js): answersToLaunch, strikes (0 for none), and optionally
// firstScene (a scene's name; otherwise the first scene) and firstCraft (a craft's name).

function makeMission(settings, ask) {
  const NEXT_MS = 1200; // after a right answer, the pause before the next question
  const SHOW_RIGHT_MS = 1600; // after a wrong answer, how long the right answer glows
  const REBUILD_MS = 3000; // after an explosion, the wait before a new craft lands
  // An X drawn twice: thick in the outline color, then thinner on top in white (or red, once struck).
  const STRIKE = `<svg class="strike" viewBox="0 0 40 40" aria-hidden="true">
    <path d="M9 9 L31 31 M31 9 L9 31" stroke="#1b1b1b" stroke-width="13" stroke-linecap="round" />
    <path class="strike-fill" d="M9 9 L31 31 M31 9 L9 31" stroke-width="7" stroke-linecap="round" />
  </svg>`;

  const strikesEl = document.getElementById("strikes");

  let scene = 0; // index into CONFIG.scenes
  let fuel = 0; // right answers since the last launch
  let strikes = 0; // wrong answers since this craft arrived
  let strikeEls = [];
  let timer = 0;

  return { start, stop, right, wrong };

  function start() {
    document.body.classList.remove("no-rocket"); // the craft is the whole reward here
    strikesEl.innerHTML = STRIKE.repeat(settings.strikes);
    strikeEls = [...strikesEl.children];
    strikesEl.hidden = settings.strikes === 0;
    scene = Math.max(0, CONFIG.scenes.findIndex((s) => s.name === settings.firstScene));
    fuel = 0;
    setStrikes(0);
    Craft.visit(scene, settings.answersToLaunch, settings.firstCraft);
    ask();
  }

  // Back to the title screen: stop anything still on its way.
  function stop() {
    clearTimeout(timer);
    strikesEl.hidden = true;
    Craft.stop();
    Page.stopConfetti();
    Sound.stop();
  }

  // A right answer (`el` is what was picked) adds a slice of fuel. A full tank launches the
  // craft, with confetti from `el`, and a new one lands in the next scene.
  function right(el) {
    Sound.chime(Sound.SCALE[fuel % Sound.SCALE.length]);
    Sound.chime(Sound.SCALE[(fuel + 2) % Sound.SCALE.length], 0.12);
    fuel++;
    Craft.setFuel(fuel);

    if (fuel < settings.answersToLaunch) {
      timer = setTimeout(ask, NEXT_MS);
      return;
    }
    Sound.fanfare();
    Page.confetti(el);
    const flightMs = Craft.launch();
    timer = setTimeout(() => {
      // Change scenes once the craft is off screen, so it lands somewhere new.
      scene = (scene + 1) % CONFIG.scenes.length;
      newCraft();
    }, Math.max(CONFIG.celebrationMs, flightMs));
  }

  // A wrong answer earns a strike, then `showAnswer` lights up the right one before the next
  // question. The fuel stays where it is, unless that was the last strike: then the craft
  // explodes, fuel and all, and a new one lands in the same scene.
  function wrong(showAnswer) {
    if (CONFIG.soundOnMistake) Sound.uhOh();
    const out = settings.strikes > 0 && strikes + 1 >= settings.strikes;
    if (settings.strikes > 0) {
      setStrikes(strikes + 1);
      strikeEls[strikes - 1].animate(Page.POP, { duration: 400, easing: "ease-out" });
    }

    timer = setTimeout(() => {
      showAnswer();
      if (out) {
        Craft.explode();
        timer = setTimeout(newCraft, REBUILD_MS);
      } else {
        timer = setTimeout(ask, SHOW_RIGHT_MS);
      }
    }, 400);
  }

  // A fresh craft lands in the current scene, with an empty tank and no strikes.
  function newCraft() {
    fuel = 0;
    setStrikes(0);
    Craft.visit(scene, settings.answersToLaunch);
    ask();
  }

  function setStrikes(n) {
    strikes = n;
    strikeEls.forEach((el, i) => el.classList.toggle("struck", i < strikes));
  }
}
