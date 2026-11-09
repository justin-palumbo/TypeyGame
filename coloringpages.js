// The Color Game's coloring pages, drawn as SVG 800 wide and 500 tall: black outlines on white.
// Every shape with class "region" can be picked and filled with a paint. "ink" lines and
// "ink-text" are only drawing: clicks pass through them to the shape underneath.
// Shapes are painted in order, so later ones sit in front.

const COLORING_PAGES = (() => {
  const sun = (x, y, r) => {
    const rays = Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      const at = (d) => `${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`;
      return `M${at(r + 10)} L${at(r + 24)}`;
    }).join(" ");
    return `<path class="ink" d="${rays}" /><circle class="region" cx="${x}" cy="${y}" r="${r}" />`;
  };

  const cloud = (x, y, s = 1) =>
    `<path class="region" transform="translate(${x} ${y}) scale(${s})"
       d="M0 30 C-18 30 -18 6 0 6 C4 -12 30 -16 40 -2 C52 -16 80 -8 78 10 C96 12 96 30 78 30 Z" />`;

  // A trunk and a round top, standing on (x, y).
  const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
      <rect class="region" x="-8" y="-50" width="16" height="50" />
      <circle class="region" cx="0" cy="-74" r="34" />
    </g>`;

  // A wheel and its hub.
  const wheel = (cx, cy, r) =>
    `<circle class="region" cx="${cx}" cy="${cy}" r="${r}" /><circle class="region" cx="${cx}" cy="${cy}" r="${Math.round(r * 0.35)}" />`;

  // --- The race track ------------------------------------------------------

  // A race car facing right, about 180 wide before scaling, with its top-left at (x, y).
  const raceCar = (x, y, s, number) => `<g transform="translate(${x} ${y}) scale(${s})">
      <rect class="region" x="12" y="12" width="6" height="12" />
      <rect class="region" x="0" y="4" width="30" height="9" rx="2" />
      <path class="region" d="M8 44 V28 Q10 20 28 18 L72 16 L88 4 L114 4 L124 16 L160 20 Q180 24 182 38 V44 Z" />
      <path class="region" d="M92 8 L111 8 L119 16 L86 16 Z" />
      <path class="region" d="M128 22 L168 26 L170 33 L130 30 Z" />
      <circle class="region" cx="55" cy="31" r="10" />
      <text class="ink-text" x="55" y="36" font-size="14">${number}</text>
      ${wheel(42, 44, 16)}
      ${wheel(148, 44, 16)}
    </g>`;

  // A traffic cone with a stripe, standing on (x, y).
  const cone = (x, y) => `<rect class="region" x="${x - 20}" y="${y}" width="40" height="7" rx="2" />
      <path class="region" d="M${x - 14} ${y} L${x - 4} ${y - 40} H${x + 4} L${x + 14} ${y} Z" />
      <path class="region" d="M${x - 9.5} ${y - 17} L${x - 7} ${y - 26} H${x + 7} L${x + 9.5} ${y - 17} Z" />`;

  const raceTrack = `<svg class="coloring" viewBox="0 0 800 500" aria-label="Race cars on a track">
      <rect class="region" width="800" height="250" />
      ${sun(690, 70, 36)}
      ${cloud(110, 60)}
      ${cloud(400, 45, 0.9)}
      <path class="region" d="M0 250 C80 170 200 170 300 250 Z" />
      <path class="region" d="M560 250 C650 185 740 185 800 225 V250 Z" />
      <path class="region" d="M240 250 C340 160 480 160 560 250 Z" />
      ${tree(150, 200, 0.7)}
      ${tree(400, 185, 0.6)}

      <path class="ink" d="M620 140 V100" />
      <path class="region" d="M620 100 L654 110 L620 120 Z" />
      <path class="region" d="M505 175 L620 140 L735 175 Z" />
      <rect class="region" x="520" y="175" width="200" height="75" />
      <path class="ink" d="M530 200 H710 M530 225 H710" />

      <rect class="region" y="250" width="800" height="250" />
      <path class="region" d="M0 330 C250 285 550 285 800 330 V440 C550 400 250 400 0 440 Z" />
      <path class="ink dashed" d="M0 385 C250 343 550 343 800 385" />

      ${raceCar(90, 300, 1.25, 7)}
      ${raceCar(430, 318, 1.25, 3)}

      ${tree(40, 492, 0.9)}
      ${cone(690, 478)}
      ${cone(752, 478)}
    </svg>`;

  // --- The Space Needle ----------------------------------------------------

  // A building standing on the ground at y 440, with a grid of windows.
  const building = (x, top, w) => {
    const h = 440 - top;
    const cols = Math.max(1, Math.floor((w - 12) / 22));
    const rows = Math.floor((h - 30) / 30);
    const gap = (w - cols * 12) / (cols + 1);
    let windows = "";
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = (x + gap + c * (12 + gap)).toFixed(1);
        windows += `<rect class="region" x="${wx}" y="${top + 14 + r * 30}" width="12" height="16" />`;
      }
    }
    return `<rect class="region" x="${x}" y="${top}" width="${w}" height="${h}" />${windows}`;
  };

  const spaceNeedle = `<svg class="coloring" viewBox="0 0 800 500" aria-label="The Space Needle in front of a city">
      <rect class="region" width="800" height="440" />
      ${sun(90, 70, 32)}
      ${cloud(600, 60)}
      ${cloud(190, 95, 0.8)}
      <path class="region" d="M380 340 L560 120 L740 340 Z" />
      <path class="region" d="M512 179 L560 120 L608 179 L590 170 L574 184 L560 168 L546 184 L530 170 Z" />

      ${building(20, 260, 70)}
      ${building(100, 210, 60)}
      ${building(170, 300, 50)}
      ${building(380, 240, 70)}
      ${building(460, 285, 90)}
      <path class="ink" d="M590 200 V172" />
      <circle class="region" cx="590" cy="168" r="5" />
      ${building(560, 200, 60)}
      ${building(630, 250, 80)}
      ${building(720, 305, 70)}

      <path class="region" d="M270 440 L292 305 L286 178 L314 178 L308 305 L330 440 L316 440 L300 318 L284 440 Z" />
      <ellipse class="region" cx="300" cy="305" rx="13" ry="4" />
      <path class="region" d="M297 128 L300 60 L303 128 Z" />
      <path class="region" d="M282 141 Q300 120 318 141 Z" />
      <path class="region" d="M252 172 L262 148 H338 L348 172 Z" />
      <ellipse class="region" cx="300" cy="146" rx="52" ry="10" />
      <ellipse class="region" cx="300" cy="176" rx="72" ry="14" />

      <rect class="region" y="440" width="800" height="60" />
      ${tree(40, 494, 0.8)}
      ${tree(470, 494, 0.7)}
      ${tree(760, 494, 0.8)}
    </svg>`;

  // --- The steam train -----------------------------------------------------

  // A passenger car on the rails, starting at x.
  const coach = (x) => `<path class="region" d="M${x - 8} 290 Q${x + 100} 260 ${x + 208} 290 Z" />
      <rect class="region" x="${x}" y="290" width="200" height="80" rx="4" />
      ${[0, 1, 2, 3].map((i) => `<rect class="region" x="${x + 16 + i * 46}" y="304" width="32" height="30" rx="4" />`).join("")}
      <rect class="region" x="${x}" y="350" width="200" height="9" />
      <rect class="region" x="${x + 8}" y="368" width="184" height="8" />
      ${[30, 62, 138, 170].map((d) => wheel(x + d, 384, 14)).join("")}`;

  const ties = Array.from({ length: 29 }, (_, i) => `<rect class="ink" x="${i * 28 + 4}" y="402" width="12" height="26" />`).join("");

  const steamTrain = `<svg class="coloring" viewBox="0 0 800 500" aria-label="A steam train pulling passenger cars">
      <rect class="region" width="800" height="330" />
      ${sun(100, 70, 34)}
      ${cloud(300, 60)}
      ${cloud(520, 90, 0.8)}
      <path class="region" d="M0 330 C120 230 280 230 400 330 Z" />
      <path class="region" d="M300 330 C450 210 650 210 800 300 V330 Z" />
      <rect class="region" y="330" width="800" height="170" />
      <rect class="region" y="400" width="800" height="30" />
      ${ties}
      <rect class="region" y="396" width="800" height="6" />

      ${coach(40)}
      ${coach(270)}
      <path class="ink" d="M240 366 H270 M470 366 H496" />

      <rect class="region" x="496" y="360" width="252" height="12" />
      <path class="region" d="M744 360 L786 398 H744 Z" />
      <rect class="region" x="580" y="288" width="140" height="72" />
      <path class="region" d="M682 288 L676 236 H710 L704 288 Z" />
      <path class="region" d="M620 288 Q620 262 640 262 Q660 262 660 288 Z" />
      <rect class="region" x="718" y="282" width="26" height="84" rx="6" />
      <circle class="region" cx="731" cy="270" r="11" />
      <rect class="region" x="500" y="250" width="80" height="110" />
      <rect class="region" x="490" y="238" width="100" height="16" rx="4" />
      <rect class="region" x="518" y="268" width="44" height="34" rx="4" />
      ${wheel(550, 372, 26)}
      ${wheel(615, 372, 26)}
      ${wheel(700, 384, 14)}
      <path class="ink" d="M550 380 H615" />

      <circle class="region" cx="693" cy="214" r="16" />
      <circle class="region" cx="712" cy="182" r="22" />
      <circle class="region" cx="744" cy="145" r="29" />
    </svg>`;

  // --- Artemis II launching -------------------------------------------------

  // A person standing on (x, y), cheering (arms up) or not. A scientist wears a long lab
  // coat and glasses, and holds a clipboard.
  const person = (x, y, { s = 1, cheer = true, scientist = false } = {}) => `<g transform="translate(${x} ${y}) scale(${s})">
      <rect class="region" x="-9" y="-28" width="7" height="28" />
      <rect class="region" x="2" y="-28" width="7" height="28" />
      ${scientist
        ? `<path class="region" d="M-14 -62 H14 L17 -18 H-17 Z" /><path class="ink" d="M0 -62 V-20" />`
        : `<path class="region" d="M-12 -62 H12 L13 -28 H-13 Z" />`}
      <path class="ink" d="${cheer ? "M-11 -58 L-24 -82 M11 -58 L24 -82" : "M-12 -58 L-20 -36 M12 -58 L18 -44"}" />
      <circle class="region" cx="0" cy="-74" r="11" />
      <path class="region" d="M-11 -76 Q0 -94 11 -76 Q0 -83 -11 -76 Z" />
      ${scientist
        ? `<path class="ink" d="M-1.5 -74 H1.5" /><circle class="ink" cx="-5" cy="-74" r="3.5" /><circle class="ink" cx="5" cy="-74" r="3.5" />
           <rect class="region" x="14" y="-56" width="15" height="19" rx="2" /><path class="ink" d="M17 -50 H26 M17 -45 H26" />`
        : ""}
    </g>`;

  const artemisLaunch = `<svg class="coloring" viewBox="0 0 800 500" aria-label="Artemis II launching">
      <rect class="region" width="800" height="400" />
      ${cloud(70, 60)}
      ${cloud(560, 70, 0.9)}
      <rect class="region" y="400" width="800" height="100" />

      <path class="ink" d="M317 70 V42" />
      <circle class="region" cx="317" cy="38" r="5" />
      <rect class="region" x="300" y="70" width="34" height="302" />
      <path class="ink" d="M300 70 L334 100 L300 130 L334 160 L300 190 L334 220 L300 250 L334 280 L300 310 L334 340 L300 370" />
      <rect class="region" x="334" y="120" width="34" height="7" />
      <rect class="region" x="334" y="250" width="26" height="7" />

      <rect class="region" x="290" y="372" width="260" height="28" />

      <rect class="region" x="620" y="336" width="160" height="26" />
      <rect class="region" x="626" y="316" width="32" height="20" />
      <rect class="region" x="632" y="320" width="14" height="9" />
      <rect class="region" x="742" y="316" width="32" height="20" />
      <rect class="region" x="754" y="320" width="14" height="9" />
      <rect class="region" x="620" y="362" width="66" height="34" rx="12" />
      <rect class="region" x="714" y="362" width="66" height="34" rx="12" />
      ${[636, 653, 670, 730, 747, 764].map((cx) => `<circle class="region" cx="${cx}" cy="379" r="7" />`).join("")}

      <!-- The rocket, lifting off: drawn like the game's Artemis I, a little bigger. -->
      <g transform="translate(365 82) scale(1.05)">
        <path class="region" d="M48 238 C44 268 58 282 65 306 C72 282 86 268 82 238 Z" />
        <path class="region" d="M55 238 C54 258 61 268 65 282 C69 268 76 258 75 238 Z" />
        <path class="region" d="M20 238 C16 268 28 282 31 306 C34 282 46 268 42 238 Z" />
        <path class="region" d="M88 238 C84 268 96 282 99 306 C102 282 114 268 110 238 Z" />

        <path class="region" d="M22 104 C22 92 26 86 31 82 C36 86 40 92 40 104 Z" />
        <rect class="region" x="22" y="104" width="18" height="122" />
        <path class="region" d="M21 226 H41 L44 238 H18 Z" />
        <path class="region" d="M90 104 C90 92 94 86 99 82 C104 86 108 92 108 104 Z" />
        <rect class="region" x="90" y="104" width="18" height="122" />
        <path class="region" d="M89 226 H109 L112 238 H86 Z" />

        <path class="region" d="M50 230 H60 L62 238 H48 Z" />
        <path class="region" d="M70 230 H80 L82 238 H68 Z" />
        <rect class="region" x="46" y="222" width="38" height="8" />
        <rect class="region" x="44" y="74" width="42" height="148" />
        <path class="ink" d="M44 118 H86 M44 170 H86" />
        <path class="region" d="M44 74 L51 58 H79 L86 74 Z" />
        <rect class="region" x="51" y="44" width="28" height="14" />
        <path class="region" d="M52 44 L59 24 H71 L78 44 Z" />
        <circle class="region" cx="65" cy="35" r="3.5" />
        <path class="ink" d="M65 24 V8" />
        <ellipse class="region" cx="65" cy="15" rx="4" ry="6" />
        <path class="region" d="M62 8 L65 2 L68 8 Z" />
      </g>

      ${cloud(250, 378, 1.3)}
      ${cloud(470, 382, 1.2)}

      ${person(55, 478)}
      ${person(100, 482, { cheer: false })}
      ${person(150, 478, { scientist: true, cheer: false })}
      ${person(198, 484, { s: 0.75 })}
      <path class="ink" d="M232 456 V482 M304 456 V482" />
      <rect class="region" x="222" y="432" width="92" height="26" rx="4" />
      <text class="ink-text" x="268" y="450" font-size="13">GO ARTEMIS!</text>
    </svg>`;

  // --- Monkey astronauts ---------------------------------------------------

  // A four-pointed twinkle centered on (x, y).
  const star = (x, y, r = 9) =>
    `<path class="region" d="M${x} ${y - r} Q${x + 2} ${y - 2} ${x + r} ${y} Q${x + 2} ${y + 2} ${x} ${y + r} Q${x - 2} ${y + 2} ${x - r} ${y} Q${x - 2} ${y - 2} ${x} ${y - r} Z" />`;

  // A monkey's face centered on (x, y): ears, head, muzzle, eyes and a smile.
  const monkeyFace = (x, y) => `<circle class="region" cx="${x - 25}" cy="${y - 2}" r="9" />
      <circle class="region" cx="${x + 25}" cy="${y - 2}" r="9" />
      <circle class="region" cx="${x}" cy="${y}" r="22" />
      <ellipse class="region" cx="${x}" cy="${y + 8}" rx="15" ry="11" />
      <circle class="region" cx="${x - 7}" cy="${y - 5}" r="3.5" />
      <circle class="region" cx="${x + 7}" cy="${y - 5}" r="3.5" />
      <path class="ink" d="M${x - 6} ${y + 11} Q${x} ${y + 17} ${x + 6} ${y + 11}" />`;

  const monkeySpacewalk = `<svg class="coloring" viewBox="0 0 800 500" aria-label="Two monkey astronauts, Hank and Stick">
      <defs><clipPath id="stick-window"><circle cx="150" cy="300" r="60" /></clipPath></defs>
      <rect class="region" width="800" height="500" />
      ${[[60, 60], [200, 40], [330, 90], [470, 40], [520, 210], [770, 260], [700, 420], [560, 460], [350, 470], [250, 170], [90, 450], [770, 40]]
        .map(([x, y]) => star(x, y)).join("")}

      <path class="region" fill-rule="evenodd"
            d="M520 120 A120 28 0 1 0 760 120 A120 28 0 1 0 520 120 Z M560 120 A80 16 0 1 0 720 120 A80 16 0 1 0 560 120 Z" />
      <circle class="region" cx="640" cy="120" r="60" />
      <path class="ink" d="M586 98 Q640 110 694 98 M582 128 Q640 140 698 128" />
      <path class="region" d="M520 120 A120 28 0 0 0 760 120 L720 120 A80 16 0 0 1 560 120 Z" />

      <path class="ink" d="M140 230 V200" />
      <rect class="region" x="60" y="160" width="160" height="40" />
      <path class="ink" d="M100 160 V200 M140 160 V200 M180 160 V200 M60 180 H220" />
      <path class="region" d="M32 290 L6 270 V360 L32 340 Z" />
      <rect class="region" x="30" y="230" width="260" height="170" rx="40" />
      <rect class="region" x="232" y="270" width="46" height="84" rx="8" />
      <circle class="region" cx="150" cy="300" r="60" />
      <!-- Stick, suited up like Hank, leaning on the window's sill to peer out. -->
      <g clip-path="url(#stick-window)">
        <rect class="region" x="104" y="320" width="18" height="30" rx="9" />
        <rect class="region" x="178" y="320" width="18" height="30" rx="9" />
        <rect class="region" x="114" y="314" width="72" height="64" rx="18" />
        <ellipse class="region" cx="150" cy="315" rx="24" ry="6" />
        <circle class="region" cx="150" cy="282" r="34" />
        ${monkeyFace(150, 284)}
        <circle class="ink" cx="150" cy="282" r="34" />
        <rect class="region" x="134" y="327" width="32" height="13" rx="3" />
        <text class="ink-text" x="150" y="337.5" font-size="10">Stick</text>
        <rect class="region" x="137" y="345" width="26" height="12" rx="3" />
        <circle class="region" cx="114" cy="348" r="9" />
        <circle class="region" cx="186" cy="348" r="9" />
      </g>
      <circle class="ink" cx="150" cy="300" r="60" />

      <path class="ink" d="M278 312 C320 390 360 280 404 342" />

      <rect class="region" x="394" y="282" width="76" height="72" rx="12" />
      <rect class="region" x="404" y="360" width="22" height="50" rx="10" />
      <rect class="region" x="438" y="360" width="22" height="50" rx="10" />
      <rect class="region" x="400" y="404" width="30" height="16" rx="6" />
      <rect class="region" x="436" y="404" width="30" height="16" rx="6" />
      <rect class="region" x="400" y="300" width="64" height="70" rx="18" />
      <rect class="region" x="364" y="296" width="44" height="18" rx="9" transform="rotate(50 404 305)" />
      <circle class="region" cx="378" cy="276" r="9" />
      <rect class="region" x="456" y="312" width="40" height="18" rx="9" transform="rotate(20 460 321)" />
      <circle class="region" cx="496" cy="335" r="9" />
      <ellipse class="region" cx="432" cy="304" rx="26" ry="7" />
      <circle class="region" cx="432" cy="270" r="36" />
      ${monkeyFace(432, 272)}
      <circle class="ink" cx="432" cy="270" r="36" />
      <rect class="region" x="416" y="318" width="32" height="13" rx="3" />
      <text class="ink-text" x="432" y="328.5" font-size="10">Hank</text>
      <rect class="region" x="418" y="338" width="28" height="16" rx="3" />
    </svg>`;

  // --- The blimp race ------------------------------------------------------

  // Speed lines trailing behind a craft whose tail is at (x, y).
  const speedLines = (x, y) => `<path class="ink" d="M${x - 12} ${y - 14} H${x - 52} M${x - 18} ${y} H${x - 70} M${x - 12} ${y + 14} H${x - 52}" />`;

  // The GOOD YEAR blimp, facing right (nose at the right).
  const goodYear = (x, y, s) => `${speedLines(x, y + 40 * s)}<g transform="translate(${x} ${y}) scale(${s})">
      <path class="region" d="M30 20 L6 4 H-6 L4 30 Z" />
      <path class="region" d="M30 60 L6 76 H-6 L4 50 Z" />
      <rect class="region" x="60" y="66" width="44" height="20" rx="8" />
      ${[72, 82, 92].map((cx) => `<circle class="region" cx="${cx}" cy="77" r="3.5" />`).join("")}
      <path class="region" d="M0 40 C10 20 42 6 86 6 C132 6 162 18 162 40 C162 62 132 74 86 74 C42 74 10 60 0 40 Z" />
      <path class="ink" d="M140 14 C148 30 148 50 140 66" />
      <text class="ink-text" x="84" y="46" font-size="15">GOOD YEAR</text>
      <path class="ink" d="M60 76 H52" />
      <ellipse class="region" cx="51" cy="76" rx="2.5" ry="9" />
    </g>`;

  // A steampunk zeppelin, facing right: a ribbed hull, a boat-shaped gondola with
  // portholes, a gear and a smokestack, and a big propeller at the tail.
  const zeppelin = (x, y, s) => `${speedLines(x - 10 * s, y + 38 * s)}<g transform="translate(${x} ${y}) scale(${s})">
      <path class="region" d="M30 22 L6 4 H-4 L4 32 Z" />
      <path class="region" d="M30 54 L6 72 H-4 L4 44 Z" />
      <ellipse class="region" cx="-8" cy="38" rx="4" ry="22" />
      <circle class="region" cx="-8" cy="38" r="6" />
      <path class="ink" d="M80 66 L72 82 M140 66 L148 82" />
      <rect class="region" x="96" y="70" width="10" height="14" />
      <path class="region" d="M60 82 H160 L148 102 H72 Z" />
      ${[84, 104, 124].map((cx) => `<circle class="region" cx="${cx}" cy="91" r="4.5" />`).join("")}
      <circle class="region" cx="146" cy="91" r="7" />
      <circle class="region" cx="146" cy="91" r="2.5" />
      <path class="region" d="M0 38 C0 18 30 8 100 8 C170 8 200 18 210 38 C200 58 170 68 100 68 C30 68 0 58 0 38 Z" />
      <path class="ink" d="M50 10 Q42 38 50 66 M100 8 Q92 38 100 68 M150 10 Q142 38 150 66" />
      <rect class="region" x="20" y="34" width="180" height="8" />
      <circle class="region" cx="94" cy="64" r="6" />
      <circle class="region" cx="82" cy="56" r="8" />
    </g>`;

  // A tiny one-seat airship like the White Dwarf, facing right, with its pilot pedaling a
  // propeller in a light frame underneath.
  const whiteDwarf = (x, y, s) => `${speedLines(x, y + 22 * s)}<g transform="translate(${x} ${y}) scale(${s})">
      <path class="region" d="M18 12 L2 0 H-6 L2 18 Z" />
      <path class="region" d="M18 32 L2 44 H-6 L2 26 Z" />
      <path class="region" d="M0 22 C6 8 30 2 60 2 C92 2 110 10 116 22 C110 34 92 42 60 42 C30 42 6 36 0 22 Z" />
      <path class="ink" d="M40 41 L52 72 L78 72 L84 41 M52 72 L66 41" />
      <ellipse class="region" cx="40" cy="70" rx="3" ry="12" />
      <path class="ink" d="M42 70 H52" />
      <path class="region" d="M58 72 L60 56 H74 L76 72 Z" />
      <circle class="region" cx="67" cy="49" r="8" />
      <path class="region" d="M59 47 Q67 36 75 47 Z" />
      <path class="ink" d="M64 64 L72 80 M70 64 L62 80" />
    </g>`;

  const blimpRace = `<svg class="coloring" viewBox="0 0 800 500" aria-label="Three blimps racing over the countryside">
      <rect class="region" width="800" height="400" />
      ${sun(740, 60, 28)}
      ${cloud(40, 70, 0.8)}
      ${cloud(420, 40, 0.8)}
      <path class="region" d="M0 340 L120 180 L240 340 Z" />
      <path class="region" d="M160 340 L320 140 L480 340 Z" />
      <path class="region" d="M282 187 L320 140 L358 187 L344 180 L332 192 L320 178 L308 192 L296 180 Z" />
      <path class="region" d="M400 340 L540 200 L680 340 Z" />
      <path class="region" d="M512 228 L540 200 L568 228 L556 222 L546 232 L534 222 L524 232 Z" />
      <path class="region" d="M600 340 L720 220 L800 300 V340 Z" />
      <path class="region" d="M0 400 C150 330 300 330 450 400 Z" />
      <path class="region" d="M350 400 C500 320 650 320 800 380 V400 Z" />

      <path class="region" d="M0 400 H300 L260 500 H0 Z" />
      <path class="region" d="M300 400 H560 L600 500 H260 Z" />
      <path class="region" d="M560 400 H800 V500 H600 Z" />
      <path class="ink" d="M340 412 L322 488 M390 412 L382 488 M440 412 L442 488 M490 412 L502 488 M540 412 L562 488" />
      <path class="ink" d="M0 474 H80 M10 464 V484 M40 464 V484 M70 464 V484" />
      <path class="region" d="M82 422 L125 394 L168 422 Z" />
      <rect class="region" x="90" y="422" width="70" height="50" />
      <rect class="region" x="112" y="442" width="26" height="30" />
      <path class="region" d="M168 410 Q180 394 192 410 Z" />
      <rect class="region" x="168" y="410" width="24" height="62" />
      ${tree(660, 470, 0.7)}
      ${tree(730, 484, 0.8)}

      ${whiteDwarf(70, 220, 1.1)}
      ${zeppelin(290, 150, 0.95)}
      ${goodYear(560, 80, 1.1)}
    </svg>`;

  return [
    { name: "race track", svg: raceTrack },
    { name: "space needle", svg: spaceNeedle },
    { name: "steam train", svg: steamTrain },
    { name: "artemis launch", svg: artemisLaunch },
    { name: "monkey spacewalk", svg: monkeySpacewalk },
    { name: "blimp race", svg: blimpRace },
  ];
})();
