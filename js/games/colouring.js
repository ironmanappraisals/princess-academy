'use strict';
// COLOURING STUDIO: a kids' paint program. 10 colouring pictures plus a blank page, a paint bucket, brush, crayon,
// chalky pastel, spray, sparkle paint, rainbow paint and an eraser, 24 named colours plus a full colour spectrum.
// "Magic edges" (on by default) keep paint inside the shape where the stroke started, so small hands get a tidy
// picture. Pictures are saved on the device, so she can come back and finish one later. Open-ended art builds
// fine-motor control and creativity; hearing each colour's name as she picks it builds vocabulary.
window.PA = window.PA || {};
PA.games = PA.games || [];
(function () {
  const U = PA.ui, S = PA.store, A = PA.audio;
  const W = 1200, H = 900, K = W / 800; // pictures are drawn on an 800 x 600 grid
  const LINE = '#3b2a4d';

  // ---------- the pictures (original line art) ----------
  const C = (x, y, r) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
  const E = (x, y, rx, ry) => `M${x - rx} ${y} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;
  const R = (x, y, w, h) => `M${x} ${y} h${w} v${h} h${-w} Z`;
  const ST = (x, y, r) => PA.art.starPath(x, y, r, r * 0.45);
  const HT = (x, y, s) => `M${x} ${y + s * 0.45} C${x - s * 0.95} ${y - s * 0.1} ${x - s * 0.55} ${y - s * 0.8} ${x} ${y - s * 0.3} C${x + s * 0.55} ${y - s * 0.8} ${x + s * 0.95} ${y - s * 0.1} ${x} ${y + s * 0.45} Z`;
  const flower = (x, y, r) => { const o = [C(x, y, r)]; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; o.push(C(+(x + Math.cos(a) * r * 1.9).toFixed(1), +(y + Math.sin(a) * r * 1.9).toFixed(1), r * 0.9)); } return o; };
  const cloud = (x, y, s) => `M${x} ${y} c${-25 * s} 0 ${-30 * s} ${-35 * s} ${-5 * s} ${-40 * s} c${0 * s} ${-30 * s} ${45 * s} ${-35 * s} ${55 * s} ${-10 * s} c${15 * s} ${-25 * s} ${60 * s} ${-15 * s} ${55 * s} ${15 * s} c${30 * s} ${0 * s} ${30 * s} ${35 * s} ${0 * s} ${35 * s} Z`;
  const SHEETS = [
    { id: 'castle', name: 'Castle', say: 'the castle', d: [
      'M0 525 Q200 505 400 525 T800 525',
      R(250, 260, 300, 265), R(170, 200, 80, 325), R(550, 200, 80, 325), R(340, 160, 120, 100),
      'M160 200 L210 90 L260 200 Z', 'M540 200 L590 90 L640 200 Z', 'M330 160 L400 50 L470 160 Z',
      'M360 525 L360 445 A40 40 0 0 1 440 445 L440 525', 'M400 455 L400 525',
      'M195 320 v-35 a15 15 0 0 1 30 0 v35 Z', 'M575 320 v-35 a15 15 0 0 1 30 0 v35 Z', C(400, 210, 24),
      'M290 330 v-30 a14 14 0 0 1 28 0 v30 Z', 'M482 330 v-30 a14 14 0 0 1 28 0 v30 Z',
      'M210 90 L210 50', 'M210 50 L245 61 L210 72 Z', 'M590 90 L590 50', 'M590 50 L625 61 L590 72 Z', 'M400 50 V12', 'M400 12 L438 24 L400 36 Z',
      C(90, 90, 42), cloud(660, 120, 1), 'M20 525 a38 38 0 0 1 76 0 a32 32 0 0 1 64 0', 'M650 525 a36 36 0 0 1 72 0 a30 30 0 0 1 60 0'] },
    { id: 'unicorn', name: 'Unicorn', say: 'the unicorn', d: [
      'M240 340 C240 290 300 280 360 285 L470 285 C490 240 500 200 530 170 C555 150 600 160 625 185 C645 205 640 235 615 240 C595 245 575 240 560 232 C545 260 530 300 525 330 C525 380 510 420 490 430 L490 520 L465 520 L460 440 L430 445 L430 520 L405 520 L400 445 L320 445 L320 520 L295 520 L290 440 L270 430 L270 520 L245 520 L240 420 C228 395 232 365 240 340 Z',
      'M584 163 L622 70 L607 171 Z', 'M593 142 L611 146 M600 120 L615 124 M608 98 L618 101',
      'M560 168 L552 128 L580 156', E(588, 196, 7, 10), C(626, 222, 3.5), 'M603 232 Q612 236 620 232',
      'M532 168 C505 165 490 190 503 212 C478 214 470 245 487 258 C462 265 458 290 472 288',
      'M242 350 C190 330 170 380 195 410 C175 430 190 470 225 455 C215 430 228 410 238 392',
      'M465 505 L490 505 M405 505 L430 505 M295 505 L320 505 M245 505 L270 505',
      'M0 545 Q100 528 200 545 T400 545 T600 545 T800 545',
      ST(110, 110, 38), ST(700, 90, 30), ST(150, 240, 22), HT(700, 310, 60), HT(90, 420, 44), C(560, 80, 26)] },
    { id: 'mermaid', name: 'Mermaid', say: 'the mermaid', d: [
      'M340 160 C330 70 470 70 460 160 C470 220 465 255 450 285 L350 285 C335 255 330 220 340 160 Z',
      C(400, 150, 55), 'M363 100 L370 66 L387 86 L400 56 L413 86 L430 66 L437 100 Q400 92 363 100 Z',
      C(381, 150, 6), C(419, 150, 6), 'M385 175 Q400 188 415 175',
      'M372 205 C365 240 358 280 362 320 L438 320 C442 280 435 240 428 205',
      'M368 258 a16 14 0 0 1 32 0 Z', 'M400 258 a16 14 0 0 1 32 0 Z',
      'M372 225 C335 255 325 290 340 312', 'M428 225 C465 255 475 290 460 312',
      'M362 320 C352 400 382 460 462 492 C500 505 522 500 540 482', 'M438 320 C443 380 460 420 520 450 C536 460 544 470 540 482',
      'M540 482 C560 430 620 432 640 452 C612 470 604 486 642 520 C600 532 560 515 540 482 Z',
      'M385 360 q10 10 20 0 M410 372 q10 10 20 0 M398 402 q10 10 20 0 M430 422 q10 10 20 0 M458 450 q10 10 20 0',
      C(200, 120, 20), C(232, 178, 12), C(612, 140, 18), C(640, 96, 10),
      E(650, 300, 52, 32), 'M598 300 L560 272 L560 328 Z', C(674, 292, 5),
      'M120 560 C92 480 150 440 120 360', 'M150 560 C180 480 128 440 160 380',
      ST(220, 488, 36), 'M0 560 Q200 535 400 560 T800 552'] },
    { id: 'butterfly', name: 'Butterfly', say: 'the butterfly', d: [
      E(400, 310, 18, 110), C(400, 180, 28),
      'M390 156 C372 112 352 100 340 92', C(336, 88, 8), 'M410 156 C428 112 448 100 460 92', C(464, 88, 8),
      'M383 250 C300 120 140 120 150 220 C155 300 260 320 383 300', 'M417 250 C500 120 660 120 650 220 C645 300 540 320 417 300',
      'M383 318 C300 310 200 360 230 440 C260 500 350 460 386 384', 'M417 318 C500 310 600 360 570 440 C540 500 450 460 414 384',
      C(250, 215, 30), C(550, 215, 30), C(300, 405, 22), C(500, 405, 22), C(330, 262, 14), C(470, 262, 14),
      ...flower(110, 500, 20), ...flower(690, 500, 20), 'M0 572 L800 572', cloud(690, 90, 0.8), cloud(130, 90, 0.7)] },
    { id: 'cupcake', name: 'Cupcake', say: 'the cupcake', d: [
      'M260 365 L300 540 L500 540 L540 365 Z', 'M310 365 L330 540 M360 365 L370 540 M400 365 L400 540 M440 365 L430 540 M490 365 L470 540',
      'M240 365 C200 360 205 300 255 300 C228 250 290 222 330 236 C332 182 420 172 440 216 C480 190 560 228 525 280 C582 290 582 362 540 365 Z',
      'M262 330 C330 352 470 352 540 332', 'M300 282 C360 298 440 298 500 278',
      C(410, 158, 28), 'M410 130 C415 104 430 94 446 90',
      'M300 250 l18 -8 M352 262 l14 10 M420 252 l18 -4 M470 300 l12 12 M330 312 l18 2 M440 318 l16 -8 M380 220 l14 6',
      E(400, 562, 210, 20), ST(120, 140, 40), ST(680, 150, 34), HT(130, 430, 70), HT(680, 430, 60), C(650, 60, 18), C(160, 290, 14)] },
    { id: 'garden', name: 'Flower garden', say: 'the flower garden', d: [
      ...flower(200, 250, 30), ...flower(400, 190, 30), ...flower(612, 260, 30),
      'M200 307 C205 380 195 440 200 540', 'M400 247 C405 330 395 440 400 540', 'M612 317 C607 380 617 440 612 540',
      'M200 430 C240 400 270 410 282 430 C252 452 222 452 200 430 Z', 'M400 400 C360 370 330 380 318 400 C348 422 378 422 400 400 Z',
      'M612 450 C652 420 682 430 694 450 C664 472 634 472 612 450 Z',
      'M0 540 L800 540', C(720, 80, 42), 'M720 20 V4 M780 80 H796 M762 38 L774 26 M762 122 L774 134 M678 38 L666 26',
      cloud(130, 110, 0.9), E(520, 500, 28, 22), 'M520 478 L520 522', C(550, 500, 10), C(508, 492, 5), C(532, 510, 5),
      ST(320, 90, 24), 'M60 540 l12 -28 l12 28 M100 540 l12 -28 l12 28 M720 540 l12 -28 l12 28 M300 540 l12 -28 l12 28'] },
    { id: 'kitten', name: 'Kitten', say: 'the kitten', d: [
      E(400, 430, 125, 95), C(400, 240, 95),
      'M326 184 L318 108 L374 160', 'M474 184 L482 108 L426 160', 'M334 162 L330 128 L356 152', 'M466 162 L470 128 L444 152',
      E(365, 232, 14, 18), E(435, 232, 14, 18), 'M392 266 L408 266 L400 276 Z', 'M400 276 Q390 292 378 286 M400 276 Q410 292 422 286',
      'M332 272 L276 262 M332 284 L276 292 M468 272 L524 262 M468 284 L524 292',
      E(345, 520, 36, 18), E(455, 520, 36, 18), 'M522 440 C602 432 622 352 582 324 C574 346 592 398 518 412',
      C(660, 495, 52), 'M618 466 C648 496 668 516 698 522 M612 498 C646 518 666 538 684 544 M636 448 C666 464 696 486 708 506',
      'M708 520 C740 540 760 560 790 556', HT(400, 345, 34), ST(120, 120, 34), ST(680, 110, 26), 'M0 560 L800 560'] },
    { id: 'rainbow', name: 'Rainbow', say: 'the rainbow', d: [
      'M70 420 A330 330 0 0 1 730 420', 'M110 420 A290 290 0 0 1 690 420', 'M150 420 A250 250 0 0 1 650 420',
      'M190 420 A210 210 0 0 1 610 420', 'M230 420 A170 170 0 0 1 570 420', 'M70 420 L230 420', 'M570 420 L730 420',
      'M40 470 C20 440 50 420 80 422 L240 422 C275 425 285 470 250 470 Z', 'M760 470 C780 440 750 420 720 422 L560 422 C525 425 515 470 550 470 Z',
      C(680, 100, 46), E(150, 120, 52, 62), 'M150 58 C122 92 122 150 150 182 M150 58 C178 92 178 150 150 182',
      R(130, 205, 40, 28), 'M110 160 L132 205 M190 160 L168 205',
      'M0 540 Q200 490 400 540 T800 530', 'M470 90 q15 -15 30 0 q15 -15 30 0', 'M560 150 q12 -12 24 0 q12 -12 24 0',
      ...flower(120, 560, 14), ...flower(680, 565, 14), HT(400, 480, 50)] },
    { id: 'sea', name: 'Under the sea', say: 'the sea', d: [
      E(300, 260, 140, 85), 'M160 260 L80 190 L95 260 L80 330 Z',
      'M262 177 C240 228 240 292 262 343', 'M332 176 C312 228 312 292 332 344',
      'M280 177 C300 128 360 140 372 182', C(392, 240, 14), C(396, 236, 5), 'M432 282 Q414 292 402 284',
      E(620, 360, 70, 60), C(598, 350, 9), C(642, 350, 9), 'M600 382 Q620 398 640 382',
      'M565 395 C550 450 590 470 570 520', 'M600 418 C595 470 625 490 610 540', 'M640 418 C650 470 620 490 640 540', 'M675 395 C690 450 650 470 675 520',
      ST(140, 490, 48), 'M342 545 C336 482 424 482 418 545 Z', 'M380 545 L380 492 M362 545 L352 500 M398 545 L408 500',
      'M480 580 C450 500 520 450 480 360 C512 420 522 500 500 580 Z', C(452, 128, 18), C(482, 88, 12), C(504, 58, 8), C(712, 210, 14), C(740, 170, 9),
      'M0 562 Q200 532 400 562 T800 556'] },
    { id: 'princess', name: 'Princess', say: 'the princess', d: [
      'M325 210 C310 100 490 100 475 210 C482 245 480 268 472 285 L328 285 C320 268 318 245 325 210 Z',
      C(400, 200, 68), 'M345 140 L350 95 L375 120 L400 85 L425 120 L450 95 L455 140 Q400 128 345 140 Z', C(400, 116, 8),
      E(375, 198, 8, 11), E(425, 198, 8, 11), 'M380 232 Q400 250 420 232', C(352, 226, 10), C(448, 226, 10),
      'M385 268 L385 292 M415 268 L415 292',
      'M350 292 C370 302 430 302 450 292 L440 362 L360 362 Z', C(342, 306, 24), C(458, 306, 24),
      'M360 362 C320 420 262 500 232 560 L568 560 C538 500 480 420 440 362 Z',
      'M232 560 C262 540 292 575 322 555 C352 540 382 575 412 555 C442 540 472 575 502 555 C532 540 552 570 568 560',
      'M330 326 C314 370 318 412 340 432', 'M470 326 C486 370 482 412 460 432',
      'M300 470 Q400 500 500 470', ST(400, 330, 14),
      ST(120, 120, 40), ST(690, 140, 32), HT(120, 330, 60), HT(690, 360, 54), C(620, 60, 18), C(200, 520, 20), C(620, 520, 16)] },
    { id: 'blank', name: 'Blank page', say: 'a blank page', d: [] }
  ];

  // ---------- colours ----------
  const COLOURS = [
    ['red', '#ff3b30'], ['orange', '#ff9500'], ['yellow', '#ffd60a'], ['lime green', '#a8e05f'], ['green', '#34c759'], ['dark green', '#1f8a4c'],
    ['turquoise', '#2ed3c6'], ['light blue', '#7fd0ff'], ['blue', '#2f6fde'], ['navy blue', '#1c2f7a'], ['purple', '#8e5cf6'], ['lilac', '#c9a7ff'],
    ['pink', '#ff8fc8'], ['hot pink', '#ff2d95'], ['peach', '#ffc9a8'], ['gold', '#e6b422'], ['brown', '#8b5a2b'], ['tan', '#d9a066'],
    ['light skin', '#ffe0c4'], ['skin', '#e0a476'], ['dark skin', '#8d5a3b'], ['black', '#222222'], ['grey', '#9a9aa6'], ['white', '#ffffff']
  ];
  const TOOLS = [
    { id: 'fill', icon: '🪣', say: 'Paint bucket! Tap a space to fill it with colour.' },
    { id: 'brush', icon: '🖌️', say: 'Paint brush!' },
    { id: 'crayon', icon: '🖍️', say: 'Crayon!' },
    { id: 'pastel', icon: '<svg viewBox="0 0 40 40"><rect x="6" y="15" width="28" height="11" rx="5" transform="rotate(-35 20 20)" fill="#ffb3d1" stroke="#c9789d" stroke-width="2"/><circle cx="8" cy="32" r="3" fill="#ffd0e4"/><circle cx="14" cy="35" r="2" fill="#ffd0e4"/></svg>', say: 'Chalky pastel!' },
    { id: 'spray', icon: '<svg viewBox="0 0 40 40"><rect x="10" y="14" width="16" height="24" rx="4" fill="#7fb5ff" stroke="#3f74c4" stroke-width="2"/><rect x="13" y="7" width="10" height="8" rx="2" fill="#d6e4f7" stroke="#3f74c4" stroke-width="2"/><circle cx="31" cy="8" r="1.6" fill="#3f74c4"/><circle cx="35" cy="12" r="1.6" fill="#3f74c4"/><circle cx="34" cy="5" r="1.4" fill="#3f74c4"/><circle cx="38" cy="8" r="1.2" fill="#3f74c4"/></svg>', say: 'Spray paint! Hold your finger down.' },
    { id: 'sparkle', icon: '✨', say: 'Sparkle paint!' },
    { id: 'rainbow', icon: '🌈', say: 'Rainbow paint!' },
    { id: 'eraser', icon: '🧽', say: 'Eraser! Rub out the paint.' }
  ];
  const SIZES = [10, 24, 48];

  // ---------- saved pictures (one per sheet, as a picture file on the device) ----------
  // Pictures live in IndexedDB. They used to be in localStorage, which Safari caps at about 5 MB for the whole site:
  // a book of busy pictures filled it, and then new pictures (and her game progress) silently stopped saving.
  // localStorage is now only the fallback for when the database can't be used.
  const LS = 'pa-colour:';
  const Pics = (function () {
    const cache = new Map(); // id -> picture, so the picker can draw straight away
    let db = null;
    const openDb = () => new Promise(res => {
      let over = false;
      const fin = d => { if (over) { if (d) d.close(); return; } over = true; res(d); };
      setTimeout(() => fin(null), 4000); // some Safari versions never answer
      try {
        const q = indexedDB.open('princess-academy-pictures', 1);
        q.onupgradeneeded = () => q.result.createObjectStore('pics');
        q.onsuccess = () => fin(q.result);
        q.onerror = () => fin(null);
      } catch (e) { fin(null); }
    });
    // resolves true only once the pictures are really on the disk
    const write = list => new Promise(res => {
      if (!db) return res(false);
      try {
        const t = db.transaction('pics', 'readwrite');
        t.oncomplete = () => res(true);
        t.onerror = t.onabort = () => res(false);
        list.forEach(([id, pic]) => t.objectStore('pics').put(pic, id));
      } catch (e) { res(false); }
    });
    const readAll = () => new Promise(res => {
      if (!db) return res();
      try {
        const t = db.transaction('pics', 'readonly'), q = t.objectStore('pics').openCursor();
        q.onsuccess = () => { const k = q.result; if (k) { cache.set(k.key, k.value); k.continue(); } };
        t.oncomplete = t.onerror = t.onabort = () => res();
      } catch (e) { res(); }
    });
    const drop = id => { try { localStorage.removeItem(LS + id); } catch (e) { } };
    const ready = (async () => {
      db = await openDb();
      await readAll();
      // move pictures out of localStorage; the old copy goes only after the new one is safely written
      const old = [];
      SHEETS.forEach(sh => { try { const p = localStorage.getItem(LS + sh.id); if (p) { old.push([sh.id, p]); cache.set(sh.id, p); } } catch (e) { } });
      if (old.length && await write(old)) { old.forEach(([id]) => drop(id)); S.save(); }
    })();
    return {
      ready,
      get: id => cache.get(id) || null,
      async put(id, pic) {
        cache.set(id, pic);
        await ready;
        let ok = await write([[id, pic]]);
        if (!ok) { db = await openDb(); ok = await write([[id, pic]]); } // Safari can drop the connection in the background
        if (ok) { drop(id); return true; }
        try { localStorage.setItem(LS + id, pic); return true; } catch (e) { return false; }
      }
    };
  })();
  const thumbSvg = sh => `<svg viewBox="0 0 800 600" aria-hidden="true"><g fill="none" stroke="${LINE}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${sh.d.map(p => `<path d="${p}"/>`).join('')}</g></svg>`;

  // ---------- picture picker ----------
  const game = {
    id: 'paint', name: 'Colouring', icon: '🎨', color: '#fff0d6', maxLevel: 1, free: true,
    rewardSay: '', // set when a picture is finished
    skill: 'Creativity, colour names and fine-motor control',
    research: 'Open-ended art builds fine-motor control, planning and creativity, and each colour is named as she picks it, which builds vocabulary. "Magic edges" keep paint inside the shape she starts in, so small hands get a tidy result; turn it off with the 🪄 button for free painting. Pictures save on the device.',
    levels: ['Free colouring'],
    tryAtHome: ['Ask her to tell you a story about her picture.', 'Colour a picture together: you choose a colour, then she chooses one.', 'Mix real paints and see if she can make the colours on the screen.'],
    open() {
      if (S.timeUp()) return U.rest();
      const from = U.current;
      Pics.ready.then(() => { if (U.current === from) picker(true); });
    }
  };
  function picker(greet) {
    const s = U.el('div', 'screen paint-pick');
    const th = U.THEMES.paint;
    if (th) { s.style.background = th.bg; s.appendChild(U.deco(th)); }
    const top = U.el('div', 'topbar');
    const home = U.el('button', 'icon-btn', '<span class="emoji">🏰</span>'); home.setAttribute('aria-label', 'Back to the castle');
    top.append(home, U.el('div', 'game-title', 'Colouring'));
    const grid = U.el('div', 'sheet-grid');
    SHEETS.forEach(sh => {
      const b = U.el('button', 'card sheet-card');
      const saved = Pics.get(sh.id);
      b.innerHTML = (saved ? `<img src="${saved}" alt="">` : '') + thumbSvg(sh);
      b.setAttribute('aria-label', sh.name);
      U.tag(b, sh.say.replace(/^(the|a) /, ''));
      b.onclick = () => { A.sfx('tap'); studio(sh); };
      grid.appendChild(b);
    });
    s.append(top, grid);
    U.show(s);
    home.onclick = () => { A.sfx('tap'); PA.app.home(); };
    if (greet) A.say('Pick a picture to colour!');
  }

  // ---------- the studio ----------
  function studio(sheet) {
    const st = S.state;
    const pref = S.game('paint').extra || (S.game('paint').extra = {});
    let tool = pref.tool || 'fill', colour = pref.colour || '#ff8fc8', size = pref.size || 24;
    let magic = pref.magic !== false;
    const started = Date.now();

    const s = U.el('div', 'screen paint-screen');
    const th = U.THEMES.paint;
    if (th) s.style.background = th.bg;
    const top = U.el('div', 'topbar');
    const back = U.el('button', 'icon-btn', '<span class="emoji">🖼️</span>'); back.setAttribute('aria-label', 'Pick another picture');
    const undoB = U.el('button', 'icon-btn', '<span class="emoji">↩️</span>'); undoB.setAttribute('aria-label', 'Undo');
    const clearB = U.el('button', 'icon-btn', '<span class="emoji">🗑️</span>'); clearB.setAttribute('aria-label', 'Start again');
    const done = U.el('button', 'btn mint small', '<span class="emoji">✅</span> Done');
    top.append(back, U.el('div', 'game-title', sheet.name), U.el('div', 'spacer'), undoB, clearB, done);

    const body = U.el('div', 'pbody');
    const tools = U.el('div', 'ptools');
    const wrap = U.el('div', 'pwrap');
    const paper = U.el('div', 'paper');
    const pc = document.createElement('canvas'), lc = document.createElement('canvas');
    pc.width = lc.width = W; pc.height = lc.height = H;
    paper.append(pc, lc);
    wrap.appendChild(paper);
    const pal = U.el('div', 'ppal');
    body.append(tools, wrap, pal);
    s.append(top, body);
    const pctx = pc.getContext('2d'), lctx = lc.getContext('2d');
    const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
    const tctx = tmp.getContext('2d');

    // --- toolbar ---
    const toolBtns = TOOLS.map(t => {
      const b = U.el('button', 'ptool' + (t.id === tool ? ' on' : ''), `<span class="emoji">${t.icon}</span>`);
      b.setAttribute('aria-label', t.id);
      b.onclick = () => { tool = t.id; pref.tool = tool; S.save(); toolBtns.forEach(x => x.classList.toggle('on', x === b)); A.sfx('tap'); A.say(t.say); };
      tools.appendChild(b);
      return b;
    });
    const sizeBtns = SIZES.map(z => {
      const b = U.el('button', 'ptool size' + (z === size ? ' on' : ''), `<i style="width:${(0.35 + z / 48 * 1.6).toFixed(2)}rem;height:${(0.35 + z / 48 * 1.6).toFixed(2)}rem"></i>`);
      b.setAttribute('aria-label', 'size ' + z);
      b.onclick = () => { size = z; pref.size = z; S.save(); sizeBtns.forEach(x => x.classList.toggle('on', x === b)); A.sfx('tap'); A.say(z === 10 ? 'Thin!' : z === 24 ? 'Medium!' : 'Big and fat!'); };
      tools.appendChild(b);
      return b;
    });
    const magicB = U.el('button', 'ptool pmagic' + (magic ? ' on' : ''), '<span class="emoji">🪄</span>');
    magicB.setAttribute('aria-label', 'Magic edges');
    magicB.onclick = () => {
      magic = !magic; pref.magic = magic; S.save(); magicB.classList.toggle('on', magic); A.sfx('tap');
      A.say(magic ? 'Magic edges on! Your paint stays inside the lines.' : 'Magic edges off! Paint anywhere.');
    };
    tools.appendChild(magicB);
    sizeBtns.forEach(b => b.style.background = '#fff');

    // --- palette ---
    const cur = U.el('div', 'pcur');
    const swatches = U.el('div', 'pswatches');
    const setColour = (c, name, el) => {
      colour = c; pref.colour = c; S.save();
      cur.style.background = c;
      swatches.querySelectorAll('.psw').forEach(x => x.classList.toggle('on', x === el));
      if (name) A.say(name.charAt(0).toUpperCase() + name.slice(1) + '!');
    };
    COLOURS.forEach(([name, hex]) => {
      const b = U.el('button', 'psw' + (hex === colour ? ' on' : ''));
      b.style.background = hex; b.setAttribute('aria-label', name);
      b.onclick = () => { A.sfx('tap'); setColour(hex, name, b); };
      swatches.appendChild(b);
    });
    const more = U.el('button', 'pmore', '<span class="emoji">🎨</span>');
    more.setAttribute('aria-label', 'More colours');
    more.onclick = () => { A.sfx('tap'); spectrum(); };
    cur.style.background = colour;
    pal.append(cur, swatches, more);

    // --- fit the paper (4:3) into the space left over ---
    const layout = () => {
      const aw = wrap.clientWidth, ah = wrap.clientHeight;
      if (!aw || !ah) return;
      const k = Math.min(aw / 4, ah / 3);
      paper.style.width = Math.floor(k * 4) + 'px'; paper.style.height = Math.floor(k * 3) + 'px';
    };
    let ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(layout); ro.observe(wrap); } else window.addEventListener('resize', layout);

    U.show(s);
    layout();
    const flush = () => { save(true); }; // leaving the app: save straight away
    document.addEventListener('visibilitychange', flush);
    window.addEventListener('pagehide', flush);
    const leave = () => {
      stroke = null; clearInterval(sprayT); clearTimeout(saveT);
      document.removeEventListener('visibilitychange', flush);
      window.removeEventListener('pagehide', flush);
      if (ro) ro.disconnect(); else window.removeEventListener('resize', layout);
      // hand the memory back now: an old iPad runs out of canvas space after a few pictures otherwise
      [pc, lc, tmp].concat(undos, Array.from(masks.values())).forEach(x => { x.width = x.height = 0; });
      undos.length = 0; masks.clear();
      S.tickPlay(Date.now() - started);
    };
    s.onLeave = () => { save(true); leave(); };

    // --- line art and its regions ---
    lctx.setTransform(K, 0, 0, K, 0, 0);
    lctx.lineWidth = 5; lctx.strokeStyle = LINE; lctx.lineJoin = 'round'; lctx.lineCap = 'round';
    sheet.d.forEach(d => lctx.stroke(new Path2D(d)));
    lctx.setTransform(1, 0, 0, 1, 0, 0);
    const N = W * H;
    const lab = new Int32Array(N);   // 0 = line, 1.. = the space it belongs to
    const queue = new Int32Array(N);
    {
      const data = lctx.getImageData(0, 0, W, H).data;
      for (let i = 0; i < N; i++) lab[i] = data[i * 4 + 3] >= 100 ? 0 : -1;
      let n = 0;
      for (let i = 0; i < N; i++) {
        if (lab[i] !== -1) continue;
        n++; let sp = 0; queue[sp++] = i; lab[i] = n;
        while (sp) {
          const p = queue[--sp], x = p % W;
          if (x > 0 && lab[p - 1] === -1) { lab[p - 1] = n; queue[sp++] = p - 1; }
          if (x < W - 1 && lab[p + 1] === -1) { lab[p + 1] = n; queue[sp++] = p + 1; }
          if (p >= W && lab[p - W] === -1) { lab[p - W] = n; queue[sp++] = p - W; }
          if (p < N - W && lab[p + W] === -1) { lab[p + W] = n; queue[sp++] = p + W; }
        }
      }
    }
    // the space under a point (a tap right on a line picks the nearest space)
    const regionAt = (x, y) => {
      x = Math.max(0, Math.min(W - 1, Math.round(x))); y = Math.max(0, Math.min(H - 1, Math.round(y)));
      if (lab[y * W + x] > 0) return lab[y * W + x];
      for (let r = 1; r <= 14; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
        const xx = x + dx, yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < W && yy < H && lab[yy * W + xx] > 0) return lab[yy * W + xx];
      }
      return 0;
    };
    // a mask of one space, reaching a few pixels under its outline so no white gap shows at the edges
    const masks = new Map();
    const maskFor = L => {
      if (masks.has(L)) { const m = masks.get(L); masks.delete(L); masks.set(L, m); return m; }
      const px = new Uint8ClampedArray(N * 4);
      let qh = 0, qt = 0;
      for (let p = 0; p < N; p++) if (lab[p] === L) px[p * 4 + 3] = 255;
      const depth = new Uint8Array(N);
      for (let p = 0; p < N; p++) {
        if (lab[p] !== L) continue;
        const x = p % W;
        const nb = [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W];
        for (const q of nb) if (q >= 0 && q < N && lab[q] === 0 && !px[q * 4 + 3]) { px[q * 4 + 3] = 255; depth[q] = 1; queue[qt++] = q; }
      }
      while (qh < qt) {
        const p = queue[qh++]; if (depth[p] >= 4) continue;
        const x = p % W;
        const nb = [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W];
        for (const q of nb) if (q >= 0 && q < N && lab[q] === 0 && !px[q * 4 + 3]) { px[q * 4 + 3] = 255; depth[q] = depth[p] + 1; queue[qt++] = q; }
      }
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      c.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0);
      masks.set(L, c);
      if (masks.size > 5) { const k = masks.keys().next().value; masks.get(k).width = 0; masks.delete(k); }
      return c;
    };

    // --- earlier colouring of this picture ---
    const saved = Pics.get(sheet.id);
    let loaded = !saved; // no painting until the earlier picture is back on the page
    if (saved) { const img = new Image(); img.onload = () => { pctx.drawImage(img, 0, 0, W, H); loaded = true; }; img.onerror = () => { loaded = true; }; img.src = saved; }

    // --- undo ---
    const undos = [];
    const snapshot = () => {
      const c = undos.length >= 6 ? undos.shift() : document.createElement('canvas');
      c.width = W; c.height = H;
      const cx = c.getContext('2d'); cx.clearRect(0, 0, W, H); cx.drawImage(pc, 0, 0);
      undos.push(c);
    };
    undoB.onclick = () => {
      A.sfx('tap');
      const c = undos.pop();
      if (!c) return A.say('Nothing to undo!');
      pctx.clearRect(0, 0, W, H); pctx.drawImage(c, 0, 0); c.width = 0; dirty();
    };
    let clearArmed = 0;
    clearB.onclick = () => {
      A.sfx('tap');
      if (Date.now() - clearArmed > 3000) { clearArmed = Date.now(); clearB.classList.add('armed'); A.say('Start again? Tap the bin again to clear the picture.'); setTimeout(() => clearB.classList.remove('armed'), 3000); return; }
      clearArmed = 0; clearB.classList.remove('armed');
      snapshot(); pctx.clearRect(0, 0, W, H); dirty(); A.say('A fresh new page!');
    };

    // --- saving ---
    let saveT = null, painted = 0, unsaved = false, lastSave = Promise.resolve(true);
    const saveNow = () => {
      if (!unsaved) return;
      let pic = '';
      try {
        const c = document.createElement('canvas'); c.width = 800; c.height = 600;
        const cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, 800, 600); cx.drawImage(pc, 0, 0, 800, 600);
        pic = c.toDataURL('image/jpeg', 0.8);
        c.width = 0;
      } catch (e) { }
      // out of canvas memory gives an empty picture: never let that replace a good one
      if (pic.length < 1000) { lastSave = Promise.resolve(false); return; }
      unsaved = false;
      lastSave = Pics.put(sheet.id, pic).then(ok => { if (!ok) unsaved = true; return ok; });
    };
    // the result says whether the picture is really on the device
    const save = now => {
      clearTimeout(saveT);
      if (now) saveNow(); else saveT = setTimeout(saveNow, 1500);
      return lastSave;
    };
    const dirty = () => { painted++; unsaved = true; save(false); if (painted === 6) U.go(done, true); };

    // --- painting ---
    const pt = e => { const r = paper.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    const grains = {};
    const grain = (c, holes, alpha) => {
      const key = c + holes;
      if (grains[key]) return grains[key];
      const g = document.createElement('canvas'); g.width = g.height = 64;
      const gx = g.getContext('2d'); gx.fillStyle = c; gx.globalAlpha = alpha; gx.fillRect(0, 0, 64, 64);
      gx.globalCompositeOperation = 'destination-out'; gx.globalAlpha = 1;
      for (let i = 0; i < holes; i++) { gx.fillStyle = `rgba(0,0,0,${(0.3 + Math.random() * 0.7).toFixed(2)})`; gx.fillRect(Math.random() * 64, Math.random() * 64, 1 + Math.random() * 2.2, 1 + Math.random() * 1.6); }
      return (grains[key] = tctx.createPattern(g, 'repeat'));
    };
    const spark = (x, y, r, c) => {
      tctx.fillStyle = c; tctx.beginPath();
      tctx.moveTo(x, y - r); tctx.quadraticCurveTo(x, y, x + r, y); tctx.quadraticCurveTo(x, y, x, y + r);
      tctx.quadraticCurveTo(x, y, x - r, y); tctx.quadraticCurveTo(x, y, x, y - r); tctx.fill();
    };
    let stroke = null;
    function seg(a, b) {
      const sz = size, pad = sz * 1.7 + 16;
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) - pad)), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) - pad));
      const x1 = Math.min(W, Math.ceil(Math.max(a[0], b[0]) + pad)), y1 = Math.min(H, Math.ceil(Math.max(a[1], b[1]) + pad));
      const w = x1 - x0, h = y1 - y0;
      if (w <= 0 || h <= 0) return;
      tctx.save();
      tctx.clearRect(x0, y0, w, h);
      tctx.beginPath(); tctx.rect(x0, y0, w, h); tctx.clip();
      tctx.lineCap = 'round'; tctx.lineJoin = 'round';
      const line = (style, lw, alpha) => { tctx.globalAlpha = alpha || 1; tctx.strokeStyle = style; tctx.lineWidth = lw; tctx.beginPath(); tctx.moveTo(a[0], a[1]); tctx.lineTo(b[0] + 0.01, b[1]); tctx.stroke(); tctx.globalAlpha = 1; };
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (tool === 'brush') line(colour, sz);
      else if (tool === 'eraser') line('#000', sz * 1.3);
      else if (tool === 'crayon') { line(grain(colour, 900, 0.95), sz * 0.9); }
      else if (tool === 'pastel') { line(grain(colour, 1600, 0.6), sz * 1.6); line(grain(colour, 1200, 0.35), sz * 1.1); }
      else if (tool === 'rainbow') { line(`hsl(${stroke.hue % 360},95%,58%)`, sz); stroke.hue += len * 0.45; }
      else if (tool === 'sparkle') {
        line(colour, sz * 0.85);
        const n = Math.max(1, Math.round(len / 14));
        for (let i = 0; i < n; i++) {
          if (Math.random() < 0.55) continue;
          const t = Math.random(), x = a[0] + (b[0] - a[0]) * t + (Math.random() - 0.5) * sz * 1.4, y = a[1] + (b[1] - a[1]) * t + (Math.random() - 0.5) * sz * 1.4;
          spark(x, y, 4 + Math.random() * (5 + sz * 0.25), U.pick(['#ffffff', '#fff6b0', '#ffe066', '#ffffff']));
        }
        for (let i = 0; i < n * 2; i++) { tctx.fillStyle = 'rgba(255,255,255,.9)'; tctx.fillRect(a[0] + (b[0] - a[0]) * Math.random() + (Math.random() - 0.5) * sz, a[1] + (b[1] - a[1]) * Math.random() + (Math.random() - 0.5) * sz, 2, 2); }
      } else if (tool === 'spray') {
        tctx.fillStyle = colour;
        const steps = Math.max(1, Math.round(len / 6)), rad = sz * 1.4;
        for (let k = 0; k <= steps; k++) {
          const cx = a[0] + (b[0] - a[0]) * k / steps, cy = a[1] + (b[1] - a[1]) * k / steps;
          for (let i = 0; i < 10 + sz; i++) {
            const ang = Math.random() * Math.PI * 2, r = rad * Math.sqrt(Math.random());
            tctx.globalAlpha = 0.5 + Math.random() * 0.5;
            tctx.fillRect(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 2.2, 2.2);
          }
        }
        tctx.globalAlpha = 1;
      }
      if (stroke.mask) { tctx.globalCompositeOperation = 'destination-in'; tctx.drawImage(stroke.mask, x0, y0, w, h, x0, y0, w, h); }
      tctx.restore();
      if (tool === 'eraser') pctx.globalCompositeOperation = 'destination-out';
      pctx.drawImage(tmp, x0, y0, w, h, x0, y0, w, h);
      pctx.globalCompositeOperation = 'source-over';
    }
    function fillAt(p) {
      const L = regionAt(p[0], p[1]);
      if (!L) return;
      snapshot();
      tctx.save();
      tctx.clearRect(0, 0, W, H);
      tctx.fillStyle = colour; tctx.fillRect(0, 0, W, H);
      tctx.globalCompositeOperation = 'destination-in'; tctx.drawImage(maskFor(L), 0, 0);
      tctx.restore();
      pctx.drawImage(tmp, 0, 0);
      A.sfx('sparkle'); dirty();
    }
    let sprayT = null, finishing = false;
    paper.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (stroke || !loaded || finishing) return;
      try { paper.setPointerCapture(e.pointerId); } catch (er) { }
      const p = pt(e);
      if (tool === 'fill') return fillAt(p);
      snapshot();
      const L = magic ? regionAt(p[0], p[1]) : 0;
      stroke = { id: e.pointerId, last: p, mask: L ? maskFor(L) : null, hue: Math.random() * 360 };
      seg(p, p);
      if (tool === 'spray') sprayT = setInterval(() => { if (stroke) seg(stroke.last, stroke.last); }, 45);
    });
    paper.addEventListener('pointermove', e => {
      if (!stroke || e.pointerId !== stroke.id) return;
      const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      (list.length ? list : [e]).forEach(ev => { const p = pt(ev); seg(stroke.last, p); stroke.last = p; });
    });
    const end = e => {
      if (!stroke || e.pointerId !== stroke.id) return;
      stroke = null; clearInterval(sprayT); dirty();
    };
    paper.addEventListener('pointerup', end);
    paper.addEventListener('pointercancel', end);

    // --- every colour: a spectrum to tap ---
    function spectrum() {
      const ov = U.el('div', 'spectrum-ov');
      const box = U.el('div', 'card spectrum-box');
      const sc = document.createElement('canvas'); sc.width = 360; sc.height = 220;
      const sx = sc.getContext('2d');
      const hg = sx.createLinearGradient(0, 0, 360, 0);
      for (let i = 0; i <= 12; i++) hg.addColorStop(i / 12, `hsl(${i * 30},100%,50%)`);
      sx.fillStyle = hg; sx.fillRect(0, 0, 360, 190);
      const wg = sx.createLinearGradient(0, 0, 0, 95); wg.addColorStop(0, 'rgba(255,255,255,1)'); wg.addColorStop(1, 'rgba(255,255,255,0)');
      sx.fillStyle = wg; sx.fillRect(0, 0, 360, 95);
      const bg = sx.createLinearGradient(0, 95, 0, 190); bg.addColorStop(0, 'rgba(0,0,0,0)'); bg.addColorStop(1, 'rgba(0,0,0,.85)');
      sx.fillStyle = bg; sx.fillRect(0, 95, 360, 95);
      const gg = sx.createLinearGradient(0, 0, 360, 0); gg.addColorStop(0, '#fff'); gg.addColorStop(1, '#000');
      sx.fillStyle = gg; sx.fillRect(0, 192, 360, 28);
      const close = U.el('button', 'icon-btn', '<span class="emoji">✖️</span>');
      box.append(sc, close);
      ov.appendChild(box); s.appendChild(ov);
      A.say('Tap any colour you like!');
      const pick = e => {
        const r = sc.getBoundingClientRect();
        const x = Math.max(0, Math.min(359, (e.clientX - r.left) / r.width * 360)), y = Math.max(0, Math.min(219, (e.clientY - r.top) / r.height * 220));
        const d = sx.getImageData(x | 0, y | 0, 1, 1).data;
        setColour('#' + ((1 << 24) | (d[0] << 16) | (d[1] << 8) | d[2]).toString(16).slice(1), null, null);
        A.sfx('tap'); ov.remove();
      };
      sc.addEventListener('pointerup', pick);
      close.onclick = () => { A.sfx('tap'); ov.remove(); };
      ov.addEventListener('pointerdown', e => { if (e.target === ov) ov.remove(); });
    }

    back.onclick = () => { A.sfx('tap'); save(true); picker(false); };
    done.onclick = async () => {
      if (finishing) return;
      A.sfx('tap');
      if (!painted && !saved) return A.say('Colour your picture first, then tap done!');
      finishing = true;
      const ok = await save(true);
      if (U.current !== s) return; // she went somewhere else while it was saving
      game.rewardSay = ok ? 'What a beautiful picture! I saved it for you.' : 'What a beautiful picture! I could not save this one, so show it to a grown-up!';
      s.onLeave = null; leave();
      const g = S.game('paint'); g.rounds++; S.save();
      U.reward(game, { up: false, down: false, level: 1 }, false);
    };
    A.say(`Let's colour ${sheet.say}! Pick a paint and a colour.`);
  }

  PA.games.push(game);
})();
