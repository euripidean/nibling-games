import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { answer, next, restart, selectQuiz } from "../../features/titanicQuiz/titanicQuizSlice";
import "./TitanicQuiz.css";

const rankFor = (score, total) => {
  const pct = score / total;
  if (pct === 1) return "🏅 Captain! A perfect voyage!";
  if (pct >= 0.7) return "⚓ First Officer! Very impressive!";
  if (pct >= 0.4) return "🧭 Able Seaman! Good sailing!";
  return "🚣 Deckhand! Have another go and learn more!";
};

export default function TitanicQuiz() {
  const dispatch = useDispatch();
  const { questions, current, selected, score, finished } = useSelector(selectQuiz);
  const q = questions[current];
  const answered = selected !== null;

  return (
    <div className="tq">
      <div className="tq-wrap">
        <div className="tq-top">
          <Link to="/">← All games</Link>
          <button className="secondary" onClick={() => dispatch(restart())}>
            Restart
          </button>
        </div>
        <h1>🚢 Titanic Quiz</h1>

        {finished ? (
          <div className="tq-panel tq-result">
            <h2>
              You scored {score} / {questions.length}
            </h2>
            <p className="tq-rank">{rankFor(score, questions.length)}</p>
            <button onClick={() => dispatch(restart())}>Play again</button>
          </div>
        ) : (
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
                    onClick={() => dispatch(answer(i))}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {answered && (
              <div className="tq-fact">
                <strong>{selected === q.correct ? "✅ Correct!" : "❌ Not quite!"}</strong>{" "}
                <span>Did you know? {q.fact}</span>
                <div>
                  <button onClick={() => dispatch(next())}>
                    {current + 1 === questions.length ? "See my score" : "Next question →"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
