// describe.js: turns game data into sentences, in the current language.
// Shared by the game screen, the result screen and the history screen.

import { t } from '../i18n/i18n.js';
import { label } from '../engine/board.js';

export const otherSide = (side) => (side === 'tiger' ? 'goat' : 'tiger');
export const sideWord = (side) => t(side === 'tiger' ? 'side.tigers' : 'side.goats');
export const pieceWord = (side) => t(side === 'tiger' ? 'piece.tiger' : 'piece.goat');
export const pieceImage = (side) => (side === 'tiger' ? 'img/tiger.webp' : 'img/goat.webp');

export const CHARACTERS = {
  raju: { id: 'raju', level: 1, nameKey: 'char.raju', image: 'img/raju.webp' },
  rachel: { id: 'rachel', level: 2, nameKey: 'char.rachel', image: 'img/rachel.webp' },
  madan: { id: 'madan', level: 3, nameKey: 'char.madan', image: 'img/madan.webp' },
  ganesh: { id: 'ganesh', level: 4, nameKey: 'char.ganesh', image: 'img/ganesh.webp' },
  baje: { id: 'baje', level: 5, nameKey: 'char.baje', image: 'img/baje.webp' },
};

// "Goat to B3", "Tiger B3 to C3", "Tiger C3 captures D3, lands on E3"
export function describeMove({ side, move }) {
  const piece = pieceWord(side);
  if (move.type === 'place') return t('move.place', { piece, to: label(move.to) });
  if (move.type === 'move') return t('move.step', { piece, from: label(move.from), to: label(move.to) });
  return t('move.capture', { piece, from: label(move.from), over: label(move.over), to: label(move.to) });
}

// The winning side of a finished game: "tiger", "goat" or "draw".
// A saved history record stores this differently for the two kinds of game:
//   against the computer: playerSide + result ("win", "loss", "draw")
//   pass and play:        playerSide is already the winning side (null for a draw)
export function winnerOf(record) {
  if (record.result === 'draw') return 'draw';
  if (record.mode === 'local') return record.playerSide;
  return record.result === 'win' ? record.playerSide : otherSide(record.playerSide);
}

// "Tigers win. 5 goats were captured." / "Draw. ..." / "Goats resigned." etc.
//   winner: "tiger", "goat" or "draw";  reason: from the rules (or "resigned")
//   youAre: the side the person played, or null in pass and play (so a resignation names a side)
export function describeEnd(winner, reason, youAre = null) {
  if (winner === 'draw') return t('end.draw');
  if (reason === 'resigned') {
    const loser = otherSide(winner);
    return t('end.resigned', { loser: youAre === loser ? t('player.you') : sideWord(loser) });
  }
  return `${t('end.wins', { side: sideWord(winner) })} ${t(`end.${reason}`)}`;
}
