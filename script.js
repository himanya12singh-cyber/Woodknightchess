'use strict';
/* ================= WoodKnight Chess ================= */
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const LEVELS = [
  { n: 'Martin', tag: 'Beginner', lo: 200, hi: 700 },
  { n: 'Oliver', tag: 'Casual', lo: 700, hi: 1000 },
  { n: 'Sophia', tag: 'Club newcomer', lo: 1000, hi: 1400 },
  { n: 'Daniel', tag: 'Club player', lo: 1400, hi: 1800 },
  { n: 'Isabella', tag: 'Advanced', lo: 1800, hi: 2000 },
  { n: 'Viktor', tag: 'Expert', lo: 2000, hi: 2400 },
  { n: 'Anya', tag: 'Master', lo: 2400, hi: 2600 },
  { n: 'Dmitri', tag: 'Grandmaster', lo: 2600, hi: 2800 },
  { n: 'Stockfish Max', tag: 'Super GM', lo: 2800, hi: 3000 }
];
const PIECE = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const SF_URLS = [
  'https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js',
  'https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js'
];
const CATS = {
  brilliant: ['!!', 'Brilliant'], great: ['!', 'Great'], best: ['★', 'Best'], excellent: ['👍', 'Excellent'],
  good: ['✓', 'Good'], book: ['📖', 'Book'], inaccuracy: ['?!', 'Inaccuracy'], mistake: ['?', 'Mistake'], blunder: ['??', 'Blunder']
};
const BOOK = [
  'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O', 'e4 e5 Nf3 Nc6 Bc4 Nf6 d4 exd4 O-O Nxe4',
  'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7', 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5',
  'e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5', 'e4 e5 Nc3 Nf6 f4 d5', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5',
  'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7', 'e4 c5 c3 d5 exd5 Qxd5 d4 Nf6',
  'e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6', 'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3', 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6',
  'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7', 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5',
  'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 c6 Nf3 Nf6', 'e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O', 'e4 g6 d4 Bg7 Nc3 d6 f4 Nf6',
  'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5', 'd4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6',
  'd4 d5 Nf3 Nf6 Bf4 e6 e3 c5 c3 Nc6', 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6', 'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O',
  'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5', 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7', 'd4 Nf6 Nf3 g6 c4 Bg7 Nc3 O-O e4 d6',
  'd4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7 O-O O-O', 'd4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4', 'd4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O',
  'c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6', 'c4 c5 Nf3 Nf6 Nc3 Nc6 g3 g6 Bg2 Bg7', 'c4 Nf6 Nc3 e6 e4 d5 e5 d4 exf6 dxc3',
  'Nf3 d5 g3 Nf6 Bg2 c6 O-O Bg4 d3', 'Nf3 Nf6 c4 g6 Nc3 Bg7 e4 d6 d4 O-O', 'Nf3 d5 d4 Nf6 c4 e6 Nc3 Be7 Bf4 O-O',
  'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 Bxc3 bxc3 d6'
];

let level = LEVELS[0], pickColor = 'w', userColor = 'w', game = new Chess(), sel = null, flip = false, busy = false, over = false;
let lastMove = null, playEng = null, mode = 'menu', review = null, rIdx = 0, token = 0;

/* ---------- Stockfish engine helpers ---------- */
async function loadEngine() {
  let code;
  for (const u of SF_URLS) { try { const r = await fetch(u); if (r.ok) { code = await r.text(); break; } } catch (e) {} }
  if (!code) throw new Error('Could not download Stockfish. Check your internet connection.');
  const w = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
  const E = { w, cb: null, send: m => w.postMessage(m) };
  w.onmessage = e => { if (E.cb && typeof e.data === 'string') E.cb(e.data); };
  await new Promise(res => { E.cb = l => { if (l === 'readyok') res(); }; E.send('uci'); E.send('isready'); });
  return E;
}
function search(E, fen, { depth, time, multipv = 1, skill = 20 }) {
  return new Promise(res => {
    const lines = {};
    E.cb = l => {
      if (l.startsWith('info') && l.includes(' pv ') && l.includes('score')) {
        const m = l.match(/multipv (\d+)/), s = l.match(/score (cp|mate) (-?\d+)/);
        lines[m ? +m[1] : 1] = { t: s[1], v: +s[2], pv: l.split(' pv ')[1].split(' ')[0] };
      } else if (l.startsWith('bestmove')) res({ best: l.split(' ')[1], lines });
    };
    E.send('setoption name MultiPV value ' + multipv);
    E.send('setoption name Skill Level value ' + skill);
    E.send('position fen ' + fen);
    E.send('go depth ' + depth + (time ? ' movetime ' + time : ''));
  });
}
// score from White's point of view, in centipawns
function whiteCp(line, turn) {
  const v = line.t === 'cp' ? line.v : Math.sign(line.v) * (10000 - Math.abs(line.v) * 10);
  return turn === 'w' ? v : -v;
}

/* ---------- Menu ---------- */
function buildMenu() {
  $('#levels').innerHTML = LEVELS.map((l, i) =>
    `<button class="lv${i === 0 ? ' on' : ''}" data-i="${i}"><b>${l.n}</b><small>${l.tag} · ${l.lo}–${l.hi}</small></button>`).join('');
  $('#levels').onclick = e => {
    const b = e.target.closest('.lv'); if (!b) return;
    level = LEVELS[+b.dataset.i];
    document.querySelectorAll('.lv').forEach(x => x.classList.toggle('on', x === b));
  };
  $('#colorSeg').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    pickColor = b.dataset.c;
    document.querySelectorAll('#colorSeg button').forEach(x => x.classList.toggle('on', x === b));
  };
}
function show(m) {
  mode = m; token++;
  $('#menu').hidden = m !== 'menu';
  $('#gamePanel').hidden = m !== 'play';
  $('#reviewPanel').hidden = m !== 'review';
  $('#evalBar').hidden = m !== 'review';
}

/* ---------- Play ---------- */
async function startGame() {
  userColor = pickColor === 'r' ? (Math.random() < .5 ? 'w' : 'b') : pickColor;
  game = new Chess(); sel = null; lastMove = null; over = false; flip = userColor === 'b';
  show('play');
  $('#oppTitle').textContent = `${level.n} (${level.lo}–${level.hi})`;
  $('#reviewBtn').hidden = true; $('#resignBtn').hidden = false;
  names(); draw(); list();
  if (!playEng) {
    busy = true; setStatus('Loading Stockfish engine…');
    try { playEng = await loadEngine(); } catch (e) { setStatus(e.message); return; }
    busy = false;
  }
  playEng.send('ucinewgame');
  if (game.turn() !== userColor) botMove(); else setStatus('Your move');
}
function names() {
  const me = 'You', bot = `${level.n} (${level.lo}–${level.hi})`;
  const mine = mode === 'review' ? 'White' : me, theirs = mode === 'review' ? 'Black' : bot;
  const bottomMine = !flip;
  if (mode === 'review') {
    $('#botName').textContent = flip ? 'Black' : 'White'; $('#topName').textContent = flip ? 'White' : 'Black'; return;
  }
  $('#botName').textContent = bottomMine ? '🙂 ' + me : '🤖 ' + bot;
  $('#topName').textContent = bottomMine ? '🤖 ' + bot : '🙂 ' + me;
}
function setStatus(t) { $('#status').textContent = t; }
function pickBotParams(elo) {
  return {
    depth: elo < 700 ? 1 : elo < 1000 ? 2 : elo < 1400 ? 4 : elo < 1800 ? 6 : elo < 2000 ? 8 : elo < 2400 ? 10 : elo < 2800 ? 12 : 16,
    time: Math.round(300 + elo / 3000 * 2200),
    skill: Math.max(0, Math.min(20, Math.round((elo - 1000) / 90)))
  };
}
async function botMove() {
  busy = true; setStatus(`${level.n} is thinking…`);
  const elo = Math.round(level.lo + Math.random() * (level.hi - level.lo));
  const moves = game.moves({ verbose: true });
  let mv = null;
  if (Math.random() < Math.max(0, (1800 - elo) / 1800) * 0.5) { await sleep(500); mv = moves[Math.random() * moves.length | 0]; }
  else {
    const r = await search(playEng, game.fen(), pickBotParams(elo));
    mv = moves.find(m => m.from + m.to + (m.promotion || '') === r.best) || moves[0];
  }
  if (mode !== 'play') return;
  game.move({ from: mv.from, to: mv.to, promotion: mv.promotion });
  lastMove = mv; busy = false; draw(); list(); afterMove();
}
function afterMove() {
  if (game.game_over()) {
    over = true;
    const t = game.in_checkmate() ? (game.turn() === userColor ? `Checkmate — ${level.n} wins` : 'Checkmate — you win! 🎉')
      : game.in_stalemate() ? 'Draw by stalemate' : 'Draw';
    return endGame(t);
  }
  setStatus(game.turn() === userColor ? (game.in_check() ? 'Check! Your move' : 'Your move') : `${level.n} is thinking…`);
}
function endGame(t) { over = true; setStatus(t); $('#reviewBtn').hidden = false; $('#resignBtn').hidden = true; draw(); }
function onSquare(sq) {
  if (mode !== 'play' || over || busy || game.turn() !== userColor) return;
  if (sel) {
    const m = game.moves({ square: sel, verbose: true }).find(x => x.to === sq);
    if (m) {
      game.move({ from: sel, to: sq, promotion: 'q' }); lastMove = m; sel = null; draw(); list(); afterMove();
      if (!over) botMove(); return;
    }
  }
  const p = game.get(sq);
  sel = p && p.color === userColor ? sq : null; draw();
}
function list() {
  const h = game.history(); let s = '';
  for (let i = 0; i < h.length; i += 2) s += `<span class="n">${i / 2 + 1}.</span><span class="m">${h[i]}</span><span class="m">${h[i + 1] || ''}</span>`;
  $('#moveList').innerHTML = s; $('#moveList').scrollTop = 1e6;
}

/* ---------- Board drawing ---------- */
function draw() {
  const rv = mode === 'review';
  const g = rv ? new Chess(review.fens[rIdx]) : game;
  const b = g.board(), idx = [0, 1, 2, 3, 4, 5, 6, 7], rs = flip ? idx.slice().reverse() : idx, cs = rs;
  const legal = sel && !rv ? new Set(game.moves({ square: sel, verbose: true }).map(m => m.to)) : new Set();
  const last = rv ? (rIdx > 0 ? review.moves[rIdx - 1] : null) : lastMove;
  const R = rv && rIdx > 0 ? review.res[rIdx - 1] : null;
  const bestU = R && R.cat !== 'best' && R.cat !== 'book' && R.cat !== 'great' && R.cat !== 'brilliant' ? R.best : null;
  let h = '';
  for (const r of rs) for (const c of cs) {
    const sq = 'abcdefgh'[c] + (8 - r), p = b[r][c];
    let cl = 'sq ' + ((r + c) % 2 ? 'd' : 'l');
    if (last && (last.from === sq || last.to === sq)) cl += ' last';
    if (sq === sel) cl += ' sel';
    if (legal.has(sq)) cl += p ? ' cap' : ' hint';
    if (bestU && (bestU.slice(0, 2) === sq || bestU.slice(2, 4) === sq)) cl += ' bestsq';
    if (p && p.type === 'k' && g.in_check() && p.color === g.turn()) cl += ' check';
    h += `<div class="${cl}" data-sq="${sq}">`;
    if (c === cs[0]) h += `<b class="co r">${8 - r}</b>`;
    if (r === rs[7]) h += `<b class="co f">${'abcdefgh'[c]}</b>`;
    if (p) h += `<span class="pc ${p.color}">${PIECE[p.type]}\uFE0E</span>`;
    if (R && last && last.to === sq) h += `<i class="bd ${R.cat}">${CATS[R.cat][0]}</i>`;
    h += '</div>';
  }
  $('#board').innerHTML = h;
}

/* ---------- Review ---------- */
const wp = cp => 1 / (1 + Math.exp(-0.00368208 * cp));
function isSacrifice(fen, mv) {
  const g = new Chess(fen), m = g.move({ from: mv.from, to: mv.to, promotion: mv.promotion });
  if (!m || ['p', 'k'].includes(m.piece)) return false;
  const att = g.moves({ verbose: true }).filter(x => x.to === m.to && x.captured);
  if (!att.length) return false;
  const low = Math.min(...att.map(x => VAL[x.piece]));
  return low < VAL[m.piece] - (m.captured ? VAL[m.captured] : 0);
}
async function startReview() {
  show('review'); $('#progress').hidden = false; $('#reviewBody').hidden = true; $('#progBar').style.width = '0';
  const my = token, hist = game.history({ verbose: true }), g = new Chess();
  const fens = [g.fen()]; hist.forEach(m => { g.move(m); fens.push(g.fen()); });
  review = { moves: hist, fens, ev: [], best: [], lines: [], res: [] }; rIdx = 0; flip = userColor === 'b';
  $('#evalBar').hidden = false; names(); draw();
  let eng;
  try { eng = await loadEngine(); } catch (e) { $('#progTxt').textContent = e.message; return; }
  for (let i = 0; i < fens.length; i++) {
    if (my !== token) { eng.w.terminate(); return; }
    const c = new Chess(fens[i]);
    if (c.game_over()) {
      review.ev[i] = c.in_checkmate() ? (c.turn() === 'w' ? -10000 : 10000) : 0; review.best[i] = null; review.lines[i] = [review.ev[i]];
    } else {
      const r = await search(eng, fens[i], { depth: 11, time: 900, multipv: 2 });
      review.ev[i] = whiteCp(r.lines[1], c.turn()); review.best[i] = r.best;
      review.lines[i] = [review.ev[i], r.lines[2] ? whiteCp(r.lines[2], c.turn()) : null];
    }
    $('#progBar').style.width = (i + 1) / fens.length * 100 + '%';
    $('#progTxt').textContent = `Analysing position ${i + 1} of ${fens.length}`;
  }
  eng.w.terminate();
  classify(); $('#progress').hidden = true; $('#reviewBody').hidden = false; rIdx = review.moves.length; showReview();
}
function classify() {
  const sans = [];
  review.moves.forEach((m, i) => {
    sans.push(m.san);
    const col = m.color, uci = m.from + m.to + (m.promotion || '');
    const pov = cp => col === 'w' ? wp(cp) : 1 - wp(cp);
    const pb = pov(review.ev[i]), pa = pov(review.ev[i + 1]), loss = Math.max(0, pb - pa);
    const joined = sans.join(' ');
    let cat;
    if (BOOK.some(l => (l + ' ').startsWith(joined + ' '))) cat = 'book';
    else if (uci === review.best[i]) {
      cat = 'best';
      const second = review.lines[i][1];
      if (second !== null && pb - pov(second) >= 0.15 && pb < 0.95) cat = 'great';
    } else cat = loss <= 0.02 ? 'excellent' : loss <= 0.05 ? 'good' : loss <= 0.10 ? 'inaccuracy' : loss <= 0.20 ? 'mistake' : 'blunder';
    if (['best', 'great', 'excellent'].includes(cat) && pb < 0.85 && pa > 0.45 && isSacrifice(review.fens[i], m)) cat = 'brilliant';
    review.res[i] = { cat, loss, best: review.best[i], pb, pa, uci };
  });
}
function evalText(cp) {
  if (Math.abs(cp) >= 9000) return (cp > 0 ? '+M' : '-M') + Math.max(1, Math.round((10000 - Math.abs(cp)) / 10));
  return (cp > 0 ? '+' : '') + (cp / 100).toFixed(1);
}
function showReview() {
  const ev = review.ev[rIdx], bar = $('#evalBar');
  $('#evalFill').style.height = wp(ev) * 100 + '%'; $('#evalTxt').textContent = evalText(ev);
  bar.classList.toggle('blackAhead', ev < 0);
  bar.style.transform = flip ? 'rotate(180deg)' : ''; $('#evalTxt').style.transform = flip ? 'rotate(180deg)' : '';
  draw(); summary();
  const n = review.moves.length;
  let card = '<div class="t">Start position</div>Use ▶ or the move list to step through the game.';
  if (rIdx > 0) {
    const m = review.moves[rIdx - 1], R = review.res[rIdx - 1];
    card = `<div class="t"><i class="bd ${R.cat}" style="position:static;display:inline-flex;vertical-align:middle">${CATS[R.cat][0]}</i> ${m.san} is ${/^[aeiou]/i.test(CATS[R.cat][1]) ? 'an' : 'a'} ${CATS[R.cat][1].toLowerCase()} move</div>`;
    card += `Evaluation: <b>${evalText(review.ev[rIdx])}</b>`;
    if (R.best && R.uci !== R.best && !['book', 'brilliant', 'great'].includes(R.cat)) {
      const bm = new Chess(review.fens[rIdx - 1]).move({ from: R.best.slice(0, 2), to: R.best.slice(2, 4), promotion: R.best[4] });
      card += `<br>Best was <b>${bm ? bm.san : R.best}</b> (${evalText(review.ev[rIdx - 1])} before your move). Win chance lost: ${(R.loss * 100).toFixed(1)}%`;
    } else if (R.cat !== 'book') card += '<br>This matches the engine’s top choice.';
    else card += '<br>A known opening move.';
  }
  $('#moveCard').innerHTML = card;
  let s = '';
  for (let i = 0; i < n; i += 2) {
    s += `<span class="n">${i / 2 + 1}.</span>`;
    for (const j of [i, i + 1]) s += j < n ? `<span class="m${j + 1 === rIdx ? ' cur' : ''}" data-i="${j + 1}"><i class="bd ${review.res[j].cat}" style="position:static;display:inline-flex;min-width:16px;height:16px;font-size:.55rem;margin-right:4px;border-width:1px">${CATS[review.res[j].cat][0]}</i>${review.moves[j].san}</span>` : '<span></span>';
  }
  $('#rMoves').innerHTML = s;
  const cur = $('#rMoves .cur'); if (cur) cur.scrollIntoView({ block: 'nearest' });
}
function summary() {
  const cnt = { w: {}, b: {} }, loss = { w: [], b: [] };
  review.res.forEach((r, i) => { const c = review.moves[i].color; cnt[c][r.cat] = (cnt[c][r.cat] || 0) + 1; loss[c].push(r.loss * 100); });
  const acc = c => loss[c].length ? Math.max(0, Math.min(100, loss[c].reduce((a, l) => a + 103.17 * Math.exp(-0.04354 * l) - 3.17, 0) / loss[c].length)).toFixed(1) : '–';
  let t = `<tr><td></td><td>White</td><td>Black</td></tr><tr><td><b>Accuracy</b></td><td><b>${acc('w')}</b></td><td><b>${acc('b')}</b></td></tr>`;
  for (const k of Object.keys(CATS)) t += `<tr><td><i class="bd ${k}" style="position:static;display:inline-flex;min-width:18px;height:18px;margin-right:6px;font-size:.6rem">${CATS[k][0]}</i>${CATS[k][1]}</td><td>${cnt.w[k] || 0}</td><td>${cnt.b[k] || 0}</td></tr>`;
  $('#summary').innerHTML = t;
}
const go = i => { if (mode !== 'review' || !review || !review.res.length || review.res.length < review.moves.length) return; rIdx = Math.max(0, Math.min(review.moves.length, i)); showReview(); };

/* ---------- Events ---------- */
$('#board').addEventListener('click', e => { const s = e.target.closest('.sq'); if (s) onSquare(s.dataset.sq); });
$('#startBtn').onclick = startGame;
$('#newBtn').onclick = () => show('menu');
$('#backBtn').onclick = () => show('menu');
$('#flipBtn').onclick = () => { flip = !flip; names(); draw(); };
$('#rFlip').onclick = () => { flip = !flip; names(); showReview(); };
$('#resignBtn').onclick = () => { if (!over && confirm('Resign this game?')) endGame('You resigned'); };
$('#reviewBtn').onclick = startReview;
$('#rFirst').onclick = () => go(0);
$('#rPrev').onclick = () => go(rIdx - 1);
$('#rNext').onclick = () => go(rIdx + 1);
$('#rLast').onclick = () => go(1e4);
$('#rMoves').onclick = e => { const m = e.target.closest('.m'); if (m) go(+m.dataset.i); };
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') go(rIdx - 1); else if (e.key === 'ArrowRight') go(rIdx + 1);
  else if (e.key === 'ArrowUp') go(0); else if (e.key === 'ArrowDown') go(1e4);
});
buildMenu(); show('menu'); draw();
