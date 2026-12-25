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
  const BOLD = 'font-weight="700"', SOFT = '#a9bcd0';
  // A fixed length keeps each highlighted word in its place in every font.
  const fit = (x, y, text, length, more = '') => `<text x="${x}" y="${y}" font-size="14" fill="${INK}" textLength="${length}" lengthAdjust="spacingAndGlyphs" ${more}>${text}</text>`;
  // Each HIPAA requirement in the regulation scene, and the control that supports the requirement.
  const PAIRS = [[0, 1], [1, 3], [2, 2], [3, 0]];
  const range = (n) => [...Array(n).keys()];

  // ---------- movements ----------
  const show = [{ opacity: 0 }, { opacity: 1 }];
  const hide = [{ opacity: 1 }, { opacity: 0 }];
  const rise = [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }];
  const pop = [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.15)', offset: .7 }, { opacity: 1, transform: 'scale(1)' }];
  const draw = [{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: .97, opacity: 1, offset: .03 }, { strokeDashoffset: 0, opacity: 1 }];
  const wipe = [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }];
  const beat = [{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }];

  // ---------- scenes ----------
  const scenes = {
    policy: {
      title: 'The company profile shows Microsoft 365 as the email platform. Control 6.3 requires multifactor authentication, so PCS writes that requirement for Microsoft 365 into the access control policy.',
      art: () => {
        const facts = [['Industry', 'Insurance agency'], ['IT provider', 'Bay IT Services'], ['Email platform', 'Microsoft 365']];
        return box(14, 14, 186, 192, 8, PANEL, `stroke="${LINE}"`) + words(26, 38, 'Company profile', 16, GOLD, BOLD) +
          facts.map(([a, b], i) => at(24, 48 + i * 51, box(0, 0, 166, 45, 6, '#23405f') + (i ? g(`pick${i}`, box(0, 0, 166, 45, 6, 'none', `stroke="${GOLD}" stroke-width="2.5"`)) : '') + words(10, 17, a, 13, SOFT) + words(10, 36, b, 15.5, PAPER, BOLD))).join('') +
          line('down', 'M107 195V226', GOLD, 2.5) +
          at(14, 226, g('rule', box(0, 0, 186, 60, 8, '#0b1829', `stroke="${GOLD}" stroke-width="2"`) + words(12, 23, 'Control 6.3 requires', 14, GOLD, BOLD) + words(12, 44, 'multifactor authentication', 13.5))) +
          line('over', 'M200 256C222 256 212 112 236 112', GOLD, 2.5) +
          g('doc', box(236, 14, 230, 272, 6, PAPER) + words(250, 39, 'Access control policy', 17, INK, BOLD) + words(250, 57, 'Harbor Light Insurance Agency', 13, '#55697d')) +
          g('a1', fit(250, 88, 'The agency requires multifactor', 200)) + g('a2', fit(250, 109, 'authentication for every', 154)) +
          g('a3', box(248, 116, 98, 20, 4, GOLD) + fit(252, 131, 'Microsoft 365', 90, BOLD)) + g('a4', fit(352, 131, 'account.', 54)) +
          g('a5', words(250, 152, 'Supports control 6.3', 13, '#1e5186', BOLD)) +
          g('b1', box(248, 171, 106, 20, 4, GOLD) + fit(252, 186, 'Bay IT Services', 98, BOLD)) + g('b2', fit(360, 186, 'removes access', 94)) + g('b3', fit(250, 207, 'on the day a person leaves.', 176)) +
          g('b4', words(250, 228, 'Supports control 6.2', 13, '#1e5186', BOLD)) +
          [['Bay IT Services', 1, 98], ['Microsoft 365', 2, 90]].map(([t, i, w]) => at(30, 68 + i * 51, g(`send${i}`, box(0, 0, w + 8, 20, 4, GOLD) + fit(4, 15, t, w, BOLD)))).join('') +
          at(262, 263, g('seal', dot(0, 0, 12, GREEN) + line('tick', 'M-5 0-1 5 6-5', PAPER, 3))) + g('signed', words(281, 268, 'Approved by management', 13.5, '#1f7a55', BOLD));
      },
      moves: () => [
        ['.pick2', show, 700, 300], ['.down', draw, 3300, 600], ['.rule', rise, 3800, 500],
        ['.over', draw, 6900, 600], ['.a1', wipe, 7300, 700, 'linear'], ['.a2', wipe, 8000, 550, 'linear'],
        ['.send2', show, 7600, 150], ['.send2', [{ transform: 'none' }, { transform: 'translate(218px, -54px)' }], 7800, 1000], ['.a3', show, 8800, 100], ['.send2', hide, 8850, 100], ['.a4', wipe, 8950, 250, 'linear'], ['.a5', rise, 9300, 400],
        ['.pick2', hide, 10700, 300], ['.pick1', show, 10700, 300], ['.send1', show, 10900, 150], ['.send1', [{ transform: 'none' }, { transform: 'translate(218px, 52px)' }], 11100, 900], ['.b1', show, 12000, 100], ['.send1', hide, 12050, 100],
        ['.b2', wipe, 12150, 400, 'linear'], ['.b3', wipe, 12550, 500, 'linear'], ['.b4', rise, 13100, 400],
        ['.seal', pop, 14700, 500], ['.tick', draw, 15100, 350], ['.signed', wipe, 15100, 500]],
      says: [[0, 'The company profile shows that Harbor Light Insurance Agency uses Microsoft 365 for email.'], [3200, 'People can reach Microsoft 365 over the internet, so control 6.3 requires multifactor authentication.'], [6900, 'AI writes the requirement into the access control policy and names Microsoft 365.'], [10600, 'AI also names the IT provider that removes access when a person leaves.'], [14500, 'Management reviews the policy and approves it.']],
      end: 16400,
    },

    evidence: {
      title: 'Scopein reads the multifactor authentication setting in Microsoft 365. PCS links the dated result to control 6.3, and the control changes from Not checked to Met.',
      art: () => box(14, 14, 200, 184, 8, PANEL, `stroke="${LINE}"`) +
        `<path d="M32 47h22a8 8 0 0 0 1-16 12 12 0 0 0-23-2 9 9 0 0 0 0 18Z" fill="none" stroke="${BLUE}" stroke-width="2.5"/>` + words(70, 43, 'Microsoft 365', 16, PAPER, BOLD) +
        words(26, 78, 'Sign-in policy', 13, SOFT) + words(26, 97, 'Multifactor authentication', 13.8, PAPER, BOLD) +
        [['State', 'Enabled', 112], ['Users', 'All users', 152]].map(([a, b, y], i) => box(24, y, 180, 34, 6, '#23405f') + g(`read${i}`, box(24, y, 180, 34, 6, 'none', `stroke="${GOLD}" stroke-width="2.5"`)) + words(34, y + 22, a, 14, SOFT) + words(96, y + 22, b, 15, PAPER, BOLD)).join('') +
        `<defs><linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GOLD}" stop-opacity="0"/><stop offset="1" stop-color="${GOLD}" stop-opacity=".5"/></linearGradient><clipPath id="tenant"><rect x="14" y="14" width="200" height="184" rx="8"/></clipPath></defs>` +
        `<g clip-path="url(#tenant)">${g('beam', `<rect x="14" y="-40" width="200" height="40" fill="url(#beam)"/><rect x="14" y="-2" width="200" height="3" fill="${GOLD}"/>`)}</g>` +
        line('out', 'M214 106H248', GOLD, 2.5) +
        g('result', box(248, 14, 218, 184, 6, PAPER) + words(262, 39, 'Scan result', 17, INK, BOLD)) +
        [['Setting', 'Multifactor', 'authentication', 64], ['Value found', 'Enabled for all users', '', 108], ['Checked', 'December 25', 'at 9:14 AM', 146]].map(([a, b, c, y], i) => g(`fact${i}`, words(262, y, a, 13, '#55697d') + words(346, y, i === 1 ? 'Enabled' : b, 14, INK, BOLD) + words(346, y + 17, i === 1 ? 'for all users' : c, 14, INK, BOLD))).join('') +
        g('passed', box(262, 172, 58, 19, 9.5, '#1f7a55') + words(291, 186, 'Pass', 13, PAPER, `${mid} ${BOLD}`)) +
        line('drop', 'M357 198V222', GOLD, 2.5) +
        box(14, 222, 452, 64, 8, PANEL, `stroke="${LINE}"`) + words(28, 247, 'Control 6.3', 14, GOLD, BOLD) + words(28, 270, 'Multifactor authentication', 15.5, PAPER, BOLD) +
        g('before', box(362, 232, 92, 24, 12, '#40546b') + words(408, 249, 'Not checked', 13, PAPER, mid)) + g('after', box(362, 232, 92, 24, 12, GREEN) + words(408, 249, 'Met', 15, INK, `${mid} ${BOLD}`)) +
        g('proof', words(454, 275, 'View the evidence', 13.5, BLUE, 'text-anchor="end" text-decoration="underline"')),
      moves: () => [
        ['.beam', show, 700, 200], ['.beam', [{ transform: 'translateY(14px)' }, { transform: 'translateY(200px)' }], 700, 2700, 'linear'], ['.beam', hide, 3400, 200],
        ['.read0', show, 2100, 200], ['.read1', show, 2750, 200],
        ['.out', draw, 3700, 500], ['.result', rise, 4000, 500], ...range(3).map((i) => [`.fact${i}`, rise, 4600 + i * 750, 400]), ['.passed', pop, 6900, 450],
        ['.drop', draw, 7900, 700], ['.before', hide, 10800, 250], ['.after', pop, 11000, 500], ['.proof', show, 11700, 400], ['.proof', beat, 12200, 500]],
      says: [[0, 'You check the sign-in policy in Microsoft 365 when you need a current answer.'], [3700, 'Scopein reads the setting and records the value, the date, and the time.'], [7800, 'PCS links the result to control 6.3, which requires multifactor authentication.'], [10800, 'The control now shows Met, and you can open the evidence behind the answer.']],
      end: 13000,
    },

    fix: {
      title: 'A scan finds a laptop without disk encryption. PCS writes the script, assigns the fix to the IT provider with a due date, and marks the fix verified after a new scan passes.',
      art: () => box(14, 14, 166, 160, 8, PANEL, `stroke="${LINE}"`) +
        `<rect x="62" y="28" width="70" height="46" rx="5" fill="none" stroke="${BLUE}" stroke-width="3"/><path d="M50 82h94" stroke="${BLUE}" stroke-width="5" stroke-linecap="round"/>` +
        at(97, 52, g('unlocked', `<rect x="-9" y="-3" width="18" height="15" rx="3" fill="${RED}"/><path d="M-6-3v-5a6 6 0 0 1 11-3" fill="none" stroke="${RED}" stroke-width="3"/>`) + g('locked', `<rect x="-9" y="-3" width="18" height="15" rx="3" fill="${GREEN}"/><path d="M-6-3v-5a6 6 0 0 1 12 0v5" fill="none" stroke="${GREEN}" stroke-width="3"/>`)) +
        words(97, 107, 'LAPTOP-07', 15.5, PAPER, `${mid} ${BOLD}`) + words(97, 128, 'Disk encryption', 14, SOFT, mid) +
        g('off', box(62, 138, 70, 24, 12, RED) + words(97, 155, 'Off', 15, INK, `${mid} ${BOLD}`)) + g('on', box(62, 138, 70, 24, 12, GREEN) + words(97, 155, 'On', 15, INK, `${mid} ${BOLD}`)) +
        `<clipPath id="laptop"><rect x="14" y="14" width="166" height="160" rx="8"/></clipPath><g clip-path="url(#laptop)">${g('scan', `<rect x="14" y="-26" width="166" height="26" fill="${GOLD}" opacity=".28"/><rect x="14" y="-2" width="166" height="3" fill="${GOLD}"/>`)}</g>` +
        g('term', box(196, 14, 270, 160, 8, '#07111e', `stroke="${LINE}"`) + dot(212, 30, 4, RED) + dot(225, 30, 4, AMBER) + dot(238, 30, 4, GREEN)) +
        ['# encrypt the drive', 'enable-bitlocker c: `', '  -tpmprotector `', '  -encryptionmethod xtsaes256'].map((s, i) => `<text class="code${i} mono" xml:space="preserve" x="209" y="${62 + i * 28}" font-size="13.5" fill="${i ? PAPER : '#a9bcd0'}">${s}</text>`).join('') +
        g('item', box(14, 190, 452, 96, 8, PANEL, `stroke="${LINE}"`) + words(28, 213, 'Encrypt the disk on LAPTOP-07', 15.5, PAPER, BOLD)) +
        g('rated', box(374, 198, 80, 22, 11, RED) + words(414, 214, 'Critical', 14, INK, `${mid} ${BOLD}`)) +
        g('who', words(28, 235, 'Owner:', 14, SOFT) + words(79, 235, 'Bay IT Services', 14.5, GOLD, BOLD)) + g('due', words(226, 235, 'Due:', 14, SOFT) + words(260, 235, 'in 7 days', 14.5, GOLD, BOLD)) +
        [['Not started', 28, RED], ['Awaiting verification', 146, AMBER], ['Verified', 330, GREEN]].map(([t, x, c], i) => at(x, 250, g('item', box(0, 0, [104, 170, 124][i], 25, 12.5, '#23405f') + words([52, 85, 62][i], 17.5, t, 14, PAPER, mid)) + g(`st${i}`, box(0, 0, [104, 170, 124][i], 25, 12.5, c) + words([52, 85, 62][i], 17.5, t, 14, INK, `${mid} ${BOLD}`)))).join(''),
      moves: () => [
        ['.scan', show, 300, 150], ['.scan', [{ transform: 'translateY(14px)' }, { transform: 'translateY(174px)' }], 300, 1500, 'linear'], ['.scan', hide, 1800, 150], ['.off', pop, 1700, 500], ['.unlocked', beat, 2100, 600],
        ['.term', rise, 4200, 450], ...range(4).map((i) => [`.code${i}`, wipe, 4700 + i * 560, 520, 'steps(24)']),
        ['.item', rise, 8000, 500], ['.rated', pop, 8500, 400], ['.st0', show, 8700, 300], ['.who', wipe, 9200, 500], ['.due', wipe, 9900, 500],
        ['.unlocked', hide, 12500, 200], ['.locked', pop, 12600, 450], ['.off', hide, 12500, 200], ['.on', pop, 12600, 450], ['.st0', hide, 13100, 300], ['.st1', show, 13100, 300],
        ['.scan', show, 15300, 150], ['.scan', [{ transform: 'translateY(14px)' }, { transform: 'translateY(174px)' }], 15300, 1500, 'linear'], ['.scan', hide, 16800, 150], ['.st1', hide, 16900, 300], ['.st2', pop, 16900, 500]],
      says: [[0, 'A scan finds that LAPTOP-07 is not encrypted, so a thief could read the files on the laptop.'], [4100, 'PCS writes the script that turns on disk encryption.'], [7900, 'PCS assigns the fix to Bay IT Services and sets a due date from the risk rating.'], [12200, 'Bay IT Services runs the script, and the fix waits for verification.'], [15200, 'A new scan finds that encryption is on, and PCS records the fix as verified.']],
      end: 18200,
    },

    media: {
      title: 'A training video points out three warning signs in a sample phishing email. A management report then shows what is in place, what remains open, and who is responsible.',
      art: () => {
        const signs = [['The address uses a', 'zero for the letter o.'], ['The message creates', 'false urgency.'], ['The link opens an', 'unknown website.']];
        const rows = [['Phishing training', '38 of 42 staff completed', 100], ['Multifactor authentication', 'In place', 158], ['Disk encryption', 'LAPTOP-07 remains open', 206]];
        return g('video', box(14, 14, 452, 272, 8, '#0a1626', `stroke="${LINE}"`) + words(28, 38, 'Training video: Recognize a phishing email', 15, GOLD, BOLD) +
          box(28, 52, 232, 192, 6, PAPER) + words(42, 76, 'From: IT Help Desk', 14, INK, BOLD) + words(42, 96, 'help@harb0rlight.example', 14, '#43566b') + `<path d="M42 108h204" stroke="#c9d6e2" stroke-width="1.5"/>` +
          words(42, 132, 'Your password expires today.', 14, INK, BOLD) + words(42, 152, 'Sign in now to keep your access.', 13, INK) + box(42, 166, 104, 30, 5, '#1e5186') + words(94, 186, 'Sign in', 14.5, PAPER, `${mid} ${BOLD}`) +
          box(28, 262, 424, 7, 3.5, '#2a425e') + box(28, 262, 424, 7, 3.5, GOLD, 'class="time"') +
          [[36, 82, 190, 20], [36, 116, 216, 22], [36, 161, 116, 40]].map(([x, y, w, h], i) => g(`ring${i}`, box(x, y, w, h, 6, 'none', `stroke="${RED}" stroke-width="3"`))).join('') +
          signs.map(([a, b], i) => at(268, 52 + i * 66, g(`sign${i}`, box(0, 0, 186, 58, 6, '#23405f') + dot(18, 29, 12, GOLD) + words(18, 34.5, i + 1, 15, INK, `${mid} ${BOLD}`) + words(36, 25, a, 13.8) + words(36, 44, b, 13.8)))).join('') +
          at(144, 222, g('report', box(-104, -15, 208, 30, 6, '#1f7a55') + words(0, 5, 'Reported to the IT provider', 14.5, PAPER, `${mid} ${BOLD}`)))) +
          g('page', box(40, 14, 400, 272, 6, PAPER) + words(60, 43, 'Management report', 19, INK, BOLD) + words(60, 63, 'Harbor Light Insurance Agency', 14, '#55697d') + `<path d="M60 74h360" stroke="${GOLD}" stroke-width="2.5"/>`) +
          rows.map(([a, b, y], i) => g(`row${i}`, words(60, y, a, 15, INK) + words(420, y, b, 15, ['#1e5186', '#1f7a55', '#a4481c'][i], `text-anchor="end" ${BOLD}`))).join('') +
          g('track', box(60, 112, 360, 12, 6, '#dbe4ec')) + box(60, 112, 326, 12, 6, '#1e5186', 'class="bar"') + g('row1', `<path d="M60 176h360" stroke="#dbe4ec" stroke-width="1.5"/>`) +
          g('named', box(60, 222, 360, 48, 6, '#fdf3dc', `stroke="${GOLD}" stroke-width="2"`) + words(74, 242, 'Bay IT Services is responsible for the fix.', 14.5, INK, BOLD) + words(74, 261, 'The fix is due on January 1.', 14.5, INK));
      },
      moves: () => [
        ['.time', wipe, 300, 10200, 'linear'],
        ...range(3).flatMap((i) => [[`.ring${i}`, pop, 3000 + i * 1700, 450], [`.sign${i}`, rise, 3250 + i * 1700, 450]]),
        ['.report', pop, 8800, 500], ['.video', [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.86)' }], 10700, 600],
        ['.page', [{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], 11100, 600], ['.row0', rise, 11800, 400], ['.track', show, 11900, 300], ['.bar', wipe, 12200, 900], ['.row1', rise, 13100, 400], ['.row2', rise, 13800, 400], ['.named', rise, 15500, 500]],
      says: [[0, 'PCS creates a training video that shows your staff a sample phishing email.'], [2900, 'The video points out each warning sign in the email.'], [8500, 'Your staff learn to report the email.'], [11000, 'PCS writes a management report that shows what is in place and what remains open.'], [15300, 'The report names who is responsible for each open item and when the fix is due.']],
      end: 17800,
    },

    map: {
      title: 'Four HIPAA requirements connect to controls that the company already has. Three have supporting evidence, and one shows a control weakness on a laptop.',
      art: () => {
        const law = [['Verify identity', '164.312(d)'], ['Train the workforce', '164.308(a)(5)'], ['Back up data', '164.308(a)(7)'], ['Encrypt data', '164.312(a)(2)(iv)']];
        const have = [['3.6 Disk encryption', 'LAPTOP-07 is not encrypted'], ['6.3 Multifactor authentication', 'Microsoft 365 scan'], ['11.2 Backups', 'Backup records'], ['14.2 Phishing training', 'Training records']];
        const y = (i) => 42 + i * 62;
        return g('law', box(14, 14, 172, 272, 8, PAPER) + words(26, 34, 'HIPAA', 17, INK, BOLD)) +
          law.map(([a, b], i) => g(`need${i}`, box(24, y(i), 152, 50, 5, '#e6edf4') + g(`hot${i}`, box(24, y(i), 152, 50, 5, GOLD)) + words(34, y(i) + 21, a, 14.5, INK, BOLD) + words(34, y(i) + 39, b, 13, INK))).join('') +
          g('mine', words(236, 34, 'Your controls and evidence', 15, GOLD, BOLD)) +
          have.map(([a, b], i) => box(236, y(i), 230, 50, 6, PANEL, `stroke="${LINE}"`) + words(247, y(i) + 21, a, 14, PAPER, BOLD) + g(`ev${i}`, words(247, y(i) + 40, b, 13.5, i ? GREEN : AMBER, BOLD))).join('') +
          PAIRS.map(([a, b], i) => line(`thread${i}`, `M176 ${y(a) + 25}C210 ${y(a) + 25} 202 ${y(b) + 25} 236 ${y(b) + 25}`, b ? GREEN : AMBER, 3)).join('') +
          PAIRS.map(([, b], i) => at(452, y(b) + 36, g(`node${i}`, dot(0, 0, 10, b ? GREEN : AMBER) + (b ? `<path d="M-5 0-1.5 4 5.5-4" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` : words(0, 5.5, '!', 16, INK, `${mid} ${BOLD}`))))).join('') +
          g('weak', box(236, y(0), 230, 50, 6, 'none', `stroke="${AMBER}" stroke-width="3"`));
      },
      moves: () => [
        ['.law', rise, 200, 600], ...range(4).map((i) => [`.need${i}`, rise, 700 + i * 180, 400]),
        ...PAIRS.flatMap(([a, b], i) => { const t = 3900 + i * 1500 + (i === 3 ? 1500 : 0); return [[`.hot${a}`, show, t, 250], [`.thread${i}`, draw, t + 250, 600], [`.ev${b}`, show, t + 800, 300], [`.node${i}`, pop, t + 850, 400], ...(i === 3 ? [] : [[`.hot${a}`, hide, t + 1350, 250]])]; }),
        ['.weak', pop, 11100, 500]],
      says: [[0, 'Harbor Light Insurance Agency signs a healthcare client, so HIPAA applies.'], [3700, 'AI reads each requirement, and PCS finds the control and evidence you already have.'], [9700, 'One control weakness remains because LAPTOP-07 is not encrypted.']],
      end: 12600,
    },

    connect: {
      title: 'The company gives PCS read-only access to its computer management service. PCS requests the list of computers and finds a laptop that was missing from the inventory.',
      art: () => {
        const names = ['LAPTOP-07', 'DESKTOP-03', 'LAPTOP-12'];
        return box(14, 14, 176, 196, 8, PANEL, `stroke="${LINE}"`) + words(26, 37, 'Computer', 15, BLUE, BOLD) + words(26, 56, 'management service', 15, BLUE, BOLD) +
          names.map((n, i) => box(26, 72 + i * 44, 152, 36, 6, '#23405f') + words(38, 95 + i * 44, n, 14.5)).join('') +
          box(290, 14, 176, 196, 8, PANEL, `stroke="${GOLD}"`) + `<image href="assets/owl.png" x="300" y="20" width="24" height="39"/>` + words(332, 37, 'PCS hardware', 15.5, GOLD, BOLD) + words(332, 56, 'inventory', 15.5, GOLD, BOLD) +
          names.map((n, i) => i < 2 ? box(302, 72 + i * 44, 152, 36, 6, '#23405f') + words(314, 95 + i * 44, n, 14.5) : box(302, 72 + i * 44, 152, 36, 6, '#13253a', `stroke="${LINE}" stroke-dasharray="4 4"`)).join('') +
          g('in2', box(302, 160, 152, 36, 6, GOLD) + words(314, 183, 'LAPTOP-12', 14.5, INK, BOLD)) +
          g('added', box(400, 168, 48, 20, 10, INK) + words(424, 182.5, 'New', 13, GOLD, `${mid} ${BOLD}`)) +
          line('ask', 'M290 42H190', BLUE, 3) + line('back', 'M190 134H290', GREEN, 3) +
          at(240, 84, g('key', `${dot(-15, 0, 10, 'none', `stroke="${GOLD}" stroke-width="5"`)}<path d="M-5 0H26M18 0v8M25 0v7" stroke="${GOLD}" stroke-width="5" stroke-linecap="round" fill="none"/>`)) + g('grant', words(240, 113, 'Read-only', 14, GOLD, `${mid} ${BOLD}`)) +
          names.map((n, i) => at(26, 72 + i * 44, g(`send${i}`, box(0, 0, 152, 36, 6, GREEN) + words(12, 23, n, 14.5, INK, BOLD)))).join('') +
          g('term', box(14, 226, 452, 60, 8, '#07111e', `stroke="${LINE}"`)) + `<text class="code0 mono" x="28" y="251" font-size="14.5" fill="${PAPER}">get /computers</text><text class="code1 mono" x="28" y="273" font-size="14.5" fill="${GREEN}">The service returned 3 computers.</text>`;
      },
      moves: () => [
        ['.key', pop, 700, 500], ['.grant', show, 1200, 400], ['.key', [{ transform: 'none' }, { transform: 'rotate(90deg)' }, { transform: 'none' }], 1700, 900],
        ['.term', rise, 4000, 400], ['.code0', wipe, 4500, 900, 'steps(14)'], ['.ask', draw, 5500, 700],
        ['.code1', wipe, 7700, 700, 'steps(28)'], ['.back', draw, 7700, 500],
        ...range(3).flatMap((i) => [[`.send${i}`, show, 8200 + i * 700, 120], [`.send${i}`, [{ transform: 'none' }, { transform: 'translateX(276px)' }], 8300 + i * 700, 900], ...(i === 2 ? [['.in2', show, 9200 + i * 700, 100]] : []), [`.send${i}`, hide, 9250 + i * 700, 150]]),
        ['.added', pop, 11400, 500], ['.added', beat, 12200, 600]],
      says: [[0, 'You give PCS read-only access to the service that manages your computers.'], [3800, 'PCS helps your team write the request for the list of computers.'], [7600, 'The service returns the list, and PCS updates the hardware inventory.'], [11300, 'You find a laptop that was missing from your inventory.']],
      end: 13400,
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
