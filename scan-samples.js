// Pricing page: a click on a box opens a sample on the same page.
// The sample lifts off the page from the box that the reader clicked, turns, and then lies flat.
(() => {
  const grid = document.querySelector('.sample-grid');
  if (!grid || !Element.prototype.animate) return;

  const OPEN = 1200;
  const CLOSE = 650;
  const EASE = 'cubic-bezier(.3, 0, .15, 1)';
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const level = (name) => `<span class="level ${name.toLowerCase()}">${name}</span>`;
  const step = (i) => `style="--i:${i}"`;
  const code = (text) => `<pre><code>${text}</code></pre>`;

  // ---------- samples ----------
  const areas = [
    ['Drive encryption', 'Two of 12 computers store client files on drives without encryption.', 'Anyone who finds or steals one of these laptops could read your clients’ files.', 'Critical', 'Fix within 7 days.'],
    ['File sharing', 'One of 12 computers still uses SMBv1, an outdated file-sharing protocol.', 'Ransomware has used SMBv1 to spread from one computer to every computer on a network.', 'High', 'Fix within 30 days.'],
    ['Screen lock', 'Four of 12 computers stay unlocked after 10 minutes without activity.', 'A visitor could open client records on an unattended computer.', 'Medium', 'Fix within 60 days.'],
    ['Windows updates', 'All 12 computers have current Windows updates.', 'Your computers have Microsoft’s latest security fixes.', 'Passed', 'Keep automatic updates on.'],
  ];

  const findings = [
    ['LAPTOP-07', 'W-14 BitLocker encryption', 'Protection is on for drive C.', 'Protection is off.', '3.6 Encrypt data on end-user devices', 'Critical'],
    ['LAPTOP-03', 'W-14 BitLocker encryption', 'Protection is on for drive C.', 'Protection is off.', '3.6 Encrypt data on end-user devices', 'Critical'],
    ['FRONTDESK-01', 'W-31 SMBv1 protocol', 'SMBv1 is disabled.', 'SMBv1 is enabled.', '3.10 Encrypt sensitive data in transit', 'High'],
    ['FRONTDESK-01', 'W-28 Screen lock', 'The screen locks within 600 seconds.', 'The limit is 1,800 seconds.', '4.3 Automatic session locking', 'Medium'],
  ];

  const tasks = [
    ['Sign in to LAPTOP-07 with an administrator account, and open PowerShell with “Run as administrator.”'],
    ['Confirm that the computer’s security chip is present and ready.', 'get-tpm | select-object tpmpresent, tpmready'],
    ['Create a recovery password for drive C.', 'add-bitlockerkeyprotector -mountpoint c: -recoverypasswordprotector'],
    ['Save the recovery password to your Microsoft Entra ID account, and confirm that you can see the password there.', '$key = (get-bitlockervolume c:).keyprotector |\n  where-object keyprotectortype -eq recoverypassword\nbackuptoaad-bitlockerkeyprotector -mountpoint c: -keyprotectorid $key.keyprotectorid'],
    ['Turn on encryption, and restart the computer.', 'enable-bitlocker -mountpoint c: -encryptionmethod xtsaes256 -tpmprotector'],
    ['Confirm that the protection status is “On” after encryption finishes.', 'get-bitlockervolume -mountpoint c: | select-object volumestatus, protectionstatus'],
    ['Run the Scopein scan again. Scopein checks the drive and records the new result.'],
  ];

  const weaknesses = [
    ['Drive C is not encrypted.', 'The script turns on BitLocker and saves the recovery key.', 'Critical'],
    ['Windows Firewall is off for public networks.', 'The script turns on the firewall for every network type.', 'Critical'],
    ['Remote Desktop accepts connections before sign-in.', 'The script requires sign-in before each connection starts.', 'Critical'],
    ['SMBv1 file sharing is enabled.', 'The script disables the outdated SMBv1 protocol.', 'High'],
    ['LLMNR and NetBIOS name lookups are enabled.', 'The script disables both protocols on every network adapter.', 'High'],
    ['Windows allows unlimited password guesses.', 'The script locks an account after five incorrect passwords.', 'High'],
    ['The screen stays unlocked when nobody is using the computer.', 'The script locks the screen after 10 minutes without activity.', 'Medium'],
    ['AutoRun starts programs from USB drives.', 'The script disables AutoRun for every type of drive.', 'Medium'],
  ];

  const top = (title, more) => `<p class="sample-brand">Pistos Information Protection</p><h4>${title}</h4><p class="sample-meta">${more}</p>`;

  const samples = {
    management: {
      name: 'Sample management report',
      boxes: [`${top('Windows computers: management report', 'Harbor Light Insurance Agency, a fictitious company. Scopein scanned 12 computers on December 18, 2026.')}
        <p class="sample-lead show" ${step(0)}>The most urgent finding is that two laptops store client files on drives without encryption.</p>
        <div class="sample-scroll"><table class="sample-table stack"><thead><tr><th scope="col">Test area</th><th scope="col">What we found</th><th scope="col">What it means for your business</th><th scope="col">Urgency</th></tr></thead><tbody>
        ${areas.map((a, i) => `<tr class="show" ${step(i + 1)}><th scope="row">${a[0]}</th><td data-name="What we found">${a[1]}</td><td data-name="What it means for your business">${a[2]}</td><td data-name="Urgency">${level(a[3])}<br>${a[4]}</td></tr>`).join('')}
        </tbody></table></div>`],
    },
    technical: {
      name: 'Sample technical report',
      boxes: [`${top('Windows computers: technical report', 'Harbor Light Insurance Agency, a fictitious company. Scopein scanned 12 computers on December 18, 2026. This excerpt shows four of the seven findings.')}
        <div class="sample-scroll"><table class="sample-table stack"><thead><tr><th scope="col">Computer</th><th scope="col">Check</th><th scope="col">Required setting</th><th scope="col">Setting found</th><th scope="col">Control</th><th scope="col">Risk</th></tr></thead><tbody>
        ${findings.map((f, i) => `<tr class="show" ${step(i)}><th scope="row">${f[0]}</th><td data-name="Check">${f[1]}</td><td data-name="Required setting">${f[2]}</td><td data-name="Setting found">${f[3]}</td><td data-name="Control">${f[4]}</td><td data-name="Risk">${level(f[5])}</td></tr>`).join('')}
        </tbody></table></div>
        <div class="show" ${step(5)}><h5>Evidence appendix: LAPTOP-07, check W-14</h5><p>Scopein recorded this result on December 18, 2026, at 9:14 AM Eastern Time.</p>
        ${code('get-bitlockervolume -mountpoint c:\n\nmount point        : C:\nvolume status      : FullyDecrypted\nprotection status  : Off\nkey protector      : {}')}</div>`],
    },
    remediation: {
      name: 'Sample remediation tasks',
      boxes: [
        `${top('Turn on BitLocker for LAPTOP-07', `${level('Critical')} This task corrects check W-14, BitLocker encryption.`)}
        <p class="sample-caution show" ${step(0)}>Save the recovery password before you restart the computer. You need the recovery password if Windows cannot unlock the drive.</p>
        <ol class="sample-steps">${tasks.map((t, i) => `<li class="show" ${step(i + 1)}><p>${t[0]}</p>${t[1] ? code(t[1]) : ''}</li>`).join('')}</ol>`,
        `${top('Select the Windows vulnerabilities to remediate', 'This demonstration uses a sample computer named FRONTDESK-02.')}
        <form class="fix-form"><label class="fix-all show" ${step(0)}><input type="checkbox" name="all"> <span>Select every vulnerability</span></label>
        <ul class="fix-list">${weaknesses.map((w, i) => `<li class="show" ${step(i + 1)}><label><input type="checkbox" name="fix" value="${i}"><span class="fix-text"><b>${w[0]}</b><span>${w[1]}</span></span>${level(w[2])}</label><p class="fix-state" hidden></p></li>`).join('')}</ul>
        <div class="fix-foot"><button type="submit" class="button button-gold" disabled>Remediate the selected items</button><button type="button" class="fix-again" hidden>Start again</button><p class="fix-says" role="status">Select one or more vulnerabilities.</p></div></form>`,
      ],
    },
  };

  // ---------- the checklist ----------
  const wait = (ms) => new Promise((done) => setTimeout(done, still.matches ? 0 : ms));
  const wireForm = (form) => {
    const all = form.elements.all;
    const boxes = [...form.querySelectorAll('[name=fix]')];
    const run = form.querySelector('[type=submit]');
    const again = form.querySelector('.fix-again');
    const says = form.querySelector('.fix-says');
    const count = (n) => `${n} ${n === 1 ? 'vulnerability' : 'vulnerabilities'}`;
    const refresh = () => {
      const n = boxes.filter((b) => b.checked).length;
      all.checked = n === boxes.length;
      all.indeterminate = n > 0 && n < boxes.length;
      run.disabled = !n;
      says.textContent = n ? `You selected ${count(n)}.` : 'Select one or more vulnerabilities.';
    };
    all.addEventListener('change', () => { boxes.forEach((b) => { b.checked = all.checked; }); refresh(); });
    boxes.forEach((b) => b.addEventListener('change', refresh));
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const chosen = boxes.filter((b) => b.checked);
      if (!chosen.length) return;
      [all, run, ...boxes].forEach((x) => { x.disabled = true; });
      says.textContent = `The script is remediating ${count(chosen.length)} on the sample computer.`;
      for (const b of chosen) {
        const row = b.closest('li');
        const state = row.querySelector('.fix-state');
        state.hidden = false;
        state.textContent = 'The script is applying the fix.';
        row.classList.add('working');
        await wait(1100);
        if (!form.isConnected) return;
        row.classList.replace('working', 'fixed');
        state.textContent = 'The script applied the fix.';
        await wait(250);
      }
      const left = boxes.length - chosen.length;
      says.textContent = `The script remediated ${count(chosen.length)} on the sample computer${left ? `, and ${count(left)} still ${left === 1 ? 'needs' : 'need'} a fix` : ''}. The next scan verifies each fix.`;
      run.hidden = true;
      again.hidden = false;
      again.focus({ preventScroll: true });
    });
    again.addEventListener('click', () => {
      form.querySelectorAll('.fix-list li').forEach((row) => { row.classList.remove('fixed', 'working'); row.querySelector('.fix-state').hidden = true; });
      [all, ...boxes].forEach((x) => { x.disabled = false; x.checked = false; });
      run.hidden = false;
      again.hidden = true;
      refresh();
      all.focus({ preventScroll: true });
    });
  };

  // ---------- open and close ----------
  const cards = [...grid.querySelectorAll('[data-sample]')];
  const area = document.createElement('div');
  area.className = 'sample-area';
  area.id = 'scan-sample';
  area.hidden = true;
  grid.append(area);
  let current = null;
  let busy = false;

  const grow = (card, box) => {
    const from = card.getBoundingClientRect();
    const to = box.getBoundingClientRect();
    const scale = from.width / to.width;
    const hidden = Math.max(0, to.height - from.height / scale);
    return [
      { opacity: 0, transform: `perspective(2400px) translate3d(${from.left - to.left}px, ${from.top - to.top}px, 0) scale(${scale}) rotateX(0deg) rotateY(0deg)`, clipPath: `inset(0 0 ${hidden}px 0)` },
      { opacity: 1, offset: 0.18 },
      { transform: `perspective(2400px) translate3d(${(from.left - to.left) * 0.4}px, ${(from.top - to.top) * 0.4}px, 80px) scale(${scale + (1 - scale) * 0.55}) rotateX(12deg) rotateY(-30deg)`, offset: 0.5 },
      { opacity: 1, transform: 'perspective(2400px) translate3d(0, 0, 0) scale(1) rotateX(0deg) rotateY(0deg)', clipPath: 'inset(0 0 0 0)' },
    ];
  };

  // The page header stays at the top of the window, so the box stops just below the header.
  const bring = (card) => {
    const header = document.querySelector('.site-header');
    const room = header && getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0;
    window.scrollBy({ top: card.getBoundingClientRect().top - room - 16, behavior: still.matches ? 'auto' : 'smooth' });
  };

  const setCard = (card, on) => {
    card.classList.toggle('open', on);
    card.querySelector('button').setAttribute('aria-expanded', String(on));
    card.querySelector('.sample-cue span').textContent = on ? 'Close the sample' : 'See a sample';
  };

  const close = async (focus) => {
    if (!current) return;
    const card = current;
    current = null;
    setCard(card, false);
    if (!still.matches) {
      const height = area.offsetHeight;
      const moves = [...area.children].map((x) => x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: CLOSE * 0.6, fill: 'forwards' }));
      moves.push(area.animate([{ height: `${height}px` }, { height: '0px' }], { duration: CLOSE, easing: EASE }));
      await Promise.all(moves.map((m) => m.finished));
    }
    area.hidden = true;
    area.replaceChildren();
    if (focus) {
      card.querySelector('button').focus({ preventScroll: true });
      const place = card.getBoundingClientRect();
      if (place.top < 90 || place.bottom > innerHeight) bring(card);
    }
  };

  const open = async (card) => {
    const sample = samples[card.dataset.sample];
    // On a narrow screen the boxes are stacked, so the sample opens under the box that the reader clicked.
    const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    if (columns === 1) card.after(area); else grid.append(area);
    area.innerHTML = `<div class="sample-bar"><h3 tabindex="-1">${sample.name}</h3><button type="button" class="sample-close">Close</button></div><div class="sample-boxes${sample.boxes.length > 1 ? ' pair' : ''}">${sample.boxes.map((b) => `<section class="sample-box">${b}</section>`).join('')}</div>`;
    area.hidden = false;
    area.querySelector('.sample-close').addEventListener('click', () => toggle(card, true));
    const form = area.querySelector('form');
    if (form) wireForm(form);
    current = card;
    setCard(card, true);
    const boxes = [...area.querySelectorAll('.sample-box')];
    bring(card);
    if (still.matches) return;
    const moves = boxes.map((box, i) => box.animate(grow(card, box), { duration: OPEN, delay: i * 350, easing: EASE, fill: 'backwards' }));
    moves.push(area.querySelector('.sample-bar').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 500, fill: 'backwards' }));
    area.animate([{ height: '0px' }, { height: `${area.offsetHeight}px` }], { duration: OPEN, easing: EASE });
    await Promise.all(moves.map((m) => m.finished));
  };

  const toggle = async (card, focus) => {
    if (busy) return;
    busy = true;
    const same = current === card;
    await close(focus && same);
    if (!same) await open(card);
    busy = false;
  };

  cards.forEach((card) => {
    const heading = card.querySelector('h3');
    heading.innerHTML = `<button type="button" class="sample-button" aria-expanded="false" aria-controls="scan-sample">${heading.innerHTML}</button>`;
    card.insertAdjacentHTML('beforeend', '<p class="sample-cue" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="12"/><path d="M7.5 13h11M13 7.5v11"/></svg><span>See a sample</span></p>');
    card.classList.add('ready');
    card.addEventListener('click', () => toggle(card, true));
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && current && !document.querySelector('dialog[open]')) toggle(current, true); });
})();
