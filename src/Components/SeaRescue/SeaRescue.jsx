import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { MISSIONS, TOOLS } from "../../features/seaRescue/missions";
import {
  backToTitle,
  begin,
  chooseTool,
  next,
  saveCollection,
  selectSeaRescue,
  showCollection,
} from "../../features/seaRescue/seaRescueSlice";
import { CREATURES, Submarine, TOOL_ICONS } from "./Art";
import { playHooray, playTap, playTryAgain, speak, stopSpeaking } from "./audio";
import "./SeaRescue.css";

const SPARKLES = [
  [60, 60], [330, 50], [90, 190], [320, 180], [200, 30], [40, 120], [360, 120],
];

const SpeakerIcon = () => (
  <svg className="sr-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
    <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
  </svg>
);
const PlayIcon = () => (
  <svg className="sr-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 4l14 8-14 8z" fill="currentColor" />
  </svg>
);

// What gets in the way of the creature, drawn over (or around) it.
function Problem({ kind, solved }) {
  const cls = `sr-problem sr-problem-${kind}${solved ? " solved" : ""}`;
  switch (kind) {
    case "net":
      return (
        <g className={cls}>
          <path d="M70 70 Q200 20 330 70 L350 200 Q200 250 50 200 Z" fill="rgba(217,201,163,.15)" stroke="#d9c9a3" strokeWidth="3" />
          {[100, 140, 180, 220, 260, 300].map((x) => (
            <path key={x} d={`M${x} 48 Q${x + 10} 140 ${x - 6} 226`} stroke="#d9c9a3" strokeWidth="2.5" fill="none" />
          ))}
          {[90, 130, 170, 210].map((y) => (
            <path key={y} d={`M56 ${y} Q200 ${y + 30} 344 ${y}`} stroke="#d9c9a3" strokeWidth="2.5" fill="none" />
          ))}
        </g>
      );
    case "cave":
      return (
        <g className={cls}>
          <rect width="400" height="260" fill="#050a18" opacity=".88" />
          <circle cx="60" cy="130" r="4" fill="#fff" opacity=".6" className="sr-blink" />
        </g>
      );
    case "rock":
      return (
        <g className={cls}>
          <path d="M80 220 Q70 110 150 80 Q230 56 300 110 Q336 160 320 220 Z" fill="#8b8f9c" />
          <path d="M120 130 Q160 100 200 120" stroke="#a6aab6" strokeWidth="6" fill="none" strokeLinecap="round" />
          <circle cx="250" cy="150" r="12" fill="#7a7e8a" />
        </g>
      );
    case "current":
      return (
        <g className={cls}>
          {[50, 100, 150, 200].map((y, i) => (
            <path key={y} className="sr-streak" style={{ animationDelay: `${i * 0.3}s` }} d={`M20 ${y} h110 m10 0 l-12 -8 m12 8 l-12 8`} stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".65" fill="none" />
          ))}
        </g>
      );
    case "hungry":
      return (
        <g className={cls}>
          <g className="sr-rumble">
            <path d="M120 170 q8 -10 16 0 t16 0 t16 0 t16 0" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".85" />
            <path d="M130 188 q8 -10 16 0 t16 0 t16 0" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".6" />
          </g>
        </g>
      );
    default:
      return null;
  }
}

function Scene({ mission, solved }) {
  const Creature = CREATURES[mission.id];
  return (
    <svg className={`sr-scene${solved ? " solved" : ""}`} viewBox="0 0 400 260" role="img" aria-label={mission.creature}>
      <defs>
        <linearGradient id="sr-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7ee0ff" />
          <stop offset="1" stopColor="#1a7fbf" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill="url(#sr-water)" />
      <path d="M0 236 Q100 214 200 234 T400 228 V260 H0 Z" fill="#f2d49b" />
      <path d="M30 240 q-10 -50 6 -70 M36 240 q12 -40 -4 -64 M360 240 q-10 -46 6 -66" stroke="#2d936c" strokeWidth="7" fill="none" strokeLinecap="round" className="sr-kelp" />
      {mission.problem === "current" && solved && (
        <g className="sr-family">
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${24 + i * 34} ${60 + i * 28}) scale(.22)`}>
              <CREATURES.fish />
            </g>
          ))}
        </g>
      )}
      <g
        className={`sr-creature sr-creature-${mission.problem}${solved ? " solved" : ""}`}
        transform="translate(70 44) scale(1.3)"
      >
        <g className="sr-creature-body">
          <Creature />
        </g>
      </g>
      <Problem kind={mission.problem} solved={solved} />
      {solved && (
        <g>
          {SPARKLES.map(([x, y], i) => (
            <path key={i} className="sr-sparkle" style={{ animationDelay: `${i * 0.15}s` }} transform={`translate(${x} ${y})`} d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3 Z" fill="#fff6a8" />
          ))}
          {[[150, 40], [250, 36], [200, 20]].map(([x, y], i) => (
            <path key={i} className="sr-heart" style={{ animationDelay: `${i * 0.25}s` }} transform={`translate(${x} ${y})`} d="M0 6 C-14 -6 -6 -16 0 -8 C6 -16 14 -6 0 6 Z" fill="#ff6f91" />
          ))}
        </g>
      )}
    </svg>
  );
}

function Title() {
  const dispatch = useDispatch();
  const { collection } = useSelector(selectSeaRescue);
  return (
    <div className="sr-center">
      <Submarine className="sr-sub sr-sub-big" />
      <h1>Sea Rescue</h1>
      <p className="sr-big-text">Can you help the sea creatures?</p>
      <button
        className="sr-bigbtn sr-go"
        aria-label="Start"
        onClick={() => {
          playTap();
          dispatch(begin());
        }}
      >
        <PlayIcon />
        <span>Let's go!</span>
      </button>
      <button className="sr-bigbtn sr-ghost" onClick={() => dispatch(showCollection())}>
        My creatures ({collection.length}/{MISSIONS.length})
      </button>
    </div>
  );
}

function Collection() {
  const dispatch = useDispatch();
  const { collection } = useSelector(selectSeaRescue);
  return (
    <div className="sr-center">
      <h1>My creatures</h1>
      <div className="sr-collection">
        {MISSIONS.map((m) => {
          const Creature = CREATURES[m.id];
          const got = collection.includes(m.id);
          return (
            <div key={m.id} className={`sr-card${got ? " got" : ""}`}>
              <svg viewBox="-10 -10 220 160" aria-hidden="true">
                <Creature />
              </svg>
              <span>{got ? m.creature : "?"}</span>
            </div>
          );
        })}
      </div>
      <button className="sr-bigbtn sr-go" onClick={() => dispatch(backToTitle())}>
        Back
      </button>
    </div>
  );
}

function Finished() {
  const dispatch = useDispatch();
  return (
    <div className="sr-center">
      <h1>You did it!</h1>
      <p className="sr-big-text">You rescued all the sea creatures!</p>
      <div className="sr-collection sr-finished">
        {MISSIONS.map((m, i) => {
          const Creature = CREATURES[m.id];
          return (
            <div key={m.id} className="sr-card got" style={{ animationDelay: `${i * 0.15}s` }}>
              <svg viewBox="-10 -10 220 160" aria-hidden="true">
                <Creature />
              </svg>
            </div>
          );
        })}
      </div>
      <button className="sr-bigbtn sr-go" onClick={() => dispatch(begin())}>
        <PlayIcon />
        <span>Play again</span>
      </button>
      <button className="sr-bigbtn sr-ghost" onClick={() => dispatch(showCollection())}>
        My creatures
      </button>
    </div>
  );
}

function Mission() {
  const dispatch = useDispatch();
  const { index, phase, wrongTool, wrongCount } = useSelector(selectSeaRescue);
  const mission = MISSIONS[index];
  const solved = phase === "rescued";

  // Read the mission out loud when it starts, and cheer when it's solved.
  useEffect(() => {
    speak(mission.say);
    return stopSpeaking;
  }, [mission]);
  useEffect(() => {
    if (!solved) return;
    playHooray();
    speak(mission.thanks);
  }, [solved, mission]);
  useEffect(() => {
    if (wrongCount === 0) return;
    playTryAgain();
    speak("Hmm, not that one. Try another!");
  }, [wrongCount]);

  return (
    <div className="sr-mission">
      <div className="sr-dots" aria-label={`Mission ${index + 1} of ${MISSIONS.length}`}>
        {MISSIONS.map((m, i) => (
          <span key={m.id} className={i < index || (i === index && solved) ? "done" : i === index ? "now" : ""} />
        ))}
      </div>

      <Scene mission={mission} solved={solved} />

      <div className="sr-say">
        <button className="sr-speaker" aria-label="Hear it again" onClick={() => speak(solved ? mission.thanks : mission.say)}>
          <SpeakerIcon />
        </button>
        <p className="sr-big-text">{solved ? mission.thanks : mission.say}</p>
      </div>

      {solved ? (
        <button className="sr-bigbtn sr-go" onClick={() => dispatch(next())}>
          <PlayIcon />
          <span>{index + 1 === MISSIONS.length ? "All done!" : "Next mission"}</span>
        </button>
      ) : (
        <div className="sr-tools">
          {mission.choices.map((id) => (
            <button
              key={id}
              className={`sr-tool${wrongTool === id ? " wrong" : ""}`}
              aria-label={TOOLS[id].name}
              onClick={() => dispatch(chooseTool(id))}
            >
              <svg viewBox="-4 -8 72 72" aria-hidden="true">
                {TOOL_ICONS[id]}
              </svg>
              <span>{TOOLS[id].name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SeaRescue() {
  const { phase, collection } = useSelector(selectSeaRescue);
  useEffect(() => saveCollection(collection), [collection]);
  useEffect(() => stopSpeaking, []);

  return (
    <div className="sr">
      <div className="sr-top">
        <Link to="/">← All games</Link>
      </div>
      {phase === "title" && <Title />}
      {(phase === "mission" || phase === "rescued") && <Mission />}
      {phase === "finished" && <Finished />}
      {phase === "collection" && <Collection />}
    </div>
  );
}
