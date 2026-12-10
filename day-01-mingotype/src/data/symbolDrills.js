/**
 * symbolDrills.js — short, rhythmic patterns for symbol and number-row
 * practice. Each drill is a handful of space-separated chunks.
 */

import { LENGTH_LIMITS } from '../config.js';
import { buildEntries } from '../utils/text.js';

const DRILL_TEXTS = [
  // --- brackets
  '{} [] () <> ;; {} [] () <>',
  '(){} []() {}[] <>() ;;;; ::::',
  '{ } [ ] ( ) < > { } [ ] ( ) < >',
  '[]{}() ()[]{} {}()[] []()',
  '{a} {b} {c} (x) (y) (z)',
  '[0] [1] [2] [3] [4] [5] [6]',
  '() => {} () => [] () => ()',
  '<a> <b> <i> </a> </b> </i>',
  '[1, 2, 3] {4, 5, 6} (7, 8, 9)',

  // --- operators
  '== != === !== <= >= && || ??',
  '+ - * / % = += -= *= /= %=',
  '<= >= == != << >> ++ --',
  '|| && !! ?? :: ;; .. ,,',
  'a & b | c ^ d ~ e',
  '=> -> :: .. ... ?. ?:',
  '1+2 3-4 5*6 7/8 9%0',
  'x = 10; y = 20; z = x + y;',
  'a=1 b=2 c=3 d=4 e=5 f=6',

  // --- quotes and underscores
  '"" \'\' `` () [] {} <>',
  '\'a\' "b" `c` \'d\' "e" `f`',
  'a_b c_d e_f g_h _x _y __init__',
  '_a_ _b_ _c_ *d* *e* *f*',

  // --- special characters
  '!@#$ %^&* ()_+ {}|: <>?~',
  '$1 $2 $3 #4 #5 #6 @7 @8 @9',
  '@user #tag $price %rate ^power &and',
  '#fff #000 #f4b6c2 #2b2b2e',
  '10% 25% 50% 75% 100%',
  '$ ls -la ~/docs | grep txt',
  '/* note */ // todo # tag',
  '?q=cats&page=2&sort=asc',
  String.raw`\n \t \r \0 \\ \" \'`,

  // --- number row
  '1234 5678 9012 3456 7890',
  '0 1 2 3 4 5 6 7 8 9 0',
  '9 8 7 6 5 4 3 2 1 0',
  '1; 2; 3; 4; 5; 6; 7; 8;',
  '3.14 2.71 1.41 9.81 6.02',
  '12 34 56 78 90 12 34 56',
  '1/2 2/3 3/4 4/5 5/6 6/7',
  '(1) (2) (3) [4] [5] [6] {7} {8} {9}',
  'x1 x2 x3 y1 y2 y3 z1 z2 z3',
  '-1 -2 -3 +4 +5 +6 -7 -8 -9',
  '0x1F 0xA0 0xFF 0b101 0o17',
];

/** @type {Array<{text: string, length: 'short'|'medium'|'long'}>} */
export const SYMBOL_DRILLS = buildEntries(DRILL_TEXTS, LENGTH_LIMITS.symbols);
