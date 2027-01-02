// game.js: the game screen. It follows the wireframe: a left rail, the board with a
// player card above and below, and a right panel (on a phone: a bottom bar and a menu).
//
// This file decides what a TAP means (select a piece, move it, place a goat, or shake
// because the tap was not valid). It does that by asking the session, which asks the
// engine. There are no game rules in here.
//
// It also wires Undo, Hint and Resign, and saves the finished game to the history.
// All text comes from the language files. When the language changes in the middle of a
// game, the screen is built again from the same session, so the game is not lost.

import { h } from '../dom.js';
import { icon } from '../icons.js';
import { createBoardView } from '../board-view.js';
import { createRail, createLangButton } from '../chrome.js';
import { createThemeButton } from '../theme.js';
import { navigate } from '../router.js';
import { CHARACTERS, describeEnd, describeMove, otherSide, pieceImage, sideWord } from '../describe.js';
import { createSession } from '../../game/session.js';
import { buildRecord } from '../../game/scoring.js';
import { createSpeaker, eventAtEnd, eventsAfterMove } from '../../game/commentary.js';
import { playSound, soundForMove } from '../sound.js';
import { createBubble, BUBBLE_VISIBLE_MS } from '../speech.js';
import { storage } from '../../storage/storage.js';
import { t, speechKeys } from '../../i18n/i18n.js';
import { TIGER, GOAT, CAPTURES_TO_WIN } from '../../engine/rules.js';

// A list of the moves played. The same list is shown in the right panel (desktop) and in the
// menu drawer (phone), so it is built as a small reusable piece.
function createMoveList() {
  const list = h('ol', { class: 'move-list', 'aria-label': t('game.moves') });
  const tag = h('span', { class: 'tag' });
  const element = h('section', { class: 'card move-list-card' }, h('div', { class: 'card-title-row' }, h('h2', {}, t('game.moves')), tag), list);

  function update(log, assisted) {
    tag.textContent = assisted ? t('game.assistedTag') : '';
    if (log.length === 0) {
      list.replaceChildren(h('li', { class: 'move-list-empty' }, t('game.noMovesYet')));
      return;
    }
    list.replaceChildren(...log.map((entry, i) => h('li', {}, `${i + 1}. ${describeMove(entry)}`)));
    list.scrollTop = list.scrollHeight; // keep the newest move in view
  }

  return { element, update };
}

// A player card: avatar, name, side, and on the right the status and the counters.
function createCard({ onMenu } = {}) {
  const avatar = h('img', { class: 'avatar', alt: '', width: 44, height: 44 });
  const name = h('span', { class: 'card-name' });
  const side = h('span', { class: 'card-side' });
  const status = h('span', { class: 'card-status' });
  const counts = h('span', { class: 'card-counts' });
  const element = h('section', { class: 'player-card' }, avatar, h('div', { class: 'card-names' }, name, side), h('div', { class: 'card-info' }, status, counts));

  if (onMenu) {
    element.append(h('button', { type: 'button', class: 'btn btn-icon card-menu', 'aria-label': t('nav.menu'), onclick: onMenu }, icon('menu')));
  }

  return { element, avatar, name, side, status, counts };
}

export function renderGame({ mode, side }, container) {
  if (!(mode === 'local' || Object.hasOwn(CHARACTERS, mode)) || !['tiger', 'goat'].includes(side)) {
    navigate('/');
    return null;
  }

  const isLocal = mode === 'local';
  const opponentSide = otherSide(side);
  const username = (storage.loadProfile() || { username: '' }).username;

  let session = null;
  let selected = null; // the point number of the piece the player has tapped, or null
  let hint = null; // { from, to, at } the hint being shown, `at` = how many moves had been played
  let recorded = false; // has this finished game been saved to the history yet?
  let resignArmed = false; // the first tap on Resign was made; a second one confirms
  let resignTimer = null;
  let pendingAction = null; // what to do if the player accepts the "no points" notice
  let ui = null; // the elements of the screen, filled in by build()
  let speaker = null; // picks the character's lines (see commentary.js)
  let speechKey = null; // the key of the line being shown, or null
  let speechTimer = null; // hides the phone bubble after a few seconds
  let seenMoves = 0; // how many moves of the log have already been animated, heard and commented on
  let wasThinking = false; // was the computer thinking at the last update?
  let endHandled = false; // have the ending sound and line been played?

  // ---- Build the screen ----

  function build() {
    container.replaceChildren();

    const boardView = createBoardView({ onTap: handleTap });
    const opponentCard = createCard({ onMenu: () => ui.drawer.showModal() });
    const playerCard = createCard();
    const turnText = h('span', { class: 'turn-bar-text', 'aria-live': 'polite' });
    const turnActions = h('div', { class: 'turn-bar-actions' });
    const turnBar = h('div', { class: 'turn-bar' }, turnText, turnActions);
    const sideMoveList = createMoveList();
    const drawerMoveList = createMoveList();

    // Undo, Hint and Resign appear in more than one place (panel, bottom bar, drawer).
    // They are collected here so update() can refresh all of them together.
    const undoButtons = [];
    const hintButtons = [];
    const resignButtons = [];
    const actionButton = (kind, iconName, className, onclick, list) => {
      const button = h('button', { type: 'button', class: className, onclick }, icon(iconName), h('span', {}, t(`game.${kind}`)));
      list.push(button);
      return button;
    };
    const undo = (cls) => actionButton('undo', 'undo', cls, () => assisted(doUndo), undoButtons);
    const hintBtn = (cls) => actionButton('hint', 'hint', cls, () => assisted(doHint), hintButtons);
    const resign = (cls) => actionButton('resign', 'flag', cls, onResign, resignButtons);

    const panelBubble = isLocal ? null : createBubble('speech-panel');
    const boardBubble = isLocal ? null : createBubble('speech-board');
    const sidePanel = h('aside', { class: 'side-panel' }, panelBubble, sideMoveList.element, h('div', { class: 'panel-actions' }, undo('btn btn-block'), hintBtn('btn btn-block'), resign('btn btn-block')));
    const bottomBar = h('div', { class: 'bottom-bar' }, undo('btn'), hintBtn('btn'), h('button', { type: 'button', class: 'btn', onclick: () => ui.drawer.showModal() }, icon('menu'), t('nav.menu')));

    // The menu drawer (phone): the rail and the right panel folded into one place.
    const drawer = h(
      'dialog',
      {
        class: 'drawer',
        'aria-label': t('nav.menu'),
        // a tap on the dark area outside the drawer closes it
        onclick: (event) => {
          if (event.target === drawer) drawer.close();
        },
      },
      h('div', { class: 'drawer-head' }, h('h2', {}, t('nav.menu')), h('button', { type: 'button', class: 'btn btn-icon', 'aria-label': t('nav.close'), onclick: () => drawer.close() }, icon('close'))),
      h(
        'nav',
        { class: 'drawer-nav', 'aria-label': t('nav.main') },
        h('a', { class: 'btn', href: '#/' }, icon('home'), t('nav.home')),
        h('a', { class: 'btn', href: '#/history' }, icon('history'), t('nav.history')),
        h('a', { class: 'btn', href: '#/settings' }, icon('settings'), t('nav.settings')),
        h('div', { class: 'drawer-toggles' }, createLangButton('btn btn-icon'), createThemeButton('btn btn-icon'))
      ),
      drawerMoveList.element,
      resign('btn btn-block')
    );

    // The notice shown before the first Hint or Undo: using them means no points.
    const assistDialog = h(
      'dialog',
      { class: 'modal', 'aria-labelledby': 'assist-title' },
      h('h2', { id: 'assist-title' }, t('game.assistTitle')),
      h('p', {}, t('game.assistText')),
      h(
        'div',
        { class: 'button-row' },
        h(
          'button',
          {
            type: 'button',
            class: 'btn btn-primary',
            onclick: () => {
              assistDialog.close();
              storage.saveSettings({ assistNoticeSeen: true });
              const action = pendingAction;
              pendingAction = null;
              if (action) action();
            },
          },
          t('game.assistContinue')
        ),
        h(
          'button',
          {
            type: 'button',
            class: 'btn',
            onclick: () => {
              pendingAction = null;
              assistDialog.close();
            },
          },
          t('game.assistCancel')
        )
      )
    );

    container.append(
      h(
        'div',
        { class: 'app' },
        createRail('play'),
        h('main', { class: 'stage' }, h('div', { class: 'board-column' }, opponentCard.element, h('div', { class: 'board-wrap' }, boardView.element, boardBubble), playerCard.element, turnBar)),
        sidePanel,
        bottomBar,
        drawer,
        assistDialog
      )
    );

    ui = { panelBubble, boardBubble, boardView, opponentCard, playerCard, turnText, turnActions, turnBar, sideMoveList, drawerMoveList, undoButtons, hintButtons, resignButtons, drawer, assistDialog };
  }

  // ---- Who is on which card ----

  // Top card: the opponent. Bottom card: the person using the screen.
  function people() {
    const character = isLocal ? null : CHARACTERS[mode];
    return {
      top: {
        side: opponentSide,
        name: isLocal ? t('player.two') : `${t(character.nameKey)} (${t('setup.level', { n: character.level })})`,
        image: isLocal ? pieceImage(opponentSide) : character.image,
      },
      // In pass and play the saved username is Player 1. Against the computer: "You (name)".
      bottom: {
        side,
        name: isLocal ? username || t('player.one') : `${t('player.you')} (${username})`,
        image: pieceImage(side),
      },
    };
  }

  function fillCard(card, who, state, active, status) {
    card.avatar.setAttribute('src', who.image);
    card.name.textContent = who.name;
    card.side.textContent = sideWord(who.side);
    card.status.textContent = status;
    card.element.classList.toggle('is-active', active);

    // Goat side: goats still to place and goats lost. Tiger side: goats captured.
    card.counts.replaceChildren(
      ...(who.side === 'goat'
        ? [h('span', {}, t('game.toPlace', { n: state.goatsToPlace })), ' ', h('span', {}, t('game.lostOf', { n: state.goatsCaptured, total: CAPTURES_TO_WIN }))]
        : [h('span', {}, t('game.capturedOf', { n: state.goatsCaptured, total: CAPTURES_TO_WIN }))])
    );
    card.counts.style.display = 'flex';
    card.counts.style.gap = '10px';
  }

  // ---- Redraw everything from the session ----

  function update() {
    const state = session.state;
    const result = session.result;
    const humanTurn = session.isHumanTurn();

    // Moves played since the last update. One new move gets a slide animation; after an
    // Undo the log is shorter, so there is nothing new.
    const log = session.log;
    if (log.length < seenMoves) seenMoves = log.length;
    const fresh = log.slice(seenMoves);
    const animate = fresh.length === 1 ? fresh[0].move : null;
    if (!humanTurn) selected = null;
    if (hint && (hint.at !== session.log.length || !humanTurn)) hint = null; // a hint only fits the position it was made for

    // The finished game is saved once, the moment it ends.
    if (result && !recorded) {
      recorded = true;
      storage.addHistory(buildRecord(session));
    }

    const destinations = humanTurn && selected !== null ? session.movesFrom(selected).map((m) => ({ to: m.to, capture: m.type === 'capture' })) : [];

    ui.boardView.render({
      board: state.board,
      selected,
      destinations,
      lastMove: session.lastMove,
      placementHints: humanTurn && state.phase === 'placement' && state.turn === 'goat',
      hint,
      animate,
      interactive: humanTurn,
    });

    // Cards: the side to move gets the accent edge and a short status.
    const { top, bottom } = people();
    const turnSide = result ? null : state.turn;
    const statusFor = (who) => {
      if (turnSide !== who.side) return '';
      if (!isLocal && who.side === session.aiSide) return t('game.thinking');
      return isLocal ? t('game.toMove') : t('game.yourMove');
    };
    fillCard(ui.opponentCard, top, state, turnSide === top.side, statusFor(top));
    fillCard(ui.playerCard, bottom, state, turnSide === bottom.side, statusFor(bottom));

    // The bar under the board
    ui.turnBar.classList.toggle('is-loud', isLocal && !result);
    ui.turnActions.replaceChildren();
    if (result) {
      ui.turnText.textContent = describeEnd(result.winner, result.reason, isLocal ? null : side);
      ui.turnActions.append(h('a', { class: 'btn btn-small btn-primary', href: '#/result' }, t('game.seeResult')), h('a', { class: 'btn btn-small', href: '#/' }, t('nav.home')));
    } else if (isLocal) {
      const onTop = state.turn === top.side;
      ui.turnText.textContent = t('game.playerToMove', { player: onTop ? top.name : bottom.name, side: sideWord(state.turn) });
    } else if (session.thinking) {
      ui.turnText.textContent = t('game.isThinking', { name: top.name });
    } else if (hint) {
      ui.turnText.textContent = t('game.hintShown');
    } else if (state.turn === 'goat' && state.phase === 'placement') {
      ui.turnText.textContent = t('game.placeHint');
    } else if (selected !== null) {
      ui.turnText.textContent = t('game.movePrompt');
    } else {
      ui.turnText.textContent = t(state.turn === 'tiger' ? 'game.pickTiger' : 'game.pickGoat');
    }

    // Undo, Hint and Resign: enabled only when they can do something
    for (const b of ui.undoButtons) b.disabled = !session.canUndo();
    for (const b of ui.hintButtons) b.disabled = !humanTurn;
    for (const b of ui.resignButtons) {
      b.disabled = Boolean(result) || session.thinking;
      b.lastChild.textContent = resignArmed ? t('game.resignConfirm') : t('game.resign');
      b.classList.toggle('is-armed', resignArmed);
    }

    ui.sideMoveList.update(session.log, session.assisted);
    ui.drawerMoveList.update(session.log, session.assisted);

    react(fresh, result);
    seenMoves = log.length;
  }

  // ---- Sound and character speech ----

  // Called by update() with the moves that are new. Plays their sounds and lets the
  // character react. It never changes the game.
  function react(fresh, result) {
    const base = seenMoves;
    let spoke = false;
    fresh.forEach((entry, k) => {
      playSound(soundForMove(entry.move));
      if (isLocal) return;
      const before = session.positionBefore(base + k);
      const after = session.positionBefore(base + k + 1);
      for (const event of eventsAfterMove(entry, before, after, side)) spoke = say(event) || spoke;
    });

    // "Thinking" is said when the computer starts to think, unless it just said something else.
    if (!isLocal && session.thinking && !wasThinking && !spoke) say('thinking');
    wasThinking = session.thinking;

    if (result && !endHandled) {
      endHandled = true;
      if (!isLocal) say(eventAtEnd(result, side));
      if (isLocal || result.winner === side) playSound('win');
      else if (result.winner !== 'draw') playSound('lose');
    }
  }

  // The character says a line for an event (or stays silent). Returns true if something was said.
  function say(event) {
    if (!event) return false;
    const key = speaker.pick(mode, event);
    if (!key) return false;
    speechKey = key;
    drawSpeech(true);
    return true;
  }

  // Show the current line in both bubbles. `fresh` is true when a NEW line was just said.
  function drawSpeech(fresh) {
    if (isLocal || !ui.panelBubble) return;
    for (const bubble of [ui.panelBubble, ui.boardBubble]) {
      bubble.hidden = speechKey === null;
      if (speechKey !== null) bubble.textContent = t(speechKey);
    }
    if (!fresh) return;
    // On a phone the bubble fades after a while; it comes back with the next line.
    ui.boardBubble.classList.remove('is-faded');
    clearTimeout(speechTimer);
    speechTimer = setTimeout(() => ui.boardBubble.classList.add('is-faded'), BUBBLE_VISIBLE_MS);
  }

  // ---- Undo, Hint, Resign ----

  // Hint and Undo make the game "assisted". The first time ever, tell the player what that means.
  // In pass and play nothing is scored anyway, so there is nothing to warn about.
  function assisted(action) {
    const needsNotice = !isLocal && !session.assisted && !storage.loadSettings().assistNoticeSeen;
    if (!needsNotice) {
      action();
      return;
    }
    pendingAction = action;
    ui.assistDialog.showModal();
  }

  function doUndo() {
    selected = null;
    hint = null;
    session.undo(); // the session redraws the screen through onChange
  }

  function doHint() {
    const move = session.hint();
    if (!move) return;
    hint = { from: move.from, to: move.to, at: session.log.length };
    update();
  }

  function onResign() {
    if (!resignArmed) {
      resignArmed = true;
      clearTimeout(resignTimer);
      resignTimer = setTimeout(() => {
        resignArmed = false;
        update();
      }, 4000);
      update();
      return;
    }
    resignArmed = false;
    clearTimeout(resignTimer);
    if (ui.drawer.open) ui.drawer.close();
    session.resign();
  }

  // ---- What a tap means ----

  function handleTap(point) {
    if (!session.isHumanTurn()) return; // the computer is thinking, or the game is over

    const state = session.state;

    // Placement: a tap on an empty point drops a goat there.
    if (state.phase === 'placement' && state.turn === 'goat') {
      if (!session.play({ type: 'place', to: point })) ui.boardView.shake(point);
      return;
    }

    // A piece is selected and the tap is on one of its destinations: make the move.
    if (selected !== null) {
      const move = session.movesFrom(selected).find((m) => m.to === point);
      if (move) {
        selected = null;
        session.play(move); // the session redraws the screen through onChange
        return;
      }
    }

    // A tap on one of the player's own pieces selects it (or un-selects it, if it was selected).
    const ownPiece = state.turn === 'goat' ? GOAT : TIGER;
    if (state.board[point] === ownPiece) {
      if (session.movesFrom(point).length === 0) {
        ui.boardView.shake(point); // this piece cannot move
      } else {
        selected = selected === point ? null : point;
        update();
      }
      return;
    }

    // Anything else (an opponent's piece, an empty point that is not a destination).
    ui.boardView.shake(point);
  }

  // ---- Starting a game ----

  function newGame() {
    if (session) session.destroy();
    selected = null;
    hint = null;
    recorded = false;
    speechKey = null;
    seenMoves = 0;
    wasThinking = false;
    endHandled = false;
    speaker = createSpeaker(speechKeys);
    drawSpeech(false);
    session = createSession({ mode, playerSide: side, onChange: update });
    update();
    if (!isLocal) say('start');
    session.start(); // if the computer moves first, this makes it start thinking
  }

  // Language changed: draw the screen again with the new words, keeping the game.
  function onLanguageChange() {
    build();
    update();
    drawSpeech(false);
    if (speechKey !== null && ui.boardBubble) ui.boardBubble.classList.add('is-faded'); // do not bring the phone bubble back
  }

  build();
  document.addEventListener('langchange', onLanguageChange);
  newGame();

  // Called by the router when the player leaves this screen.
  return () => {
    document.removeEventListener('langchange', onLanguageChange);
    clearTimeout(resignTimer);
    clearTimeout(speechTimer);
    session.destroy();
  };
}
