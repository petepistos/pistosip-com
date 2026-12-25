// How PCS Uses AI: a click on a box opens the box on the same page and plays a short scene.
// Each scene is a drawing, a list of movements, and the sentences that explain the movements.
(() => {
  const grid = document.querySelector('.ai-grid');
  if (!grid || !Element.prototype.animate) return;

  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const GOLD = '#ebc77c', BLUE = '#8fd3ff', GREEN = '#47b985', RED = '#ea7466', AMBER = '#f0a94b', PAPER = '#f7f9fb', INK = '#14263b', LINE = '#4b6480', PANEL = '#172c45';

  // ---------- drawing helpers ----------
  const at = (x, y, inner) => `<g transform="translate(${x} ${y})">${inner}</g>`;
  const g = (cls, inner) => `<g class="${cls}">${inner}</g>`;
  const box = (x, y, w, h, r, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
  const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
  const line = (cls, d, color, width = 2.5) => `<path class="${cls}" d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>`;
  const words = (x, y, text, size = 16, fill = PAPER, more = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${more}>${text}</text>`;
  const mid = 'text-anchor="middle"';
  const core = (x, y) => at(x, y, g('core', `${dot(0, 0, 34, '#0e2138')}${dot(0, 0, 34, 'none', `class="ring" stroke="${GOLD}" stroke-width="3" stroke-dasharray="10 9"`)}<path class="spark" d="M0-20 5-5 20 0 5 5 0 20-5 5-20 0-5-5Z" fill="${GOLD}"/>`));
  const person = (cls, x, y, color, a, b) => at(x, y, g(cls, `${dot(0, -14, 11, color)}<path d="M-20 18a20 20 0 0 1 40 0Z" fill="${color}"/>`) + words(0, 38, a, 15, PAPER, mid) + (b ? words(0, 55, b, 15, PAPER, mid) : ''));
  const range = (n) => [...Array(n).keys()];

  // ---------- movements ----------
  const show = [{ opacity: 0 }, { opacity: 1 }];
  const hide = [{ opacity: 1 }, { opacity: 0 }];
  const rise = [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }];
  const pop = [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.15)', offset: .7 }, { opacity: 1, transform: 'scale(1)' }];
  const draw = [{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: .97, opacity: 1, offset: .03 }, { strokeDashoffset: 0, opacity: 1 }];
  const wipe = [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }];
  const fly = (x, y, s = .3) => [{ opacity: 1, transform: 'none' }, { opacity: 1, offset: .8 }, { opacity: 0, transform: `translate(${x}px, ${y}px) scale(${s})` }];
  const spin = [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }];
  const beat = [{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }];

  // ---------- scenes ----------
  const scenes = {
    policy: {
      title: 'PCS turns three facts about a company into a written access control policy.',
      art: () => {
        const facts = ['Insurance agency', '42 employees', 'Microsoft 365'];
        return box(14, 62, 168, 172, 10, PANEL, `stroke="${LINE}"`) + words(28, 90, 'Company profile', 16, GOLD, 'font-weight="700"') +
          facts.map((f, i) => at(28, 104 + i * 42, box(0, 0, 140, 32, 6, '#23405f') + words(9, 21, f, 14.5)) +
            at(28, 104 + i * 42, g(`copy${i}`, box(0, 0, 140, 32, 6, GOLD) + words(9, 21, f, 14.5, INK)))).join('') +
          core(236, 150) +
          g('doc', box(292, 22, 174, 256, 6, PAPER) + words(308, 52, 'Access control', 17, INK, 'font-weight="700"') + words(308, 73, 'policy', 17, INK, 'font-weight="700"')) +
          range(8).map((i) => box(308, 90 + i * 18, [138, 122, 142, 96, 138, 130, 142, 74][i], 8, 4, [1, 4, 6].includes(i) ? GOLD : '#b9c7d5', `class="ln${i}"`)).join('') +
          at(308, 92, g('pen', `<path d="M0 6 22-20l9 7L9 13l-12 4Z" fill="${BLUE}" stroke="${INK}"/>`)) +
          at(430, 246, g('seal', dot(0, 0, 25, GOLD) + line('tick', 'M-11 0-3 9 12-9', INK, 5)));
      },
      moves: () => [
        ['.core', pop, 300, 700], ['.ring', spin, 300, 5600, 'linear'],
        ...range(3).flatMap((i) => [[`.copy${i}`, show, 900 + i * 420, 200], [`.copy${i}`, fly(138, 30 - i * 42), 1150 + i * 420, 850, 'ease-in']]),
        ['.spark', beat, 1900, 500], ['.spark', beat, 2350, 500], ['.spark', beat, 2800, 500],
        ['.doc', [{ opacity: 0, transform: 'translate(-60px, 20px) scale(.5)' }, { opacity: 1, transform: 'none' }], 3000, 900],
        ...range(8).map((i) => [`.ln${i}`, wipe, 3900 + i * 330, 330, 'linear']),
        ['.pen', show, 3700, 200],
        ['.pen', range(8).flatMap((i) => [{ transform: `translate(0, ${i * 18}px)`, offset: i / 8 }, { transform: `translate(${[138, 122, 142, 96, 138, 130, 142, 74][i]}px, ${i * 18}px)`, offset: (i + .9) / 8 }]).concat({ transform: 'translate(74px, 126px)', offset: 1 }), 3900, 2640, 'linear'],
        ['.pen', hide, 6600, 300],
        ['.seal', [{ opacity: 0, transform: 'scale(3) rotate(-40deg)' }, { opacity: 1, transform: 'scale(1) rotate(0)' }], 7100, 500, 'ease-in'], ['.tick', draw, 7600, 450],
      ],
      says: [[0, 'PCS reads the company profile.'], [2900, 'AI drafts a policy that reflects how the company works.'], [6900, 'Management reviews the policy and approves it.']],
      end: 8600,
    },

    evidence: {
      title: 'A scan reads three systems and links each dated result to one control.',
      art: () => {
        const ys = [52, 150, 248];
        const icon = [
          `<rect x="-25" y="-19" width="50" height="32" rx="4" fill="none" stroke="${BLUE}" stroke-width="3"/><path d="M-34 20h68" stroke="${BLUE}" stroke-width="4" stroke-linecap="round"/>`,
          `<path d="M-20 16h40a13 13 0 0 0 2-26 20 20 0 0 0-38-4 15 15 0 0 0-4 30Z" fill="none" stroke="${BLUE}" stroke-width="3"/>`,
          range(3).map((i) => `<rect x="-24" y="${-24 + i * 16}" width="48" height="13" rx="3" fill="none" stroke="${BLUE}" stroke-width="3"/>`).join('')];
        return ys.map((y, i) => at(58, y, g(`sys${i}`, icon[i]))).join('') +
          `<defs><linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GOLD}" stop-opacity="0"/><stop offset="1" stop-color="${GOLD}" stop-opacity=".55"/></linearGradient></defs>` +
          g('beam', `<rect x="8" y="-46" width="100" height="46" fill="url(#beam)"/><rect x="8" y="-2" width="100" height="3" fill="${GOLD}"/>`) +
          ys.map((y, i) => line(`path${i}`, `M112 ${y}C220 ${y} 250 150 342 150`, LINE, 2)).join('') +
          ys.map((y, i) => at(122, y - 20, g(`card${i}`, box(0, 0, 108, 40, 6, PAPER) + dot(17, 20, 7, GREEN) + words(32, 26, `9:1${4 + i} AM`, 16, INK, 'font-weight="700"')))).join('') +
          at(396, 142, dot(0, 0, 52, PANEL, `stroke="${LINE}" stroke-width="7"`) +
            range(3).map((i) => `<path class="arc${i}" d="${['M0-52A52 52 0 0 1 45 26', 'M45 26A52 52 0 0 1-45 26', 'M-45 26A52 52 0 0 1 0-52'][i]}" fill="none" stroke="${GREEN}" stroke-width="7" pathLength="1"/>`).join('') +
            g('lock', `<rect x="-17" y="-5" width="34" height="27" rx="5" fill="${GOLD}"/><path d="M-10-5v-8a10 10 0 0 1 20 0v8" fill="none" stroke="${GOLD}" stroke-width="5"/>`) + g('met', line('tick', 'M-20 2-5 18 22-15', GREEN, 8))) +
          words(396, 222, 'Multifactor', 16, PAPER, mid) + words(396, 241, 'authentication', 16, PAPER, mid) + g('verdict', words(396, 268, 'Met', 21, GREEN, `${mid} font-weight="700"`));
      },
      moves: () => [
        ['.beam', [{ transform: 'translateY(10px)' }, { transform: 'translateY(300px)' }], 300, 2700, 'linear'], ['.beam', show, 100, 200], ['.beam', hide, 2900, 300],
        ...range(3).flatMap((i) => [
          [`.sys${i}`, beat, 700 + i * 900, 600], [`.card${i}`, pop, 1000 + i * 900, 500], [`.path${i}`, draw, 3300 + i * 700, 700],
          [`.card${i}`, fly(220, 98 - i * 98, .25), 3700 + i * 700, 1000, 'ease-in'], [`.arc${i}`, draw, 4650 + i * 700, 500]]),
        ['.lock', beat, 6300, 500], ['.lock', hide, 6800, 300], ['.tick', draw, 7000, 500], ['.verdict', pop, 7300, 500]],
      says: [[0, 'You run a check when you need a current answer.'], [3200, 'PCS stamps each result with the time and links it to the control it supports.'], [6700, 'The control now has current evidence behind it.']],
      end: 8500,
    },

    fix: {
      title: 'PCS writes a fix for a failed check, assigns the fix, and verifies the repair with a new scan.',
      art: () => {
        const shield = 'M0-72C24-54 46-50 62-50V0C62 40 34 66 0 82-34 66-62 40-62 0V-50C-46-50-24-54 0-72Z';
        return at(92, 128, g('shield', `<path class="bad" d="${shield}" fill="#4a2730" stroke="${RED}" stroke-width="5"/><path class="good" d="${shield}" fill="#17493c" stroke="${GREEN}" stroke-width="5"/>`) +
          line('crack', 'M4-60-10-26 14-8-8 18 12 40 0 70', RED, 5) + line('tick', 'M-28 4-8 26 30-20', GREEN, 10) +
          g('scan', `<rect x="-78" y="-30" width="156" height="30" fill="${GOLD}" opacity=".28"/><rect x="-78" y="-2" width="156" height="4" fill="${GOLD}"/>`)) +
          g('failed', words(92, 246, 'Check failed', 17, RED, `${mid} font-weight="700"`)) + g('verified', words(92, 246, 'Fix verified', 17, GREEN, `${mid} font-weight="700"`)) +
          g('term', box(190, 18, 276, 134, 8, '#07111e', `stroke="${LINE}"`) + dot(206, 34, 4, RED) + dot(219, 34, 4, AMBER) + dot(232, 34, 4, GREEN)) +
          ['# turn off remote management', 'disable-psremoting -force', 'stop-service winrm -force', 'get-service winrm'].map((s, i) => `<text class="code${i} mono" x="204" y="${64 + i * 23}" font-size="14.5" fill="${i ? PAPER : '#a9bcd0'}">${s}</text>`).join('') +
          person('it', 254, 210, BLUE, 'IT specialist') + person('own', 398, 210, '#6f88a3', 'Business owner') +
          at(326, 150, g('task', box(-19, -19, 38, 38, 8, GOLD) + `<path d="M-9 9 3-3m-1-7a8 8 0 0 0 9 9l-5-1-3-3Z" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`)) +
          at(278, 186, g('done', dot(0, 0, 12, GREEN) + line('ok', 'M-5 0-1 5 6-5', PAPER, 3)));
      },
      moves: () => [
        ['.good', [{ opacity: 0 }, { opacity: 0 }], 0, 10], ['.scan', [{ opacity: 0 }, { opacity: 0 }], 0, 10], ['.verified', [{ opacity: 0 }, { opacity: 0 }], 0, 10],
        ['.shield', [{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-5px)' }, { transform: 'none' }], 500, 500], ['.crack', draw, 500, 500], ['.failed', pop, 900, 500],
        ['.term', rise, 1700, 500], ...range(4).map((i) => [`.code${i}`, wipe, 2250 + i * 560, 520, 'steps(24)']),
        ['.task', pop, 4700, 500], ['.task', [{ transform: 'none' }, { transform: 'translate(-40px, -34px)', offset: .4 }, { transform: 'translate(-72px, 40px) scale(.75)' }], 5300, 900], ['.it', beat, 6100, 500], ['.done', pop, 6700, 400], ['.ok', draw, 7000, 300],
        ['.scan', show, 7500, 150], ['.scan', [{ transform: 'translateY(-62px)' }, { transform: 'translateY(92px)' }], 7500, 1300, 'linear'], ['.scan', hide, 8750, 200],
        ['.crack', hide, 8500, 400], ['.good', show, 8500, 500], ['.failed', hide, 8500, 200], ['.verified', pop, 8800, 500], ['.tick', draw, 8900, 500]],
      says: [[0, 'A scan finds a control weakness.'], [1700, 'PCS writes the remediation script.'], [4700, 'PCS assigns the fix to the person responsible.'], [7400, 'A new scan verifies that the fix worked.']],
      end: 10200,
    },

    media: {
      title: 'PCS creates a training video about phishing and a report for management.',
      art: () => {
        const holes = range(16).map((i) => box(-20 + i * 26, 0, 13, 9, 2, '#0b1829')).join('');
        return g('film', box(14, 34, 236, 206, 6, '#2a425e')) +
          `<clipPath id="reel"><rect x="14" y="34" width="236" height="206" rx="6"/></clipPath><clipPath id="screen"><rect x="24" y="56" width="216" height="162" rx="3"/></clipPath>` +
          `<g clip-path="url(#reel)">${at(14, 40, g('holes', holes))}${at(14, 225, g('holes', holes))}</g>` +
          `<g clip-path="url(#screen)">${box(24, 56, 216, 162, 3, '#0e3350')}${box(24, 190, 216, 30, 0, '#0a2438')}` +
          at(78, 172, g('hero', `${dot(0, -26, 13, '#f1cfa8')}<path d="M-19 20a19 27 0 0 1 38 0Z" fill="${BLUE}"/>`)) +
          at(116, 160, g('guard', `<path d="M0-26C9-20 17-19 23-19V0C23 14 12 23 0 28-12 23-23 14-23 0V-19C-17-19-9-20 0-26Z" fill="${GREEN}"/>${line('tick', 'M-10 1-3 9 11-7', PAPER, 4)}`)) +
          at(182, 60, g('bait', `<path d="M0-60V48a13 13 0 0 0 26 0" fill="none" stroke="#c9d6e2" stroke-width="3.5"/><g transform="translate(0 56)"><rect x="-26" y="-4" width="44" height="30" rx="3" fill="${PAPER}"/><path d="M-26-3-4 14 18-3" fill="none" stroke="${RED}" stroke-width="3"/></g>`)) +
          `</g>` + at(132, 137, g('play', dot(0, 0, 32, GOLD) + `<path d="M-9-15 17 0-9 15Z" fill="${INK}"/>`)) +
          box(24, 252, 216, 7, 3.5, '#2a425e') + box(24, 252, 216, 7, 3.5, GOLD, 'class="time"') +
          g('page', box(282, 20, 184, 258, 6, PAPER) + words(298, 50, 'Management', 17, INK, 'font-weight="700"') + words(298, 71, 'report', 17, INK, 'font-weight="700"')) +
          g('s1', words(298, 104, 'In place', 15, INK)) + box(298, 112, 148, 13, 4, '#2f9367', 'class="bar1"') +
          g('s2', words(298, 152, 'Still open', 15, INK)) + box(298, 160, 62, 13, 4, '#d98a24', 'class="bar2"') +
          g('s3', words(298, 200, 'Person responsible', 15, INK)) +
          range(3).map((i) => at(314 + i * 38, 232, g(`who${i}`, dot(0, -8, 8, [`#1e5186`, '#bd9650', '#43566b'][i]) + `<path d="M-14 16a14 14 0 0 1 28 0Z" fill="${['#1e5186', '#bd9650', '#43566b'][i]}"/>`))).join('');
      },
      moves: () => [
        ['.film', rise, 0, 500], ['.holes', [{ transform: 'none' }, { transform: 'translateX(-26px)' }], 900, 420, 'linear', 12],
        ['.play', beat, 300, 500], ['.play', [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(2.2)' }], 800, 400],
        ['.time', wipe, 900, 5000, 'linear'], ['.hero', [{ transform: 'translateX(-70px)' }, { transform: 'none' }], 900, 900],
        ['.bait', [{ transform: 'translateY(-150px)' }, { transform: 'none' }], 1500, 1100], ['.bait', [{ transform: 'none' }, { transform: 'translateX(-34px)' }], 2700, 700],
        ['.guard', pop, 3300, 450], ['.tick', draw, 3700, 350], ['.bait', [{ transform: 'translateX(-34px)' }, { transform: 'translate(60px, -190px) rotate(50deg)' }], 3750, 800, 'ease-in'], ['.hero', [{ transform: 'none' }, { transform: 'translateY(-12px)' }, { transform: 'none' }], 4500, 600],
        ['.page', [{ opacity: 0, transform: 'translateX(60px) rotate(6deg)' }, { opacity: 1, transform: 'none' }], 5500, 700],
        ['.s1', show, 6200, 250], ['.bar1', wipe, 6350, 700], ['.s2', show, 6900, 250], ['.bar2', wipe, 7050, 600], ['.s3', show, 7600, 250], ...range(3).map((i) => [`.who${i}`, pop, 7750 + i * 220, 400])],
      says: [[0, 'PCS creates a training video for your staff.'], [3200, 'Your staff learn how to recognize a phishing email.'], [5400, 'PCS writes a report that shows management what is in place, what remains open, and who is responsible.']],
      end: 9400,
    },

    map: {
      title: 'PCS connects the sections of a new regulation to controls the company already has.',
      art: () => {
        const spots = [[286, 48], [352, 34], [424, 54], [310, 104], [384, 98], [444, 124], [276, 162], [346, 158], [416, 178], [302, 214], [372, 220], [440, 226]];
        const links = [[0, 1], [0, 3], [1, 4], [2, 7], [3, 9], [4, 11]];
        return range(11).map((i) => `<path d="M${spots[i]}L${spots[i + 1]}" stroke="#2b435e" stroke-width="1.5"/>`).join('') +
          spots.map(([x, y]) => dot(x, y, 9, '#23405f', `stroke="${LINE}" stroke-width="2"`)).join('') +
          g('law', box(16, 26, 150, 224, 6, PAPER) + words(32, 56, 'New', 17, INK, 'font-weight="700"') + words(32, 77, 'regulation', 17, INK, 'font-weight="700"') +
            range(5).map((i) => box(32, 98 + i * 30, 96, 8, 4, '#b9c7d5') + box(32, 98 + i * 30, 96, 8, 4, GOLD, `class="sec${i}"`)).join('')) +
          links.map(([a, b], i) => line(`thread${i}`, `M166 ${102 + a * 30}C220 ${102 + a * 30} ${spots[b][0] - 60} ${spots[b][1]} ${spots[b][0]} ${spots[b][1]}`, i === 3 || i === 5 ? AMBER : GREEN, 2.5)).join('') +
          links.map(([, b], i) => at(...spots[b], g(`node${i}`, dot(0, 0, 13, i === 3 || i === 5 ? AMBER : GREEN) + (i === 3 || i === 5 ? words(0, 6, '!', 18, INK, `${mid} font-weight="700"`) : `<path d="M-6 0-2 5 7-5" fill="none" stroke="${PAPER}" stroke-width="3.5" stroke-linecap="round"/>`)))).join('') +
          [3, 5].map((i) => at(...spots[links[i][1]], dot(0, 0, 13, 'none', `class="wave" stroke="${AMBER}" stroke-width="3"`))).join('') +
          g('key1', dot(26, 272, 7, GREEN) + words(40, 277, 'Evidence supports it', 15)) + g('key2', dot(250, 272, 7, AMBER) + words(264, 277, 'Control weakness', 15));
      },
      moves: () => [
        ['.law', [{ opacity: 0, transform: 'translateY(-240px) rotate(-8deg)' }, { opacity: 1, transform: 'translateY(8px)', offset: .8 }, { opacity: 1, transform: 'none' }], 200, 900],
        ...range(5).map((i) => [`.sec${i}`, wipe, 1300 + i * 420, 400]),
        ...range(6).flatMap((i) => [[`.thread${i}`, draw, 3500 + i * 520, 750], [`.node${i}`, pop, 4150 + i * 520, 450]]),
        ['.key1', show, 4800, 400], ['.key2', show, 6300, 400], ['.wave', [{ opacity: 0, transform: 'scale(1)' }, { opacity: 1, offset: .02 }, { opacity: 0, transform: 'scale(2.6)' }], 7300, 1000, 'ease-out', 3]],
      says: [[0, 'A new regulation applies to your company.'], [1300, 'AI reads each requirement.'], [3500, 'PCS connects each requirement to the controls and evidence you already have.'], [6900, 'You see which control weaknesses remain.']],
      end: 10300,
    },

    connect: {
      title: 'A connection opens between a third-party service and PCS after the company grants access.',
      art: () => at(202, 144, g('plug', `<path d="M-100 0h70" stroke="${BLUE}" stroke-width="7" stroke-linecap="round"/><rect x="-32" y="-19" width="40" height="38" rx="7" fill="${BLUE}"/><path d="M8-9h15M8 9h15" stroke="${BLUE}" stroke-width="6" stroke-linecap="round"/>`)) +
        at(272, 144, g('sock', `<path d="M110 0H34" stroke="${GOLD}" stroke-width="7" stroke-linecap="round"/><rect x="-6" y="-21" width="42" height="42" rx="7" fill="${GOLD}"/><path d="M-6-9H8M-6 9H8" stroke="${INK}" stroke-width="6"/>`)) +
        box(14, 82, 124, 124, 12, PANEL, `stroke="${LINE}" stroke-width="2"`) +
        `<path d="M58 134h36a11 11 0 0 0 2-22 17 17 0 0 0-32-3 13 13 0 0 0-6 25Z" fill="none" stroke="${BLUE}" stroke-width="3.5"/>` + words(76, 164, 'Third-party', 16, PAPER, mid) + words(76, 184, 'service', 16, PAPER, mid) +
        box(342, 82, 124, 124, 12, PANEL, `stroke="${GOLD}" stroke-width="2"`) + `<g class="owl"><image href="assets/owl.png" x="380" y="92" width="48" height="78"/></g>` + words(404, 194, 'PCS', 18, PAPER, `${mid} font-weight="700"`) +
        line('wire', 'M138 144H342', GOLD, 5) +
        at(240, 144, range(10).map((i) => `<g transform="rotate(${i * 36})"><path class="flash" d="M0-30V-52" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/></g>`).join('')) +
        at(240, 50, g('key', `${dot(-22, 0, 15, 'none', `stroke="${GOLD}" stroke-width="7"`)}<path d="M-7 0H34M22 0v12M33 0v10" stroke="${GOLD}" stroke-width="7" stroke-linecap="round"/>`)) +
        range(5).map((i) => at(150, 144, g(`bit${i}`, box(-8, -8, 16, 16, 4, i % 2 ? GREEN : PAPER)))).join('') +
        g('open', words(240, 246, 'Connected', 20, GREEN, `${mid} font-weight="700"`)),
      moves: () => [
        ['.wire', [{ opacity: 0 }, { opacity: 0 }], 0, 10],
        ['.key', pop, 500, 500], ['.key', [{ transform: 'none' }, { transform: 'rotate(90deg)' }, { transform: 'none' }], 1300, 900], ['.key', [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate(-150px, 80px) scale(.3)' }], 2300, 800, 'ease-in'],
        ['.plug', [{ transform: 'translateX(-22px)' }, { transform: 'translateX(-32px)', offset: .3 }, { transform: 'translateX(22px)' }], 3300, 1100, 'ease-in'], ['.sock', [{ transform: 'translateX(22px)' }, { transform: 'translateX(32px)', offset: .3 }, { transform: 'translateX(-12px)' }], 3300, 1100, 'ease-in'],
        ['.flash', [{ opacity: 0, transform: 'scaleY(.2)' }, { opacity: 1, offset: .05 }, { opacity: 0, transform: 'translateY(-16px) scaleY(1.3)' }], 4380, 600, 'ease-out'],
        ['.wire', show, 4900, 400], ['.plug', hide, 4900, 400], ['.sock', hide, 4900, 400], ['.open', pop, 5000, 500],
        ...range(5).map((i) => [`.bit${i}`, [{ opacity: 0, transform: 'none' }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .88 }, { opacity: 0, transform: 'translateX(185px)' }], 5300 + i * 330, 1300, 'linear', 2]),
        ['.owl', beat, 6500, 500], ['.owl', beat, 7800, 500]],
      says: [[0, 'You grant access to a service that provides an API library.'], [3200, 'PCS helps your team build the connection.'], [5200, 'The service sends information to PCS.']],
      end: 9400,
    },
  };

  // ---------- one box open at a time ----------
  const cards = [...grid.querySelectorAll('[data-scene]')];
  let live = null;

  const stop = () => {
    if (!live) return;
    live.timers.forEach(clearTimeout);
    live.moves.forEach((m) => m.cancel());
    live = null;
  };

  const play = (card) => {
    stop();
    const scene = scenes[card.dataset.scene];
    const svg = card.querySelector('svg.scene');
    const caption = card.querySelector('.scene-says');
    const again = card.querySelector('.scene-again');
    const list = scene.moves();
    const seen = new Set();
    const now = { timers: [], moves: [] };
    live = now;
    again.disabled = !still.matches;
    for (const [target, frames, delay, duration, easing = 'cubic-bezier(.3, 0, .2, 1)', iterations = 1] of list) {
      // The first movement of a property also sets how the part looks before it starts.
      const keys = [...new Set(frames.flatMap(Object.keys))].filter((k) => k !== 'offset').map((k) => target + k);
      const fill = keys.some((k) => seen.has(k)) ? 'forwards' : 'both';
      keys.forEach((k) => seen.add(k));
      svg.querySelectorAll(target).forEach((part) => now.moves.push(part.animate(frames, { delay, duration, easing, iterations, fill })));
    }
    if (still.matches) {
      now.moves.forEach((m) => m.finish());
      caption.textContent = scene.says.map(([, s]) => s).join(' ');
      return;
    }
    scene.says.forEach(([time, sentence], i) => now.timers.push(setTimeout(() => {
      caption.textContent = sentence;
      caption.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'ease-out' });
      card.querySelectorAll('.scene-steps i').forEach((d, n) => d.classList.toggle('on', n <= i));
    }, time)));
    now.timers.push(setTimeout(() => { again.disabled = false; }, scene.end));
  };

  const columns = () => getComputedStyle(grid).gridTemplateColumns.split(' ').length;

  const change = (card, opening) => {
    const before = new Map(cards.map((c) => [c, c.getBoundingClientRect()]));
    stop();
    cards.forEach((c, i) => {
      const on = opening && c === card;
      c.classList.toggle('open', on);
      c.querySelector('.scene-button').setAttribute('aria-expanded', String(on));
      c.querySelector('.scene-stage').hidden = !on;
      c.style.order = on ? String(Math.floor(i / columns()) * columns() * 2 - 1) : String(i * 2);
    });
    const settled = card.getBoundingClientRect();
    if (!still.matches) {
      cards.forEach((c) => {
        const a = before.get(c), b = c.getBoundingClientRect();
        const move = `translate(${a.left - b.left}px, ${a.top - b.top}px)`;
        if (opening && c === card) {
          c.animate([{ transform: move, clipPath: `inset(0 ${Math.max(0, b.width - a.width)}px ${Math.max(0, b.height - a.height)}px 0 round 8px)` }, { transform: 'none', clipPath: 'inset(0 0 0 0 round 8px)' }], { duration: 950, easing: 'cubic-bezier(.3, 0, .15, 1)' });
        } else {
          c.animate([{ transform: move }, { transform: 'none' }], { duration: 800, easing: 'cubic-bezier(.3, 0, .15, 1)' });
        }
      });
    }
    if (opening) {
      const top = document.querySelector('.site-header').offsetHeight + 16;
      if (settled.top < top || settled.bottom > innerHeight) window.scrollBy({ top: settled.top - top, behavior: still.matches ? 'auto' : 'smooth' });
      if (still.matches) play(card);
      else {
        // Hold the first frame while the box grows, then start the scene.
        play(card); live.moves.forEach((m) => m.pause()); live.timers.forEach(clearTimeout); card.querySelector('.scene-says').textContent = '';
        const mine = live; mine.timers = [setTimeout(() => { if (live === mine) play(card); }, 850)];
      }
    }
  };

  cards.forEach((card, i) => {
    const scene = scenes[card.dataset.scene];
    const heading = card.querySelector('h3');
    const text = heading.textContent;
    card.style.order = String(i * 2);
    heading.innerHTML = `<button type="button" class="scene-button" aria-expanded="false" aria-controls="scene-${card.dataset.scene}"></button>`;
    heading.firstChild.textContent = text;
    card.insertAdjacentHTML('beforeend', `<p class="scene-cue" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="11"/><path d="M9.5 7.5 17 12l-7.5 4.5Z"/></svg><span>Watch how PCS does this</span></p>
      <div class="scene-stage" id="scene-${card.dataset.scene}" hidden><svg class="scene" viewBox="0 0 480 300" role="img" aria-label="${scene.title}">${scene.art()}</svg>
      <div class="scene-foot"><span class="scene-steps" aria-hidden="true">${scene.says.map(() => '<i></i>').join('')}</span><p class="scene-says" role="status"></p><button type="button" class="scene-again">Play again</button></div></div>`);
    card.classList.add('ready');
    card.addEventListener('click', (event) => {
      if (event.target.closest('.scene-again')) { play(card); return; }
      if (event.target.closest('.scene-stage')) return;
      change(card, !card.classList.contains('open'));
    });
  });
  document.addEventListener('keydown', (event) => {
    const open = cards.find((c) => c.classList.contains('open'));
    if (event.key === 'Escape' && open) { change(open, false); open.querySelector('.scene-button').focus(); }
  });
  addEventListener('resize', () => { const open = cards.findIndex((c) => c.classList.contains('open')); if (open >= 0) cards[open].style.order = String(Math.floor(open / columns()) * columns() * 2 - 1); });
})();
