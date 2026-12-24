import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import AllGamesLink from "../AllGamesLink/AllGamesLink";
import {
  CORAL_W,
  DIFFICULTIES,
  EASY_GOAL,
  FLOOR_Y,
  flap,
  H,
  jellyY,
  restart,
  resizeWorld,
  saveBest,
  selectDifficulty,
  seahorsePhrase,
  selectReefSwim,
  SWIMMER_X,
  tick,
  useBoost,
} from "../../features/reefSwim/reefSwimSlice";
import { createSpeedBoost } from "../../features/reefSwim/boost";
import { reefScore } from "../../features/reefSwim/scoring";
import { playWin, playWrong, prepareSounds } from "../../utils/sounds";
import GameControls from "../GameControls/GameControls";
import GameResult from "../GameResult/GameResult";
import { playSong, stopSong } from "./seahorseSong";
import "./ReefSwim.css";

const CORAL_COLOURS = ["#ff6f91", "#ff9671", "#f9c74f", "#c77dff", "#ff5d8f"];

export function dispatchReefWithSounds(store, action) {
  const previous = selectReefSwim(store.getState());
  store.dispatch(action);
  const current = selectReefSwim(store.getState());
  if (previous.status !== "playing") return;
  if (current.status === "over") playWrong();
  else if (current.status === "won") playWin();
}

function vibrate(duration) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(duration);
  }
}

export function swimReef(store, isTouch = false) {
  const { status } = selectReefSwim(store.getState());
  if (status === "ready") prepareSounds();
  if (isTouch && status === "playing") vibrate(10);
  store.dispatch(flap());
}

export function pressReefBoost(boost, isTouch = false) {
  if (boost.press() && isTouch) vibrate(25);
}

function Coral({ coral, gap }) {
  const colour = CORAL_COLOURS[coral.id % CORAL_COLOURS.length];
  const gapTop = coral.gapY - gap / 2;
  const gapBottom = coral.gapY + gap / 2;
  const delay = `${-(coral.id % 5) * 0.7}s`;
  return (
    <g>
      <g className="rs-sway rs-sway-top" style={{ animationDelay: delay }}>
        <rect x={coral.x} y={-20} width={CORAL_W} height={gapTop + 20} rx={26} fill={colour} />
      </g>
      <g className="rs-sway rs-sway-bottom" style={{ animationDelay: delay }}>
        <rect x={coral.x} y={gapBottom} width={CORAL_W} height={FLOOR_Y - gapBottom + 20} rx={26} fill={colour} />
      </g>
      {[0.2, 0.5, 0.8].map((f, i) => (
        <g key={f} fill="rgba(255,255,255,.55)">
          <circle className="rs-polyp" style={{ animationDelay: `${i * 0.4}s` }} cx={coral.x + CORAL_W * f} cy={gapTop - 10} r={5} />
          <circle className="rs-polyp" style={{ animationDelay: `${i * 0.4 + 0.2}s` }} cx={coral.x + CORAL_W * f} cy={gapBottom + 10} r={5} />
        </g>
      ))}
    </g>
  );
}

function Jelly({ jelly }) {
  return (
    <g transform={`translate(${jelly.x} ${jellyY(jelly)})`}>
      <g className="rs-jelly">
        <circle className="rs-jelly-aura" r="34" fill="url(#rs-glow)" />
        <path d="M-20 4 A20 20 0 0 1 20 4 Q10 9 0 4 Q-10 9 -20 4 Z" fill="#b5f4ff" stroke="#7df9ff" strokeWidth="1.5" className="rs-jelly-bell" />
        <path d="M-12 -2 A12 12 0 0 1 12 -2" stroke="#fff" strokeWidth="2" fill="none" opacity=".7" strokeLinecap="round" />
        {[-12, -6, 0, 6, 12].map((dx, i) => (
          <circle key={dx} className="rs-spark" style={{ animationDelay: `${i * 0.3}s` }} cx={dx} cy={-4 + (i % 2) * 5} r="1.8" fill="#fff" />
        ))}
        <circle cx="-6" cy="-7" r="2.2" fill="#00323d" />
        <circle cx="6" cy="-7" r="2.2" fill="#00323d" />
        {[-12, -4, 4, 12].map((tx, i) => (
          <path
            key={tx}
            className="rs-tentacle"
            style={{ animationDelay: `${i * 0.2}s` }}
            d={`M${tx} 6 q-4 8 0 14 q4 6 0 12`}
            stroke="#7df9ff"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
        ))}
      </g>
    </g>
  );
}

const BUBBLE_W = 168;

function SpeechBubble({ horse, worldWidth }) {
  // Stay fully on screen even while the seahorse is still sliding in.
  const left = Math.max(8, Math.min(horse.x - BUBBLE_W - 20, worldWidth - BUBBLE_W - 8)) - horse.x;
  const text = seahorsePhrase(horse);
  return (
    <g transform={`translate(${left} -88)`} aria-live="polite">
      <rect width={BUBBLE_W} height="34" rx="14" fill="#fff" stroke="#7df9ff" strokeWidth="2" />
      <path d={`M${BUBBLE_W - 40} 33 l14 14 l2 -14 Z`} fill="#fff" stroke="#7df9ff" strokeWidth="2" strokeLinejoin="round" />
      <rect x={BUBBLE_W - 42} y="31" width="20" height="4" fill="#fff" />
      <text x={BUBBLE_W / 2} y="17" fontSize="12.5" fontWeight="700" fill="#0b4f6c" textAnchor="middle" dominantBaseline="central">
        {text}
      </text>
    </g>
  );
}

function Seahorse({ horse, worldWidth }) {
  const singing = horse.phase === "singing";
  return (
    <g transform={`translate(${horse.x} 150)`}>
      <SpeechBubble horse={horse} worldWidth={worldWidth} />
      <g className="rs-horse">
        <path d="M-6 -22 Q-22 -20 -18 -8 L-12 -10 Z" fill="#ffd166" />
        <path d="M-4 -26 Q6 -34 12 -24 Q16 -14 8 -8 Q14 4 6 14 Q-2 26 -10 18 Q-4 14 -2 8 Q-8 -6 -4 -26 Z" fill="#ffb703" />
        <path d="M-6 -30 l3 -7 l3 7 l3 -7 l3 7" stroke="#fb8500" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M-2 -10 Q5 -4 -1 6" stroke="#fb8500" strokeWidth="2" fill="none" />
        <circle cx="-2" cy="-22" r="2.4" fill="#222" />
        {singing && <ellipse cx="-17" cy="-9" rx="3" ry="4" fill="#d00000" />}
      </g>
      {singing &&
        ["♪", "♫", "♪", "♬"].map((n, i) => (
          <text key={i} className="rs-note" style={{ animationDelay: `${i * 0.6}s` }} x={-22 - i * 6} y={-14} fontSize="22" fill="#fff" stroke="#7df9ff" strokeWidth=".6">
            {n}
          </text>
        ))}
    </g>
  );
}

function Kelp({ x, h, delay, shade }) {
  const seg = 28;
  const n = Math.round(h / seg);
  let d = `M${x} ${FLOOR_Y + 4}`;
  for (let i = 0; i < n; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    d += ` q${10 * dir} ${-seg / 2} 0 ${-seg}`;
  }
  return (
    <path
      className="rs-kelp"
      style={{ animationDelay: `${delay}s`, transformOrigin: `${x}px ${FLOOR_Y}px` }}
      d={d}
      stroke={shade}
      strokeWidth="7"
      fill="none"
      strokeLinecap="round"
    />
  );
}

// Background creatures, each drawn around (0,0), roughly 30 units wide, facing left.
const CRITTER_ART = {
  fish: (
    <>
      <path d="M12 0 L24 -9 Q20 0 24 9 Z" fill="#4cc9f0" />
      <ellipse rx="14" ry="9" fill="#90e0ef" />
      <path d="M-2 -8 Q4 -4 -2 8" stroke="#fff" strokeWidth="3" fill="none" opacity=".7" />
      <circle cx="-8" cy="-2" r="2" fill="#023e8a" />
    </>
  ),
  puffer: (
    <>
      <path d="M13 0 L22 -6 L22 6 Z" fill="#e9b44c" />
      <circle r="13" fill="#f9d56e" />
      <ellipse cy="5" rx="9" ry="6" fill="#fff3c4" />
      <circle cx="-6" cy="-3" r="2.5" fill="#333" />
      {[-60, -20, 20, 60].map((a) => (
        <line key={a} x1="0" y1="-13" x2="0" y2="-18" stroke="#e9b44c" strokeWidth="2" transform={`rotate(${a - 90 + 90})`} />
      ))}
    </>
  ),
  turtle: (
    <>
      <ellipse cx="-14" cy="0" rx="6" ry="5" fill="#8ac926" />
      <ellipse cx="-2" cy="12" rx="9" ry="4" fill="#8ac926" transform="rotate(25 -2 12)" />
      <ellipse cx="-2" cy="-12" rx="9" ry="4" fill="#8ac926" transform="rotate(-25 -2 -12)" />
      <ellipse rx="15" ry="11" fill="#5a9a2a" />
      <path d="M-6 -6 L0 -9 L6 -6 L6 6 L0 9 L-6 6 Z" fill="#7fbf3f" opacity=".8" />
      <circle cx="-16" cy="-2" r="1.5" fill="#222" />
    </>
  ),
  squid: (
    <>
      <path d="M-4 -9 Q14 -8 14 0 Q14 8 -4 9 Z" fill="#ff8fab" />
      <circle cx="-4" cy="0" r="9" fill="#ffb3c6" />
      {[-6, -2, 2, 6].map((ty) => (
        <path key={ty} d={`M-12 ${ty} q-8 ${ty / 2} -14 ${ty}`} stroke="#ff8fab" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      ))}
      <circle cx="-6" cy="-3" r="2" fill="#333" />
    </>
  ),
};
const CRITTERS = Object.keys(CRITTER_ART);

function SeaCreatureParty() {
  const friends = [
    { kind: "fish", x: 55, y: 99, colour: "#ff9c8b" },
    { kind: "turtle", x: 135, y: 104, colour: "#ffd166" },
    { kind: "puffer", x: 220, y: 100, colour: "#e5aaff" },
    { kind: "squid", x: 302, y: 104, colour: "#9ce5df" },
  ];
  return (
    <svg className="rs-party-art" viewBox="0 0 360 155" aria-hidden="true" focusable="false">
      <path d="M12 14 Q180 57 348 14" fill="none" stroke="#fff1c9" strokeWidth="3" />
      {["#ff9c8b", "#ffd166", "#9ce5df", "#e5aaff", "#ff9c8b", "#ffd166"].map((colour, i) => (
        <path key={i} d={`M${40 + i * 50} ${22 + (i === 0 || i === 5 ? 2 : 10)} l18 3 -8 19z`} fill={colour} />
      ))}
      <g fill="#fff3ba">
        <circle cx="23" cy="80" r="4" /><circle cx="96" cy="54" r="3" />
        <circle cx="184" cy="61" r="4" /><circle cx="269" cy="54" r="3" /><circle cx="340" cy="79" r="4" />
      </g>
      {friends.map((friend, i) => (
        <g key={friend.kind} transform={`translate(${friend.x} ${friend.y}) scale(2)`}>
          <g className="rs-party-friend" style={{ animationDelay: `${i * -0.3}s` }}>
            {CRITTER_ART[friend.kind]}
            <path d="M-12 -13 L-2 -31 L7 -13Z" fill={friend.colour} stroke="#fff4dd" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="-2" cy="-31" r="2.5" fill="#fff4dd" />
          </g>
        </g>
      ))}
    </svg>
  );
}

function Fish({ x, y, tilt, boosting }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      {boosting && (
        <g fill="#c6f5ff" stroke="#fff" strokeWidth="1.5" aria-hidden="true">
          {[{ x: -40, y: -7, r: 4 }, { x: -48, y: 3, r: 6 }, { x: -42, y: 10, r: 3 }].map((bubble, i) => (
            <circle key={i} className="rs-boost-bubble" cx={bubble.x} cy={bubble.y} r={bubble.r} style={{ animationDelay: `${i * -0.2}s` }} />
          ))}
        </g>
      )}
      <g className="rs-tail">
        <path d="M-14 0 L-34 -14 Q-28 0 -34 14 Z" fill="#ff8c42" />
      </g>
      <ellipse rx="22" ry="15" fill="#ffb347" />
      <path d="M-4 -13 Q2 -24 10 -12 Z" fill="#ff8c42" className="rs-fin" />
      <path d="M-8 -9 Q0 0 -8 9" stroke="#fff" strokeWidth="4" fill="none" opacity=".7" />
      <circle cx="12" cy="-4" r="5" fill="#fff" />
      <circle cx="13.5" cy="-4" r="2.4" fill="#222" />
      <path d="M18 5 Q21 7 23 4" stroke="#c4571a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </g>
  );
}

export default function ReefSwim() {
  const dispatch = useDispatch();
  const store = useStore();
  const { status, difficulty, y, vy, corals, jellies, seahorse, score, best, boosts, worldWidth } = useSelector(selectReefSwim);
  const stageRef = useRef(null);
  const [boosting, setBoosting] = useState(false);
  const [noBoosts, setNoBoosts] = useState(false);
  const swim = useCallback((isTouch = false) => swimReef(store, isTouch), [store]);
  const boost = useMemo(() => createSpeedBoost({
    onChange: (active) => {
      setBoosting(active);
      if (active) setNoBoosts(false);
    },
    onUnavailable: () => setNoBoosts(true),
    isUnlimited: () => selectReefSwim(store.getState()).difficulty === "easy",
    takeCharge: () => {
      const current = selectReefSwim(store.getState());
      if (current.status !== "playing" || current.boosts === 0) return false;
      dispatch(useBoost());
      return true;
    },
  }), [dispatch, store]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const updateSize = () => {
      const { width, height } = stage.getBoundingClientRect();
      if (width > 0 && height > 0) dispatch(resizeWorld(Math.max(240, H * width / height)));
    };
    const observer = new ResizeObserver(updateSize);
    observer.observe(stage);
    updateSize();
    return () => observer.disconnect();
  }, [dispatch]);

  useEffect(() => {
    if (status !== "playing") return undefined;
    const id = setInterval(() => dispatchReefWithSounds(store, tick(undefined, undefined, boost.active)), 1000 / 60);
    return () => clearInterval(id);
  }, [status, store, boost]);

  useEffect(() => saveBest(best, difficulty), [best, difficulty]);

  const singing = seahorse?.phase === "singing";
  useEffect(() => {
    if (singing && status === "playing") playSong();
    return stopSong;
  }, [singing, status]);

  useEffect(() => {
    if (status === "playing") boost.recharge();
  }, [boost, boosts, status]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight" && status === "playing" &&
        !e.target.closest?.("input, textarea, select, [contenteditable=true]")) {
        e.preventDefault();
        boost.press();
      }
      if (status !== "over" && status !== "won" &&
        (e.key === " " || e.key === "ArrowUp") && !e.target.closest?.("button, a")) {
        e.preventDefault();
        swim();
      }
    };
    const onKeyUp = (e) => {
      if (e.key === "ArrowRight") {
        boost.release();
        setNoBoosts(false);
      }
    };
    const onBlur = () => {
      boost.reset();
      setNoBoosts(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      onBlur();
    };
  }, [swim, status, boost]);

  const bubbles = useMemo(
    () =>
      Array.from({ length: Math.ceil(14 * worldWidth / 400) }, () => ({
        x: 10 + Math.random() * (worldWidth - 20),
        r: 2 + Math.random() * 7,
        dur: 5 + Math.random() * 8,
        delay: -Math.random() * 12,
        sway: 6 + Math.random() * 14,
      })),
    [worldWidth],
  );

  const scenery = useMemo(
    () => ({
      kelp: Array.from({ length: Math.ceil(worldWidth / 44) }, (_, i) => ({
        x: 20 + i * 44 + Math.random() * 20,
        h: 90 + Math.random() * 130,
        delay: -Math.random() * 4,
        shade: Math.random() > 0.5 ? "#2d936c" : "#1f7a4d",
      })),
      critters: Array.from({ length: 5 }, (_, i) => ({
        kind: CRITTERS[i % CRITTERS.length],
        y: 70 + Math.random() * 380,
        size: 0.7 + Math.random() * 0.6,
        dur: 18 + Math.random() * 22,
        delay: -Math.random() * 30,
      })),
    }),
    [worldWidth],
  );

  const tilt = Math.max(-30, Math.min(40, vy * 5));

  return (
    <div className="rs">
      <div className="rs-top">
        <AllGamesLink />
        <div>
          {difficulty[0].toUpperCase() + difficulty.slice(1)} · Coral <strong>{score}{difficulty === "easy" && ` / ${EASY_GOAL}`}</strong> · Level best <strong>{best}</strong>
          <div>Boosts: <strong>{difficulty === "easy" ? "∞" : boosts}</strong></div>
        </div>
      </div>

      <div className="rs-stage" ref={stageRef}>
        <svg
          viewBox={`0 0 ${worldWidth} ${H}`}
          preserveAspectRatio="none"
          onPointerDown={(event) => swim(event.pointerType === "touch")}
          role="img"
          aria-label="Reef swimming game. Tap to swim up."
        >
          <defs>
            <linearGradient id="rs-water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5ed4ff" />
              <stop offset="1" stopColor="#0b6fa8" />
            </linearGradient>
            <radialGradient id="rs-glow">
              <stop offset="0" stopColor="#7df9ff" stopOpacity=".55" />
              <stop offset="1" stopColor="#7df9ff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={worldWidth} height={H} fill="url(#rs-water)" />
          {bubbles.map((b, i) => (
            <g key={i} className="rs-bubble" style={{ animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }}>
              <circle
                className="rs-bubble-sway"
                style={{ animationDuration: `${b.dur / 3}s`, "--sway": `${b.sway}px` }}
                cx={b.x}
                cy={H}
                r={b.r}
              />
            </g>
          ))}
          {scenery.critters.map((c, i) => (
            <g key={i} className="rs-critter" style={{ animationDuration: `${c.dur}s`, animationDelay: `${c.delay}s`, "--rs-width": `${worldWidth + 80}px` }}>
              <g transform={`translate(0 ${c.y}) scale(${c.size})`} opacity=".75">
                {CRITTER_ART[c.kind]}
              </g>
            </g>
          ))}
          {scenery.kelp.map((k, i) => (
            <Kelp key={i} {...k} />
          ))}
          {corals.map((c) => (
            <Coral key={c.id} coral={c} gap={DIFFICULTIES[difficulty].gap} />
          ))}
          {jellies.map((j) => (
            <Jelly key={j.id} jelly={j} />
          ))}
          {seahorse && <Seahorse horse={seahorse} worldWidth={worldWidth} />}
          <rect y={FLOOR_Y} width={worldWidth} height={H - FLOOR_Y} fill="#f2d49b" />
          <rect y={FLOOR_Y} width={worldWidth} height={8} fill="#e0b873" />
          <g className="rs-crab" transform={`translate(0 ${FLOOR_Y + 22})`}>
            <g className="rs-crab-body">
              <ellipse rx="14" ry="9" fill="#e63946" />
              {[-1, 1].map((d) => (
                <g key={d}>
                  <circle cx={d * 18} cy="-8" r="6" fill="#e63946" />
                  <circle cx={d * 7} cy="-11" r="3" fill="#fff" />
                  <circle cx={d * 7} cy="-11" r="1.4" fill="#222" />
                  <path d={`M${d * 12} 6 l${d * 6} 6 M${d * 8} 8 l${d * 4} 7`} stroke="#c1121f" strokeWidth="2.5" strokeLinecap="round" />
                </g>
              ))}
            </g>
          </g>
          <path
            transform={`translate(${worldWidth - 60} ${FLOOR_Y + 32})`}
            d="M0 -12 L3.5 -4 L12 -4 L5.5 2 L8 11 L0 6 L-8 11 L-5.5 2 L-12 -4 L-3.5 -4 Z"
            fill="#ff9e4a"
          />
          <g transform={`translate(40 ${FLOOR_Y + 34})`}>
            <path d="M-11 6 Q-11 -10 0 -10 Q11 -10 11 6 Z" fill="#ffd6e0" />
            <path d="M0 -10 V6 M-6 -8 L-5 6 M6 -8 L5 6" stroke="#f4a6b8" strokeWidth="1.5" fill="none" />
          </g>
          <Fish x={SWIMMER_X} y={y} tilt={tilt} boosting={status === "playing" && boosting} />
        </svg>

        {status === "playing" && (
          <button
            type="button"
            className="rs-boost-control"
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return;
              event.preventDefault();
              event.currentTarget.setPointerCapture(event.pointerId);
              pressReefBoost(boost, event.pointerType === "touch");
            }}
            onPointerUp={() => { boost.release(); setNoBoosts(false); }}
            onPointerCancel={() => { boost.release(); setNoBoosts(false); }}
            onLostPointerCapture={() => { boost.release(); setNoBoosts(false); }}
            onKeyDown={(event) => {
              if ((event.key === " " || event.key === "Enter") && !event.repeat) {
                event.preventDefault();
                pressReefBoost(boost);
              }
            }}
            onKeyUp={(event) => {
              if (event.key === " " || event.key === "Enter") {
                event.preventDefault();
                boost.release();
                setNoBoosts(false);
              }
            }}
            onBlur={() => { boost.release(); setNoBoosts(false); }}
          >
            Boost
          </button>
        )}
        {status === "playing" && noBoosts && (
          <div className="rs-boost" role="status">No boosts left!</div>
        )}
        {status === "ready" && (
          <div
            className="rs-overlay rs-ready"
            onClick={(event) => {
              if (!event.target.closest("button, .game-controls")) swim();
            }}
          >
            <div className="rs-ready-content">
              <div className="rs-ready-card">
                <h2>Reef Swim</h2>
                <p>Choose your level:</p>
                <div className="rs-ready-actions">
                  <div className="rs-difficulties" role="group" aria-label="Choose difficulty">
                    {["easy", "medium", "hard"].map((level) => (
                      <button
                        key={level}
                        type="button"
                        aria-pressed={difficulty === level}
                        onClick={() => dispatch(selectDifficulty(level))}
                      >
                        {level[0].toUpperCase() + level.slice(1)}
                      </button>
                    ))}
                  </div>
                  <button type="button" className="rs-start" onClick={() => swim()}>Start swimming</button>
                </div>
              </div>
              <GameControls>
                <p>Tap / click / <kbd>Space</kbd> / <kbd aria-label="up arrow">↑</kbd> — up</p>
                <p>Tap / hold Boost or <kbd aria-label="right arrow">→</kbd> — boost</p>
              </GameControls>
            </div>
          </div>
        )}
        {status === "over" && (
          <GameResult label="Swim ended">
            <div className="rs-result">
              <h2>Splash!</h2>
              <p>You swam past {score} coral{score === 1 ? "" : "s"}.</p>
              <p>Points: {reefScore(difficulty, score)}</p>
              <button type="button" onClick={() => dispatch(restart())}>Swim again</button>
            </div>
          </GameResult>
        )}
        {status === "won" && (
          <GameResult label="Swim complete">
            <div className="rs-result rs-party">
              <SeaCreatureParty />
              <h2>Sea creature party!</h2>
              <p>You swam past {score} corals. Hooray!</p>
              <p>Points: {reefScore(difficulty, score)}</p>
              <button type="button" onClick={() => dispatch(restart())}>Swim again</button>
            </div>
          </GameResult>
        )}
      </div>
    </div>
  );
}
