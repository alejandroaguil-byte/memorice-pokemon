'use strict';

const $ = (id) => document.getElementById(id);
const board = $('board');
const modal = document.querySelector('dialog');
const content = $('content');
const sizes = [6, 8, 12, 18];
const limits = { 6: 60, 8: 90, 12: 150, 18: 240 };
const modes = { classic: 'Clásico', race: 'Contrarreloj' };
const compact = matchMedia('(max-aspect-ratio:11/10), (max-width:680px) and (orientation:portrait)');
const reduced = matchMedia('(prefers-reduced-motion:reduce)');

function load() {
  try {
    return JSON.parse(localStorage.getItem('memorice')) || {};
  } catch {
    return {};
  }
}
const stored = load();
const prefs = {
  size: sizes.includes(stored.size) ? stored.size : 8,
  set: SETS.find((s) => s.id === stored.set)?.id || SETS[0].id,
  mode: stored.mode === 'race' ? 'race' : 'classic',
  music: stored.music !== false,
  effects: stored.effects !== false,
  records: stored.records && typeof stored.records === 'object' ? stored.records : {},
};
const collection = new Set(Array.isArray(stored.album) ? stored.album : []);
let persistent = true;
function save() {
  try {
    localStorage.setItem('memorice', JSON.stringify({ ...prefs, album: [...collection] }));
  } catch {
    persistent = false;
  }
}

const icon = (name) => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const pad = (n) => String(n).padStart(2, '0');
const format = (seconds) => pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60);
const currentSet = () => SETS.find((s) => s.id === prefs.set);
const recordKey = () => prefs.mode + '-' + prefs.size;
let game, columns, ticker, toast;
let dialogName = '';

function notify(text, duration = 1400) {
  clearTimeout(toast);
  $('notice').textContent = text;
  if (text) toast = setTimeout(() => ($('notice').textContent = ''), duration);
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function deal() {
  // Alternar tipos y reservar al menos media mano para cartas nuevas, si quedan.
  const pool = shuffle(currentSet().cards.slice());
  const chosen = [];
  const types = new Set();
  for (let i = 0; i < prefs.size; i++) {
    const wantNew = i < prefs.size / 2;
    const candidates = wantNew ? pool.filter((c) => !collection.has(c.id)) : [];
    const options = candidates.length ? candidates : pool;
    let next = options.find((c) => !types.has(c.type));
    if (!next) {
      types.clear();
      next = options[0];
    }
    types.add(next.type);
    chosen.push(next);
    pool.splice(pool.indexOf(next), 1);
  }
  return shuffle([...chosen, ...chosen]);
}

// El nombre y el símbolo están disponibles aunque la imagen tarde o falle.
function face(card, lazy = false) {
  const [, color, path] = TYPES[card.type];
  const size = Math.min(16, 155 / card.name.length);
  return `<span class="fallback" style="--type:${color}">
    #${card.number}<svg viewBox="0 0 24 24" fill="white" fill-rule="evenodd"><path d="${path}"/></svg>
    <b style="font-size:${size}cqw">${card.name}</b></span>
    <img class="art" alt="" draggable="false" ${lazy ? 'loading="lazy"' : ''} src="${card.image}">`;
}
document.addEventListener(
  'error',
  (e) => {
    if (e.target.matches?.('.art')) e.target.remove();
  },
  true,
);

function layout() {
  const w = document.documentElement.clientWidth,
    h = window.innerHeight;
  const mobile = compact.matches;
  const small = !mobile && h <= 610;
  const u = Math.min(w * (small ? 0.0108 : 0.01), h * (small ? 0.015 : 0.0155), 16);
  let availableW, availableH;
  if (mobile) {
    const main = document.querySelector('main');
    const occupied = ['header', 'h1', '.stats', '.actions'].reduce(
      (sum, s) => sum + document.querySelector(s).getBoundingClientRect().height,
      0,
    );
    availableW = main.clientWidth - 4;
    const body = getComputedStyle(document.body);
    availableH =
      h -
      occupied -
      (h <= 600 && w <= h ? 34 : 56) -
      parseFloat(body.paddingTop) -
      parseFloat(body.paddingBottom);
  } else {
    const sidebar = small ? Math.max(145, u * 23.4) : u * 23.4;
    const maxWidth = small ? w : u * (prefs.size >= 12 ? 56 : 46);
    availableW = Math.min(w - sidebar - u * 5.1 - (small ? 16 : 32), maxWidth);
    availableH = Math.min(h - (small ? 68 : 112), 54 * u);
  }
  const n = prefs.size * 2;
  columns = (mobile ? { 12: 3, 16: 4, 24: 4, 36: 6 } : { 12: 4, 16: 4, 24: 6, 36: 6 })[n];
  if (mobile && w > h * 0.8 && (n === 12 || n === 24)) columns = n === 12 ? 4 : 6;
  if (small && w / h > 1.6 && n === 36) columns = 9;
  const rows = n / columns;
  const gap = Math.max(
    w < 600 && n >= 24 ? 4 : 5,
    Math.min(mobile ? 10 : 17, Math.round(Math.min(availableW / columns, availableH / rows) * 0.095)),
  );
  const ratio = mobile && h <= 600 && n >= 24 ? 1.15 : mobile ? 1.22 : 1.23;
  const maxW = (availableW - gap * (columns - 1)) / columns;
  const maxH = (availableH - gap * (rows - 1)) / rows;
  const width = Math.floor(Math.min(maxW, Math.max(small ? 39 : 44, maxH / ratio)));
  board.style.setProperty('--cols', columns);
  board.style.setProperty('--gap', gap + 'px');
  board.style.setProperty('--cw', width + 'px');
  board.style.setProperty('--ch', Math.round(width * ratio) + 'px');
}

function begin(playSound = true) {
  clearInterval(ticker);
  notify('');
  if (modal.open) modal.close();
  modal.querySelectorAll('.confetti').forEach((el) => el.remove());
  dialogName = '';
  game = {
    deck: deal(),
    open: [],
    found: new Set(),
    tries: 0,
    streak: 0,
    best: 0,
    hints: 2,
    additions: 0,
    elapsed: 0,
    last: null,
    started: false,
    over: false,
    pending: null,
  };
  board.classList.remove('covered');
  board.innerHTML = game.deck
    .map(
      (card, i) =>
        `<button class="card" data-index="${i}" aria-label="Carta ${i + 1}, boca abajo">
      <span class="rotor" aria-hidden="true">
        <span class="down"></span>
        <span class="face" style="--type:${TYPES[card.type][1]}">${face(card)}</span>
      </span>
    </button>`,
    )
    .join('');
  $('progress').innerHTML = '<i></i>'.repeat(prefs.size);
  $('total').textContent = '/' + prefs.size;
  $('timeLabel').textContent = prefs.mode === 'race' ? 'Quedan' : 'Tiempo';
  layout();
  renderStats();
  if (playSound) {
    GameAudio.pause();
    GameAudio.play('deal');
    board.firstElementChild.focus({ preventScroll: true });
    $('speak').textContent = 'Nueva partida. ' + prefs.size + ' parejas. ' + modes[prefs.mode];
  }
}

function renderStats() {
  $('tries').textContent = game.tries;
  $('pairs').textContent = game.found.size;
  $('streak').textContent = '×' + game.streak;
  $('left').textContent = '×' + game.hints;
  $('hint').disabled = !game.hints || !!game.pending || game.over;
  $('pauseGame').disabled = game.over;
  Array.from($('progress').children).forEach((el, i) =>
    el.classList.toggle('filled', i < game.found.size),
  );
  clock();
}

function clock() {
  const race = prefs.mode === 'race';
  const seconds = Math.floor(game.elapsed / 1000);
  const value = race ? Math.max(0, limits[prefs.size] - seconds) : seconds;
  const text = format(value);
  if ($('time').textContent !== text) $('time').textContent = text;
  $('time').classList.toggle('urgent', race && value <= 10);
}

// El reloj y las animaciones pendientes avanzan solo durante el juego activo.
function tick() {
  if (game.last === null || game.over) return;
  const now = performance.now();
  const dt = now - game.last;
  game.last = now;
  if (game.found.size < prefs.size) game.elapsed += dt;
  clock();
  if (prefs.mode === 'race' && game.elapsed >= limits[prefs.size] * 1000) return finish(false);
  if (game.pending) {
    game.pending.remaining -= dt;
    if (game.pending.remaining <= 0) {
      const action = game.pending.action;
      game.pending = null;
      action();
      renderStats();
    }
  }
}
function run() {
  if (game.last !== null || game.over || modal.open) return;
  game.last = performance.now();
  game.started = true;
  ticker = setInterval(tick, 50);
  GameAudio.start();
}
function freeze() {
  clearInterval(ticker);
  game.last = null;
  GameAudio.pause();
}
function waitFor(ms, action) {
  game.pending = { remaining: ms, action };
}

function show(i, up) {
  const el = board.children[i],
    card = game.deck[i];
  el.classList.toggle('up', up);
  el.setAttribute('aria-disabled', String(up));
  el.setAttribute('aria-label', `Carta ${i + 1}, ${up ? card.name : 'boca abajo'}`);
}

function turn(i) {
  if (game.over || game.pending || modal.open || game.open.includes(i)) return;
  const card = game.deck[i];
  if (game.found.has(card.id)) {
    inspect(card);
    return;
  }
  tick();
  if (game.over || game.pending) return;
  run();
  show(i, true);
  GameAudio.play('flip');
  game.open.push(i);
  $('speak').textContent = card.name;
  if (game.open.length === 1) {
    notify(card.name, 2500);
    return;
  }
  notify('');
  const [a, b] = game.open;
  game.open = [];
  game.tries++;
  if (game.deck[a].id === card.id) {
    game.streak++;
    game.best = Math.max(game.best, game.streak);
    game.found.add(card.id);
    if (!collection.has(card.id)) {
      collection.add(card.id);
      game.additions++;
      save();
    }
    waitFor(320, () => {
      for (const index of [a, b]) {
        const el = board.children[index];
        el.classList.add('found');
        el.removeAttribute('aria-disabled');
        el.classList.toggle('special', card.special);
        el.setAttribute('aria-label', card.name + ', pareja encontrada. Ampliar');
      }
      GameAudio.play(card.special ? 'special' : 'match', game.streak);
      $('speak').textContent =
        'Pareja de ' + card.name + '. ' + game.found.size + ' de ' + prefs.size + '.';
      if (game.found.size === prefs.size) waitFor(500, () => finish(true));
      else if (game.streak > 1) notify('¡Racha ×' + game.streak + '!', 950);
      else if (card.special) notify('¡Pareja especial!', 1000);
    });
  } else {
    game.streak = 0;
    waitFor(1050, () => {
      show(a, false);
      show(b, false);
      GameAudio.play('miss');
      $('speak').textContent = 'Cartas distintas.';
    });
  }
  renderStats();
}

function hint() {
  if (!game.hints || game.pending || game.over || modal.open) return;
  tick();
  if (game.over) return;
  run();
  notify('');
  GameAudio.play('hint');
  game.hints--;
  const hidden = game.deck.map((_, i) => i).filter((i) => !board.children[i].classList.contains('up'));
  hidden.forEach((i) => show(i, true));
  $('speak').textContent = 'Pista. Mira todas las cartas durante dos segundos.';
  waitFor(2200, () => hidden.forEach((i) => show(i, false)));
  renderStats();
}

function openDialog(name, title, html) {
  if (!modal.open) {
    tick();
    if (modal.open) return;
    freeze();
    notify('');
  }
  modal.querySelectorAll('.confetti').forEach((el) => el.remove());
  dialogName = name;
  $('heading').textContent = title;
  $('closeModal').hidden = name === 'result';
  content.innerHTML = html;
  content.scrollTop = 0;
  if (!modal.open) modal.showModal();
  board.classList.add('covered');
  (content.querySelector('.gold') || $('closeModal')).focus({ preventScroll: true });
}
function closeDialog() {
  if (dialogName === 'result') return;
  if (dialogName === 'card') return album();
  if (game.over) return result();
  board.classList.remove('covered');
  modal.close();
  dialogName = '';
  if (game.started) run();
  if (game.open.length && !game.pending) notify(game.deck[game.open[0]].name, 2500);
}
function pause() {
  if (game.over || modal.open) return;
  openDialog(
    'pause',
    'En pausa',
    `
    <p class="center">${currentSet().title} · ${prefs.size} parejas</p>
    <p class="center">${modes[prefs.mode]} · ${$('time').textContent}</p>
    <button id="resume" class="key gold">${icon('play')}Continuar</button>`,
  );
  if ($('resume')) $('resume').onclick = closeDialog;
}

function editionSelect(id) {
  return `<label for="${id}">Edición</label><select id="${id}">${SETS.map(
    (s) => `<option value="${s.id}" ${s.id === prefs.set ? 'selected' : ''}>${s.title}</option>`,
  ).join('')}</select>`;
}

function chooseGame() {
  let size = prefs.size,
    mode = prefs.mode;
  openDialog(
    'choose',
    'Nueva partida',
    `
    <h3>Modo de juego</h3>
    <div class="choices" id="modes" role="group" aria-label="Modo de juego">
      ${Object.entries(modes)
        .map(([id, title]) => `<button class="choice" value="${id}">${title}</button>`)
        .join('')}
    </div>
    <h3>Parejas</h3>
    <div class="choices" id="sizes" role="group" aria-label="Cantidad de parejas">
      ${sizes.map((n) => `<button class="choice" value="${n}">${n}</button>`).join('')}
    </div>
    ${editionSelect('edition')}
    <small id="rule" aria-live="polite"></small>
    <button id="start" class="key gold">${icon('play')}Jugar</button>`,
  );
  if (dialogName !== 'choose') return;
  function update() {
    for (const b of $('modes').children) b.setAttribute('aria-pressed', b.value === mode);
    for (const b of $('sizes').children) b.setAttribute('aria-pressed', +b.value === size);
    $('rule').textContent =
      (mode === 'race'
        ? 'Tienes ' + format(limits[size]) + ' para encontrar las parejas.'
        : 'Juega sin límite de tiempo.') +
      (game.started && !game.over ? ' Al jugar se reemplazará la partida actual.' : '');
  }
  update();
  $('sizes').onclick = (e) => {
    if (e.target.value) {
      size = +e.target.value;
      update();
    }
  };
  $('modes').onclick = (e) => {
    if (e.target.value) {
      mode = e.target.value;
      update();
    }
  };
  $('start').onclick = () => {
    prefs.size = size;
    prefs.mode = mode;
    prefs.set = $('edition').value;
    save();
    begin();
  };
}

function finish(won) {
  game.over = true;
  game.pending = null;
  freeze();
  renderStats();
  game.won = won;
  const seconds = Math.floor(game.elapsed / 1000);
  if (won) {
    const best = prefs.records[recordKey()];
    if (!best || game.tries < best.tries || (game.tries === best.tries && seconds < best.seconds)) {
      game.record = true;
      prefs.records[recordKey()] = { tries: game.tries, seconds };
      save();
    }
  }
  result();
  GameAudio.play(won ? 'win' : 'timeout');
  if (won && !reduced.matches) {
    for (let i = 0; i < 36; i++) {
      const piece = document.createElement('i');
      piece.className = 'confetti';
      piece.style.cssText = `left:${Math.random() * 100}%;background:${['#ffda4a', '#7bfbc4', '#ff7288', '#ab9dff'][i % 4]};animation-delay:${Math.random() * 0.6}s`;
      modal.append(piece);
      piece.onanimationend = () => piece.remove();
    }
  }
}

function result() {
  const score = (game.tries + (2 - game.hints) * 2) / prefs.size;
  const stars = score <= 1.6 ? 3 : score <= 2.4 ? 2 : 1;
  openDialog(
    'result',
    game.won ? '¡Lo lograste!' : '¡Se acabó el tiempo!',
    `
    ${game.won ? `<div class="stars center" aria-label="${stars} de 3 estrellas">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>` : ''}
    ${game.record ? '<p class="center">' + icon('trophy') + ' ¡Nuevo récord!</p>' : ''}
    <div class="line">Parejas <b>${game.found.size} / ${prefs.size}</b></div>
    <div class="line">Intentos <b>${game.tries}</b></div>
    <div class="line">Tiempo <b>${format(Math.floor(game.elapsed / 1000))}</b></div>
    <div class="line">Mejor racha <b>×${game.best}</b></div>
    <div class="line">Cartas nuevas <b>+${game.additions}</b></div>
    <button id="again" class="key gold">${icon('play')}Jugar de nuevo</button>
    <button id="change" class="key">Cambiar partida</button>`,
  );
  $('again').onclick = () => begin();
  $('change').onclick = chooseGame;
}

function records() {
  openDialog(
    'records',
    'Récords',
    `
    ${Object.entries(modes)
      .map(
        ([mode, title]) => `<h3>${title}</h3>
      ${sizes
        .map((n) => {
          const r = prefs.records[mode + '-' + n];
          const best =
            Number.isSafeInteger(r?.tries) && Number.isSafeInteger(r?.seconds)
              ? r.tries + ' intentos · ' + format(r.seconds)
              : '—';
          return `<div class="line">${n} parejas<b>${best}</b></div>`;
        })
        .join('')}`,
      )
      .join('<br>')}
    <small>Gana quien use menos intentos. Si hay empate, gana el menor tiempo. Los récords se guardan en este navegador.</small>
    ${storageWarning()}`,
  );
}
function storageWarning() {
  return persistent
    ? ''
    : '<small>El navegador bloqueó el guardado. Tu progreso durará solo esta sesión.</small>';
}
let albumId, albumScroll;
function inspect(card, fromAlbum = false) {
  openDialog(
    fromAlbum ? 'card' : 'zoom',
    card.name,
    `<div class="inspect">${face(card)}</div>
    <button class="key" id="back">${fromAlbum ? 'Volver al álbum' : 'Volver al juego'}</button>`,
  );
  if ($('back')) $('back').onclick = closeDialog;
}

function album() {
  if (dialogName !== 'card') {
    albumId = prefs.set;
    albumScroll = 0;
  }
  openDialog(
    'album',
    'Mi álbum',
    editionSelect('albumSet') + '<div id="gallery"></div>' + storageWarning(),
  );
  if (dialogName !== 'album') return;
  $('albumSet').value = albumId;
  function display() {
    const set = SETS.find((s) => s.id === albumId);
    const cards = set.cards.filter((c) => collection.has(c.id));
    $('gallery').innerHTML =
      `<div class="line">Cartas encontradas <b>${cards.length} / ${set.cards.length}</b></div>` +
      (cards.length
        ? '<div class="albumGrid">' +
          cards
            .map(
              (c, i) =>
                `<button class="tile" data-id="${i}" aria-label="Ampliar ${c.name}">${face(c, true)}</button>`,
            )
            .join('') +
          '</div>'
        : '<p class="explain">Encuentra una pareja en esta edición para guardar aquí tu primera carta.</p>');
    $('gallery').onclick = (e) => {
      const tile = e.target.closest('.tile');
      if (!tile) return;
      albumScroll = content.scrollTop;
      inspect(cards[tile.dataset.id], true);
    };
  }
  $('albumSet').onchange = () => {
    albumId = $('albumSet').value;
    display();
  };
  display();
  content.scrollTop = albumScroll;
}

function help() {
  openDialog(
    'help',
    'Cómo jugar',
    `
    <div class="explain">
    <p>Voltea dos cartas. Si son iguales, se quedan visibles y se guardan en <strong>Mi álbum</strong>. Toca una pareja encontrada para ampliarla. Encuentra todas para ganar.</p>
    <p>Cada dos cartas cuentan como un intento. Acierta varias veces seguidas para aumentar la <strong>racha</strong>. Las parejas especiales tienen un borde dorado.</p>
    <p>Tienes <strong>dos pistas</strong>. Cada una muestra todas las cartas durante dos segundos y suma dos intentos solo para calcular las estrellas.</p>
    <p>En <strong>Nueva partida</strong> puedes elegir edición, tamaño y modo. El reloj comienza al voltear la primera carta o usar una pista.</p>
    <p>Con teclado usa las flechas para moverte, Enter o espacio para voltear y Esc para pausar o volver.</p>
    </div>
    <small>Cartas de TCGdex. Si no se carga la ilustración, verás el nombre, el número y el símbolo de la carta.</small>`,
  );
}

function audioSettings() {
  GameAudio.configure(prefs.music, prefs.effects);
  $('song').setAttribute('aria-pressed', prefs.music);
  $('sfx').setAttribute('aria-pressed', prefs.effects);
  $('song').title = prefs.music ? 'Silenciar música' : 'Activar música';
  $('sfx').title = prefs.effects ? 'Silenciar efectos' : 'Activar efectos';
}
$('song').onclick = () => {
  prefs.music = !prefs.music;
  audioSettings();
  save();
  if (prefs.music) GameAudio.start();
};
$('sfx').onclick = () => {
  prefs.effects = !prefs.effects;
  audioSettings();
  save();
  GameAudio.play('ui');
};
$('new').onclick = chooseGame;
$('pauseGame').onclick = pause;
$('hint').onclick = hint;
$('info').onclick = help;
$('records').onclick = records;
$('album').onclick = album;
$('closeModal').onclick = closeDialog;
modal.oncancel = (e) => {
  e.preventDefault();
  closeDialog();
};
modal.onclick = (e) => {
  if (e.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    closeDialog();
};
board.onclick = (e) => {
  const card = e.target.closest('.card');
  if (card) turn(+card.dataset.index);
};
document.addEventListener('keydown', (e) => {
  if (modal.open || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    pause();
    return;
  }
  const delta = { ArrowUp: -columns, ArrowDown: columns, ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!delta || !e.target.matches('.card')) return;
  e.preventDefault();
  const len = game.deck.length;
  board.children[(+e.target.dataset.index + delta + len) % len].focus();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (game.started) pause();
    GameAudio.pause();
  }
});
window.addEventListener('resize', layout);
document.fonts.ready.then(layout);
for (let i = 0; i < 23; i++) {
  const light = document.createElement('i');
  light.style.cssText = `top:${76 + Math.random() * 26}%;left:${Math.random() * 100}%;animation-delay:-${Math.random() * 7}s`;
  $('lights').append(light);
}
audioSettings();
begin(false);
