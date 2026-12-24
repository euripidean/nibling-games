import { useDispatch, useSelector, useStore } from "react-redux";
import AllGamesLink from "../AllGamesLink/AllGamesLink";
import GameResult from "../GameResult/GameResult";
import { answer, next, restart, selectQuiz } from "../../features/titanicQuiz/titanicQuizSlice";
import TitanicScene from "../Titanic/TitanicScene";
import TitanicShip from "../Titanic/TitanicShip";
import { outcomeFor } from "../../features/titanicQuiz/outcome";
import { playCorrect, playGem, playWin, playWrong } from "../../utils/sounds";
import "./TitanicQuiz.css";

export function dispatchQuizWithSounds(store, action) {
  const previous = selectQuiz(store.getState());
  store.dispatch(action);
  const current = selectQuiz(store.getState());
  if (previous.selected === null && current.selected !== null) {
    if (current.score > previous.score) playCorrect();
    else playWrong();
  } else if (!previous.finished && current.finished) {
    if (current.score === current.questions.length) playWin();
    else playGem();
  }
}

const rankFor = (score, total) => {
  const pct = score / total;
  if (pct === 1) return "Captain! A perfect voyage!";
  if (pct >= 0.7) return "First Officer! Very impressive!";
  if (pct >= 0.4) return "Able Seaman! Good sailing!";
  return "Deckhand! Have another go and learn more!";
};

const BURSTS = [
  { x: 18, y: 30, color: "#ffd23f", delay: 0 },
  { x: 50, y: 12, color: "#ff6f91", delay: 0.5 },
  { x: 82, y: 34, color: "#7ee0ff", delay: 1 },
  { x: 34, y: 55, color: "#9dff8a", delay: 1.5 },
  { x: 68, y: 58, color: "#ffffff", delay: 2 },
];

function Fireworks() {
  return (
    <div className="tq-fireworks">
      {BURSTS.map((b, i) => (
        <svg key={i} className="tq-burst" viewBox="-50 -50 100 100" style={{ left: `${b.x}%`, top: `${b.y}%`, animationDelay: `${b.delay}s` }}>
          {Array.from({ length: 12 }, (_, k) => (
            <line key={k} x1="0" y1="-14" x2="0" y2="-38" stroke={b.color} strokeWidth="4" strokeLinecap="round" transform={`rotate(${k * 30})`} />
          ))}
        </svg>
      ))}
    </div>
  );
}

const Iceberg = () => (
  <svg className="tq-voyage-berg" viewBox="0 0 160 110">
    <path d="M0 110 L22 62 L40 70 L64 18 L84 48 L100 36 L132 82 L160 110 Z" fill="#dff4ff" />
  </svg>
);

const BUILDINGS = [
  [0, 70, 26], [24, 50, 22], [100, 64, 26], [124, 44, 24], [148, 76, 22], [168, 56, 32],
];

// New York skyline with the Statue of Liberty standing in front.
const NewYork = () => (
  <div className="tq-city">
    <svg className="tq-skyline" viewBox="0 0 200 140">
      <defs>
        <pattern id="tq-win" width="6" height="8" patternUnits="userSpaceOnUse">
          <rect x="1.5" y="2" width="2.5" height="3.5" fill="#ffd96b" />
        </pattern>
      </defs>
      <g fill="#243a6e">
        {BUILDINGS.map(([x, y, w]) => (
          <rect key={x} x={x} y={y} width={w} height={140 - y} />
        ))}
        <rect x="62" y="60" width="32" height="80" />
        <rect x="68" y="40" width="20" height="22" />
        <rect x="74" y="26" width="8" height="16" />
        <rect x="77.2" y="6" width="1.6" height="22" />
      </g>
      <g fill="url(#tq-win)" opacity=".85">
        {BUILDINGS.map(([x, y, w]) => (
          <rect key={x} x={x} y={y + 4} width={w} height={136 - y - 4} />
        ))}
        <rect x="62" y="64" width="32" height="76" />
        <rect x="68" y="44" width="20" height="18" />
      </g>
    </svg>
    <svg className="tq-liberty" viewBox="0 -8 64 148">
      <rect x="10" y="104" width="44" height="6" fill="#c9c9d4" />
      <rect x="14" y="110" width="36" height="30" fill="#b3b3c0" />
      <path d="M22 104 L26 56 L38 56 L42 104 Z" fill="#4fa58f" />
      <path d="M29 62 L28 102 M35 62 L36 102" stroke="#3a8a76" strokeWidth="1.5" />
      <path d="M38 60 L47 38 L50 16" stroke="#4fa58f" strokeWidth="6" strokeLinecap="round" fill="none" />
      <rect x="46.5" y="9" width="6" height="9" fill="#ffd23f" />
      <path d="M49.5 -6 Q56 3 49.5 9 Q43 3 49.5 -6 Z" fill="#ffb300" className="tq-flame" />
      <path d="M26 62 L20 74" stroke="#4fa58f" strokeWidth="5" strokeLinecap="round" />
      <rect x="13" y="68" width="10" height="14" rx="1.5" fill="#3a8a76" transform="rotate(-12 18 75)" />
      <circle cx="32" cy="48" r="7" fill="#4fa58f" />
      {[-60, -40, -20, 0, 20, 40, 60].map((a) => (
        <line key={a} x1="32" y1="42" x2="32" y2="30" stroke="#4fa58f" strokeWidth="3" strokeLinecap="round" transform={`rotate(${a} 32 48)`} />
      ))}
    </svg>
  </div>
);

export default function TitanicQuiz() {
  const dispatch = useDispatch();
  const store = useStore();
  const { questions, current, selected, score, finished } = useSelector(selectQuiz);
  const q = questions[current];
  const answered = selected !== null;
  const ending = finished ? outcomeFor(score, questions.length) : null;
  const voyage = (
    <div className={`tq-voyage${ending ? ` end-${ending}` : ""}`} aria-hidden="true">
      <TitanicShip
        className="tq-voyage-ship"
        smoke={ending !== "sink"}
        style={{ left: `${(ending === "liberty" ? 0.55 * 100 : (finished ? questions.length : current) / questions.length * 80)}%` }}
      />
      <div className="tq-voyage-sea" />
      {ending === "liberty" ? <NewYork /> : <Iceberg />}
      {ending === "melt" && <div className="tq-puddle" />}
      {ending === "liberty" && <Fireworks />}
    </div>
  );

  return (
    <div className="tq">
      <TitanicScene sailing={false} />
      <div className="tq-top">
        <AllGamesLink />
        <button className="secondary" onClick={() => dispatch(restart())}>
          Restart
        </button>
      </div>
      <div className="tq-wrap">
        <h1>RMS Titanic Quiz</h1>
        {finished ? (
          <GameResult label="Quiz complete">
            <div className="tq-finish">
              {voyage}
              <div className="tq-panel tq-result">
                <h2>You scored {score} / {questions.length}</h2>
                <p className="tq-rank">{rankFor(score, questions.length)}</p>
                <button onClick={() => dispatch(restart())}>Play again</button>
              </div>
            </div>
          </GameResult>
        ) : (
          <>
            {voyage}
            <div className="tq-panel">
              <div className="tq-progress">
                Question {current + 1} of {questions.length} · Score {score}
              </div>
              <h2>{q.text}</h2>
              <div className="tq-options">
                {q.options.map((opt, i) => {
                  let state = "";
                  if (answered && i === q.correct) state = " correct";
                  else if (answered && i === selected) state = " wrong";
                  return (
                    <button
                      key={opt}
                      className={`tq-option${state}`}
                      disabled={answered}
                      onClick={() => dispatchQuizWithSounds(store, answer(i))}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {answered && (
                <div className="tq-fact">
                  <strong className={selected === q.correct ? "tq-yes" : "tq-no"}>
                    {selected === q.correct ? "Correct!" : "Not quite!"}
                  </strong>{" "}
                  <span>
                    <em>From the captain's log:</em> {q.fact}
                  </span>
                  <div>
                    <button onClick={() => dispatchQuizWithSounds(store, next())}>
                      {current + 1 === questions.length ? "See my score" : "Next question →"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
