// Copyright (c) 2026 Ioannis Brant-Ioannidis
// SPDX-License-Identifier: MIT

/**
 * Builds self-contained animated SVGs of the fbm logos.
 * The four concepts are ports of daph/fbm-brand/animations.js (Pixar Luxo Jr.-style squash and stretch).
 * Every SVG ends on the exact static logo, so it can replace the static file anywhere.
 * The animation plays once on load and is skipped when the viewer prefers reduced motion.
 *
 * Run: node scripts/build-animated.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'animated');

const INK = '#0a0a0a';
const PAPER = '#fafafa';
const BLUE = '#2563eb';

// The "fbm" wordmark path, split into one path per letter so each letter can react on its own.
const textD = readFileSync(join(ROOT, 'fbm-logo.svg'), 'utf8').match(/<path fill="#fafafa" d="([^"]+)"/)[1];
const subpaths = textD.split(/(?=M)/);
if (subpaths.length !== 8) throw new Error(`Expected 8 subpaths in the fbm wordmark, found ${subpaths.length}`);
const LETTERS = {
  f: subpaths.slice(0, 2).join(''),
  b: subpaths.slice(2, 5).join(''),
  m: subpaths.slice(5, 8).join(''),
};

const PINS = {
  t1: [198, 92, 20, 28],
  t2: [294, 92, 20, 28],
  b1: [198, 392, 20, 28],
  b2: [294, 392, 20, 28],
  l1: [92, 198, 28, 20],
  l2: [92, 294, 28, 20],
  r1: [392, 198, 28, 20],
  r2: [392, 294, 28, 20],
};

const VARIANTS = {
  'fbm-logo-mark-transparent': { background: null, text: null },
  'fbm-logo-transparent': { background: null, text: 'knockout' },
  'fbm-logo': { background: PAPER, text: 'paint' },
};

export const CAPTIONS = {
  squash: 'Socket Squash: hops in from the left with squash and stretch, stomps a placeholder dot flat in two bounces, ripples the letters, and settles with a proud tilt.',
  hopper: 'Letter-Hopper: enters from the right and bounces along the floor; m, b, f and the blue dot duck one by one on each landing before the final leap.',
  pinwalk: 'Pin-Walk & Snap: the bottom pins scuttle like tiny legs, then the chip crouches, does a full flip-hop, and all 8 pins tuck in and snap out on landing.',
  opening: 'Opening Hop: a short opening scene. The chip hops in with its shadow, peers at a blue ball on the floor, leaps on and stomps it flat three times, the ball shoots up into its pin-1 socket, and the chip tilts its head at the camera.',
  hopblink: 'Hop & Blink: hops in from the left like a desk lamp, with a crouch before every hop, stops on its spot, looks left and right, then turns to the camera and blinks its blue eye, once slowly and then twice quickly.',
  peer: 'Curious Peer: drops in with a rubbery bounce, leans to the side like Luxo Jr., blinks its blue eye, gives one happy hop, and settles.',
};

// ---------- helpers ----------

const pct = (frames) => frames.map(([o, css]) => `${o}%{${css}}`).join('');
// Every keyframe name and selector is scoped to the file's root class, so several SVGs can be inlined in one page.
let SCOPE = '';
const kf = (name, frames) => `@keyframes ${SCOPE}-${name}{${pct(frames)}}`;
const an = (name) => `${SCOPE}-${name}`;
const rule = (sel, decl) => `.${SCOPE} ${sel}{${decl}}`;
const tf = (x, y, sx = 1, sy = 1, r = 0) => `transform:translate(${x}px,${y}px) scale(${sx},${sy}) rotate(${r}deg)`;
const pose = (op, ...t) => `opacity:${op};${tf(...t)}`;
const BOUNCE = 'cubic-bezier(.22,1,.36,1)';
const SNAP = 'cubic-bezier(.34,1.56,.64,1)';

// ---------- the animations ----------
// Each returns CSS for the parts that exist in the variant.
// Units are SVG user units (the logo is 512 x 512, the chip rests on y = 420).

function squash({ letters, hasText }) {
  const D = 2200;
  let css = kf('actor', [
    [0, pose(0, -288, 0)],
    [6, pose(1, -264, 0, 1.15, 0.82)],
    [16, pose(1, -198, -30, 0.88, 1.14, 8)],
    [26, pose(1, -132, 0, 1.22, 0.76)],
    [31, pose(1, -132, 0, 0.95, 1.06)],
    [36, pose(1, -132, 1, 1.18, 0.78, -4)],
    [46, pose(1, -60, -36, 0.86, 1.14, 10)],
    [56, pose(1, 0, -2, 1.26, 0.72)],
    [64, pose(1, 0, -22, 0.88, 1.14, -5)],
    [72, pose(1, 0, 1, 1.28, 0.7)],
    [79, pose(1, 0, 0, 0.94, 1.08)],
    [87, pose(1, 0, 0, 1, 1, 9)],
    [93, pose(1, 0, 0, 1, 1, 9)],
    [100, pose(1, 0, 0)],
  ]);
  css += rule(`.actor`, `animation:${an('actor')} ${D}ms ease-in-out both`);

  css += kf('socket', [
    [0, 'opacity:.9;transform:scale(1,1)'],
    [54, 'opacity:.9;transform:scale(1,1)'],
    [58, 'opacity:.9;transform:scale(1.5,.45)'],
    [65, 'opacity:.9;transform:scale(1.15,.7)'],
    [72, 'opacity:.85;transform:scale(1.9,.12)'],
    [78, 'opacity:0;transform:scale(2.1,0)'],
    [100, 'opacity:0;transform:scale(2.1,0)'],
  ]);
  css += rule(`.socket`, `animation:${an('socket')} ${D}ms linear both`);

  css += kf('ripple', [
    [0, 'transform:translateY(0) scaleY(1)'],
    [33, 'transform:translateY(-12px) scaleY(1.08)'],
    [66, 'transform:translateY(2px) scaleY(.95)'],
    [100, 'transform:translateY(0) scaleY(1)'],
  ]);
  css += kf('pop', [
    [0, 'transform:scale(1)'],
    [35, 'transform:scale(1.7)'],
    [70, 'transform:scale(.85)'],
    [100, 'transform:scale(1)'],
  ]);
  if (hasText) letters.forEach((l, i) => (css += rule(`.l-${l}`, `animation:${an('ripple')} 320ms ${BOUNCE} ${1560 + i * 55}ms`)));
  css += rule(`.dot`, `animation:${an('pop')} 360ms ${BOUNCE} ${hasText ? 1780 : 1600}ms`);
  return css;
}

function hopper({ hasText }) {
  const D = 2100;
  let css = kf('actor', [
    [0, pose(0, 312, -28, 0.88, 1.14, -10)],
    [8, pose(1, 252, -32, 0.86, 1.14, -8)],
    [16, pose(1, 195, 0, 1.2, 0.76)],
    [24, pose(1, 177, -36, 0.86, 1.14, -10)],
    [32, pose(1, 159, 0, 1.2, 0.76)],
    [40, pose(1, 141, -36, 0.86, 1.14, -10)],
    [48, pose(1, 126, 0, 1.2, 0.76)],
    [56, pose(1, 108, -36, 0.86, 1.14, -10)],
    [64, pose(1, 93, 0, 1.22, 0.74)],
    [75, pose(1, 42, -42, 0.84, 1.14, -14)],
    [85, pose(1, 0, 1, 1.28, 0.7)],
    [92, pose(1, 0, -2, 0.92, 1.1, 3)],
    [100, pose(1, 0, 0)],
  ]);
  css += rule(`.actor`, `animation:${an('actor')} ${D}ms ease-in-out both`);
  css += kf('duck', [
    [0, 'transform:scale(1,1) translateY(0)'],
    [33, 'transform:scale(1.16,.66) translateY(6px)'],
    [66, 'transform:scale(.94,1.1) translateY(-3px)'],
    [100, 'transform:scale(1,1) translateY(0)'],
  ]);
  const hits = [0.16, 0.32, 0.48, 0.64].map((o) => Math.round(D * o - 10));
  const at = (ms) => `${an('duck')} 320ms ${BOUNCE} ${ms}ms`;
  if (hasText) {
    ['m', 'b', 'f'].forEach((l, i) => (css += rule(`.l-${l}`, `animation:${at(hits[i])}`)));
    css += rule(`.dot`, `animation:${at(hits[3])}`);
  } else {
    css += rule(`.dot`, `animation:${hits.map(at).join(',')}`);
  }
  return css;
}

function pinwalk() {
  const D = 2100;
  let css = kf('actor', [
    [0, pose(0, -252, 0)],
    [6, pose(1, -222, -3, 1, 1, -4)],
    [14, pose(1, -180, 0, 1, 1, 4)],
    [22, pose(1, -138, -3, 1, 1, -4)],
    [30, pose(1, -96, 0, 1, 1, 4)],
    [38, pose(1, -54, -3, 1, 1, -4)],
    [46, pose(1, -12, 0, 1, 1, 3)],
    [52, pose(1, 0, 0)],
    [61, pose(1, 0, 1, 1.2, 0.78)],
    [71, pose(1, 0, -40, 0.9, 1.12)],
    [82, pose(1, 0, -2, 1.22, 0.78)],
    [90, pose(1, 0, -1, 0.95, 1.06)],
    [100, pose(1, 0, 0)],
  ]);
  css += rule(`.actor`, `animation:${an('actor')} ${D}ms ease-in-out both`);
  css += kf('flip', [
    [0, 'transform:rotate(0deg)'],
    [61, 'transform:rotate(0deg)'],
    [71, 'transform:rotate(180deg)'],
    [82, 'transform:rotate(360deg)'],
    [100, 'transform:rotate(360deg)'],
  ]);
  css += rule(`.spin`, `animation:${an('flip')} ${D}ms ease-in-out both`);

  css += kf('stepA', [[0, 'transform:translateY(0)'], [50, 'transform:translateY(-14px)'], [100, 'transform:translateY(0)']]);
  css += kf('stepB', [[0, 'transform:translateY(-14px)'], [50, 'transform:translateY(0)'], [100, 'transform:translateY(-14px)']]);
  const tuck = { t: 'translateY(26px)', b: 'translateY(-26px)', l: 'translateX(26px)', r: 'translateX(-26px)' };
  for (const side of Object.keys(tuck)) {
    css += kf(`tuck-${side}`, [[0, 'transform:translate(0,0)'], [50, `transform:${tuck[side]}`], [100, 'transform:translate(0,0)']]);
  }
  const tuckAt = Math.round(D * 0.81);
  for (const id of Object.keys(PINS)) {
    const anims = [`${an(`tuck-${id[0]}`)} 280ms ${SNAP} ${tuckAt}ms`];
    if (id === 'b1') anims.unshift(`${an('stepA')} 180ms ease-in-out 6`);
    if (id === 'b2') anims.unshift(`${an('stepB')} 180ms ease-in-out 6`);
    css += rule(`.pin-${id}`, `animation:${anims.join(',')}`);
  }
  return css;
}

function peer() {
  const D = 1450;
  let css = kf('actor', [
    [0, pose(0, 0, -60, 0.86, 1.14)],
    [12, pose(1, 0, -36, 0.88, 1.14)],
    [28, pose(1, 0, 2, 1.24, 0.74)],
    [38, pose(1, 0, -10, 0.94, 1.08)],
    [46, pose(1, 0, 0)],
    [58, pose(1, 6, 0, 1, 1, 12)],
    [70, pose(1, 6, 0, 1, 1, 12)],
    [76, pose(1, 0, 1, 1.14, 0.84)],
    [85, pose(1, 0, -20, 0.92, 1.1, -3)],
    [93, pose(1, 0, 1, 1.12, 0.88)],
    [100, pose(1, 0, 0)],
  ]);
  css += rule(`.actor`, `animation:${an('actor')} ${D}ms ease-in-out both`);
  css += kf('blink', [[0, 'transform:scaleY(1)'], [45, 'transform:scaleY(.1)'], [100, 'transform:scaleY(1)']]);
  css += rule(`.dot`, `animation:${an('blink')} 170ms ease-in-out ${Math.round(D * 0.6)}ms`);
  return css;
}

// A soft floor shadow that follows the chip: it shrinks and fades as the chip rises,
// and fades out at the end so the final frame is exactly the static logo.
// P is the actor's pose table: [offset %, x, y, scaleX, scaleY, rotate, opacity].
function shadowCss(P, D) {
  const frames = P.map(([o, x, y, , , , op]) => {
    const s = Math.max(0.45, 1 + Math.min(0, y) / 140);
    const fade = o >= 94 ? Math.max(0, (100 - o) / 6) : 1;
    return [o, `opacity:${+(0.2 * op * s * fade).toFixed(3)};transform:translateX(${x}px) scale(${s.toFixed(3)},1)`];
  });
  return (
    kf('shadow', frames) +
    rule('.shadow', `transform-box:fill-box;transform-origin:center;opacity:0;animation:${an('shadow')} ${D}ms ease-in-out both`)
  );
}
const SHADOW = `<ellipse class="shadow" cx="256" cy="424" rx="150" ry="10" fill="${INK}"/>`;

function hopblink() {
  const D = 3000;
  // [offset %, x, y, scaleX, scaleY, rotate, opacity]
  const P = [
    [0, -330, -40, 0.88, 1.14, 10, 0],
    [5, -300, -55, 0.88, 1.12, 8, 1],
    // Hop 1 lands, recovers, crouches for the next hop.
    [10, -250, 0, 1.22, 0.76, 0, 1],
    [13, -250, 0, 0.94, 1.08, 0, 1],
    [16, -250, 2, 1.16, 0.82, -4, 1],
    // Hop 2.
    [22, -160, -64, 0.86, 1.14, 10, 1],
    [28, -90, 0, 1.22, 0.76, 0, 1],
    [31, -90, 0, 0.94, 1.08, 0, 1],
    [34, -90, 2, 1.16, 0.82, -4, 1],
    // Hop 3 lands on its spot.
    [40, -40, -60, 0.86, 1.14, 8, 1],
    [46, 0, 0, 1.26, 0.72, 0, 1],
    [50, 0, 0, 0.94, 1.08, -2, 1],
    [54, 0, 0, 1, 1, 0, 1],
    // Stops and looks around: left, right, then back to the camera.
    [60, 0, 0, 1, 1, -7, 1],
    [66, 0, 0, 1, 1, -7, 1],
    [71, 0, 0, 1, 1, 7, 1],
    [76, 0, 0, 1, 1, 7, 1],
    [81, 0, 0, 1, 1, 0, 1],
    // A tiny body dip with each blink.
    [84, 0, 0, 1.02, 0.97, 0, 1],
    [86, 0, 0, 1, 1, 0, 1],
    [90, 0, 0, 1.02, 0.97, 0, 1],
    [92, 0, 0, 1, 1, 0, 1],
    [100, 0, 0, 1, 1, 0, 1],
  ];
  let css = kf('actor', P.map(([o, x, y, sx, sy, r, op]) => [o, pose(op, x, y, sx, sy, r)]));
  css += rule('.actor', `animation:${an('actor')} ${D}ms ease-in-out both`);
  css += shadowCss(P, D);
  // The blue dot is the eye: a slow blink, then a quick double blink.
  css += kf('blink', [
    [0, 'transform:scaleY(1)'],
    [83, 'transform:scaleY(1)'],
    [84.5, 'transform:scaleY(.1)'],
    [86, 'transform:scaleY(1)'],
    [89, 'transform:scaleY(1)'],
    [90, 'transform:scaleY(.1)'],
    [91, 'transform:scaleY(1)'],
    [100, 'transform:scaleY(1)'],
  ]);
  css += rule('.dot', `animation:${an('blink')} ${D}ms linear both`);
  return css;
}

// The blue ball rests on the floor under the chip's final spot: center (256, 384), radius 36, bottom on y = 420.
const BALL = { cx: 256, cy: 384, r: 36 };
// Where the chip's body must sit (translate y) to stand on the ball when it is squashed to scaleY = sy.
const onBall = (sy) => Math.round(BALL.cy + BALL.r - 384 - 2 * BALL.r * sy);

function opening({ letters, hasText }) {
  const D = 4400;
  // [offset %, x, y, scaleX, scaleY, rotate, opacity]. The shadow is derived from the same poses.
  const P = [
    [0, 360, -40, 0.88, 1.14, -10, 0],
    [4, 345, -55, 0.88, 1.12, -8, 1],
    [8, 330, 0, 1.22, 0.76, 0, 1],
    [10, 316, 0, 0.94, 1.08, 0, 1],
    [13, 290, -60, 0.88, 1.12, -8, 1],
    [18, 256, 0, 1.2, 0.78, 0, 1],
    [20, 248, 0, 0.94, 1.08, 0, 1],
    [23, 216, -50, 0.88, 1.12, -8, 1],
    [28, 176, 0, 1.2, 0.78, 0, 1],
    [31, 176, 0, 0.95, 1.06, 0, 1],
    [34, 176, 0, 1, 1, 0, 1],
    // Notices the ball and leans in for a curious look.
    [38, 172, 0, 1, 1, -14, 1],
    [41, 172, 0, 1, 0.95, -14, 1],
    [44, 172, 0, 1, 1, -14, 1],
    [46, 172, 0, 1, 1, -14, 1],
    // Anticipation crouch, then the leap onto the ball.
    [50, 180, 2, 1.18, 0.8, 4, 1],
    [55, 86, -64, 0.86, 1.12, -10, 1],
    // Three stomps; each one flattens the ball more.
    [60, 0, onBall(0.8), 1.2, 0.8, 0, 1],
    [64, 0, -66, 0.9, 1.1, 0, 1],
    [68, 0, onBall(0.65), 1.24, 0.76, 0, 1],
    [72, 0, -60, 0.9, 1.1, 0, 1],
    [76, 0, 0, 1.28, 0.7, 0, 1],
    // The ball shoots out; the chip watches it fly up.
    [80, 0, 0, 0.94, 1.08, 0, 1],
    [84, 0, 0, 1, 1, -6, 1],
    // The dot lands in its socket: a little jolt.
    [88, 0, 0, 1.06, 0.92, 0, 1],
    [90, 0, 0, 0.96, 1.05, 0, 1],
    // Turns to the camera with a head tilt, then settles.
    [93, 0, 0, 1, 1, 8, 1],
    [97, 0, 0, 1, 1, 8, 1],
    [100, 0, 0, 1, 1, 0, 1],
  ];
  let css = kf('actor', P.map(([o, x, y, sx, sy, r, op]) => [o, pose(op, x, y, sx, sy, r)]));
  css += rule('.actor', `animation:${an('actor')} ${D}ms ease-in-out both`);

  css += shadowCss(P, D);

  // The ball on the floor (drawn behind the chip, squashes from its bottom).
  css += kf('ball', [
    [0, 'opacity:1;transform:scale(1,1)'],
    [59, 'opacity:1;transform:scale(1,1)'],
    [60, 'opacity:1;transform:scale(1.12,.8)'],
    [64, 'opacity:1;transform:scale(1.02,.95)'],
    [68, 'opacity:1;transform:scale(1.25,.65)'],
    [72, 'opacity:1;transform:scale(1.1,.8)'],
    [76, 'opacity:1;transform:scale(1.4,.5)'],
    [77.9, 'opacity:1;transform:scale(1.4,.5)'],
    [78, 'opacity:0;transform:scale(1.4,.5)'],
    [100, 'opacity:0;transform:scale(1.4,.5)'],
  ]);
  css += rule('.ball', `transform-box:fill-box;transform-origin:50% 100%;opacity:0;animation:${an('ball')} ${D}ms ease-in-out both`);

  // The same ball in flight (drawn in front of the chip), from the floor into the pin-1 socket at (166, 166).
  const dx = 166 - BALL.cx;
  const dy = 166 - BALL.cy;
  css += kf('fly', [
    [0, 'opacity:0;transform:translate(0,18px) scale(1.4,.5)'],
    [77.9, 'opacity:0;transform:translate(0,18px) scale(1.4,.5)'],
    [78, 'opacity:1;transform:translate(0,18px) scale(1.4,.5)'],
    [80, 'opacity:1;transform:translate(-10px,-80px) scale(.8,1.25)'],
    [84, `opacity:1;transform:translate(${dx + 30}px,${dy - 80}px) scale(.6,.6)`],
    [88, `opacity:1;transform:translate(${dx}px,${dy}px) scale(${10 / BALL.r})`],
    [88.1, `opacity:0;transform:translate(${dx}px,${dy}px) scale(${10 / BALL.r})`],
    [100, `opacity:0;transform:translate(${dx}px,${dy}px) scale(${10 / BALL.r})`],
  ]);
  css += rule('.fly', `transform-box:fill-box;transform-origin:center;opacity:0;animation:${an('fly')} ${D}ms ease-in-out both`);

  // The chip's own dot is empty until the ball lands in it, then it pops.
  css += kf('dot', [
    [0, 'opacity:0;transform:scale(1)'],
    [87.9, 'opacity:0;transform:scale(1)'],
    [88, 'opacity:1;transform:scale(1.6)'],
    [92, 'opacity:1;transform:scale(.85)'],
    [96, 'opacity:1;transform:scale(1)'],
    [100, 'opacity:1;transform:scale(1)'],
  ]);
  css += rule('.dot', `animation:${an('dot')} ${D}ms ease-in-out both`);

  // The letters wobble from the impact of the big stomp.
  if (hasText) {
    css += kf('duck', [
      [0, 'transform:scale(1,1) translateY(0)'],
      [33, 'transform:scale(1.16,.66) translateY(6px)'],
      [66, 'transform:scale(.94,1.1) translateY(-3px)'],
      [100, 'transform:scale(1,1) translateY(0)'],
    ]);
    letters.forEach((l, i) => (css += rule(`.l-${l}`, `animation:${an('duck')} 360ms ${BOUNCE} ${Math.round(D * 0.76) + i * 40}ms`)));
  }
  return css;
}

const ANIMATIONS = { squash, hopper, pinwalk, peer, opening, hopblink };

// Extra scene elements some animations need, drawn behind (back) or in front of (front) the chip.
const EXTRAS = {
  squash: { back: `<circle class="socket" cx="256" cy="408" r="12" fill="${INK}"/>` },
  hopblink: { back: SHADOW },
  opening: {
    back:
      SHADOW +
      `<circle class="ball" cx="${BALL.cx}" cy="${BALL.cy}" r="${BALL.r}" fill="${BLUE}"/>`,
    front: `<circle class="fly" cx="${BALL.cx}" cy="${BALL.cy}" r="${BALL.r}" fill="${BLUE}"/>`,
  },
};

// ---------- SVG assembly ----------

const baseCss = () =>
  rule('.actor', 'transform-box:view-box;transform-origin:256px 394px') +
  rule('.spin', 'transform-box:view-box;transform-origin:256px 256px') +
  rule('.pin', 'transform-box:fill-box;transform-origin:center') +
  rule('.dot', 'transform-box:fill-box;transform-origin:center') +
  rule('.l', 'transform-box:fill-box;transform-origin:50% 85%') +
  rule('.socket', 'transform-box:fill-box;transform-origin:50% 100%;opacity:0');
const REDUCED_MOTION = () => `@media (prefers-reduced-motion:reduce){.${SCOPE} *{animation:none!important}}`;

function buildSvg(variant, animId) {
  const { background, text } = VARIANTS[variant];
  const hasText = Boolean(text);
  const letters = ['f', 'b', 'm'];
  SCOPE = `${variant}-${animId}`;
  const maskId = `${SCOPE}-mask`;
  const css = baseCss() + ANIMATIONS[animId]({ letters, hasText }) + REDUCED_MOTION();

  const rect = (x, y, w, h, rx, cls = '') => `<rect${cls ? ` class="${cls}"` : ''} x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
  const pins = Object.entries(PINS).map(([id, [x, y, w, h]]) => rect(x, y, w, h, 4, `pin pin-${id}`)).join('');
  const letterPaths = (fill) => letters.map((l) => `<path class="l l-${l}" fill="${fill}" d="${LETTERS[l]}"/>`).join('');

  const mask =
    text === 'knockout'
      ? `<defs><mask id="${maskId}" maskUnits="userSpaceOnUse" x="-512" y="-512" width="1536" height="1536"><rect x="-512" y="-512" width="1536" height="1536" fill="#fff"/>${letterPaths('#000')}</mask></defs>`
      : '';

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" class="${SCOPE}" viewBox="0 0 512 512">` +
    `<style>${css}</style>` +
    mask +
    (background ? `<rect width="512" height="512" fill="${background}"/>` : '') +
    (EXTRAS[animId]?.back ?? '') +
    `<g class="actor"><g class="spin">` +
    `<g fill="${INK}"${text === 'knockout' ? ` mask="url(#${maskId})"` : ''}>${rect(128, 128, 256, 256, 32)}${pins}</g>` +
    (text === 'paint' ? letterPaths(PAPER) : '') +
    `<circle class="dot" cx="166" cy="166" r="10" fill="${BLUE}"/>` +
    `</g></g>` +
    (EXTRAS[animId]?.front ?? '') +
    `</svg>\n`
  );
}

mkdirSync(OUT, { recursive: true });
const written = [];
for (const variant of Object.keys(VARIANTS)) {
  for (const animId of Object.keys(ANIMATIONS)) {
    const file = `${variant}-${animId}.svg`;
    writeFileSync(join(OUT, file), buildSvg(variant, animId));
    written.push(file);
  }
}
writeFileSync(
  join(OUT, 'manifest.js'),
  `// Generated by scripts/build-animated.mjs. Do not edit.\nwindow.FBM_ANIMATED = ${JSON.stringify(
    { variants: Object.keys(VARIANTS), animations: Object.keys(ANIMATIONS), captions: CAPTIONS },
    null,
    2,
  )};\n`,
);
console.log(`Wrote ${written.length} SVGs to animated/`);
