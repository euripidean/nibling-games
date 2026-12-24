import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import AllGamesLink from "../AllGamesLink/AllGamesLink";
import GameResult from "../GameResult/GameResult";
import { loadImage } from "../../features/jigsaw/loadImage";
import {
  backToSetup,
  movePiece,
  selectJigsaw,
  start,
  useHint,
} from "../../features/jigsaw/jigsawSlice";
import {
  PIECE_OPTIONS,
  dropFeedback,
  piecePath,
  sidesOf,
} from "../../features/jigsaw/jigsawUtils";
import { playCorrect, playWin, playWrong } from "../../utils/sounds";
import "./Jigsaw.css";

const BASE = import.meta.env.BASE_URL;
const PICTURE_GROUPS = [
  { id: "created", label: "Created pictures" },
  { id: "downloaded", label: "Downloaded pictures" },
];

function Setup() {
  const dispatch = useDispatch();
  const { target: lastTarget } = useSelector(selectJigsaw);
  const [samples, setSamples] = useState([]);
  const [image, setImage] = useState(null); // { src, width, height, name }
  const [error, setError] = useState("");
  const [target, setTarget] = useState(lastTarget);
  const [loading, setLoading] = useState(false);
  const dialogRef = useRef(null);
  const selectedRef = useRef(null);
  const pictureRef = useRef(null);

  const choose = async (source, name, trigger) => {
    pictureRef.current = trigger;
    setError("");
    setLoading(true);
    try {
      setImage({ ...(await loadImage(source)), name });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useLayoutEffect(() => {
    if (!image) return undefined;
    const dialog = dialogRef.current;
    dialog.showModal();
    selectedRef.current?.focus();
    return () => dialog.close();
  }, [image]);

  const closeDialog = () => {
    dialogRef.current.close();
    setImage(null);
    pictureRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    fetch(`${BASE}puzzles/index.json`)
      .then((r) => {
        if (!r.ok) throw new Error("Could not load pictures");
        return r.json();
      })
      .then((pictures) => {
        if (!Array.isArray(pictures) || pictures.some((picture) =>
          !picture || typeof picture.name !== "string" || typeof picture.file !== "string" ||
          !PICTURE_GROUPS.some((group) => group.id === (picture.group ?? "created"))
        )) throw new Error("Invalid picture list");
        setSamples(pictures);
      })
      .catch(() => setError("Could not load the starter pictures. Please refresh and try again."));
  }, []);

  return (
    <div className="jg-setup">
      {PICTURE_GROUPS.map((group) => {
        const pictures = samples.filter((picture) => (picture.group ?? "created") === group.id);
        if (!pictures.length) return null;
        return (
          <section key={group.id} className="jg-picture-group" aria-label={group.label}>
            <div className="jg-samples">
              {pictures.map((s) => (
                <button
                  key={s.file}
                  className="jg-sample"
                  disabled={loading}
                  onClick={(event) => choose(`${BASE}puzzles/${s.file}`, s.name, event.currentTarget)}
                >
                  <img src={`${BASE}puzzles/${s.file}`} alt="" />
                  <span>{s.name}</span>
                </button>
              ))}
            </div>
          </section>
        );
      })}
      <div className="jg-samples jg-own-picture">
        <label className="jg-sample jg-upload">
          <span>Use my own picture</span>
          <input
            type="file"
            accept="image/*"
            className="jg-upload-input"
            disabled={loading}
            onChange={(e) => {
              const file = e.target.files[0];
              e.target.value = "";
              if (file) choose(file, "Your picture", e.currentTarget);
            }}
          />
        </label>
      </div>
      {loading && <p role="status">Opening picture...</p>}
      {error && <p className="jg-error" role="alert">{error}</p>}
      {image && (
        <dialog
          ref={dialogRef}
          className="jg-dialog"
          aria-labelledby="jg-dialog-title"
          aria-modal="true"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              closeDialog();
            }
          }}
          onCancel={(event) => {
            event.preventDefault();
            closeDialog();
          }}
        >
          <h2 id="jg-dialog-title">How many pieces?</h2>
          <p className="jg-chosen">
            <strong>{image.name}</strong>
            <img src={image.src} alt="" />
          </p>
          <div className="jg-choices" role="group" aria-label="Number of pieces">
            {PIECE_OPTIONS.map((n) => (
              <button
                key={n}
                type="button"
                className={n === target ? "active" : ""}
                aria-pressed={n === target}
                ref={n === target ? selectedRef : null}
                onClick={() => setTarget(n)}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="jg-dialog-actions">
            <button type="button" className="jg-go" onClick={() => dispatch(start({ image, target }))}>
              Start puzzle!
            </button>
            <button type="button" className="secondary" onClick={closeDialog}>
              Choose another picture
            </button>
          </div>
        </dialog>
      )}
    </div>
  );
}

function Play() {
  const dispatch = useDispatch();
  const game = useSelector(selectJigsaw);
  const { phase, image, pieces, rows, cols, bw, bh, cw, ch, pad, target, hintsRemaining, hintedPieceId } = game;
  const svgRef = useRef(null);
  const [drag, setDrag] = useState(null); // { id, dx, dy, x, y } while a piece is held
  const [peek, setPeek] = useState(false);

  const toBoard = (e) => {
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };

  const onDown = (e, piece) => {
    if (piece.placed || phase !== "playing") return;
    const p = toBoard(e);
    svgRef.current.setPointerCapture(e.pointerId);
    setDrag({ id: piece.id, dx: p.x - piece.x, dy: p.y - piece.y, x: piece.x, y: piece.y });
  };
  const onMove = (e) => {
    if (!drag) return;
    const p = toBoard(e);
    setDrag({
      ...drag,
      x: Math.max(-pad, Math.min(bw + pad - cw, p.x - drag.dx)),
      y: Math.max(-pad, Math.min(bh + pad - ch, p.y - drag.dy)),
    });
  };
  const onUp = () => {
    if (!drag) return;
    const piece = pieces.find((p) => p.id === drag.id);
    const feedback = piece && dropFeedback(game, piece, drag.x, drag.y);
    if (feedback === "win") playWin();
    else if (feedback === "correct") playCorrect();
    else if (feedback === "wrong") playWrong();
    dispatch(movePiece({ id: drag.id, x: drag.x, y: drag.y }));
    setDrag(null);
  };

  // Placed pieces sit underneath; loose pieces stack by last-touched; the held piece is on top.
  const ordered = [...pieces].sort(
    (a, b) => Number(b.placed) - Number(a.placed) || a.z - b.z
  );
  const hintedPiece = pieces.find((piece) => piece.id === hintedPieceId && !piece.placed);
  if (hintedPiece) ordered.sort((a, b) => Number(a.id === hintedPieceId) - Number(b.id === hintedPieceId));
  if (drag) ordered.sort((a, b) => Number(a.id === drag.id) - Number(b.id === drag.id));
  const placedCount = pieces.filter((p) => p.placed).length;

  return (
    <div className="jg-play">
      <div className="jg-bar">
        <span>
          Pieces: {placedCount} / {pieces.length}
        </span>
        <button className="secondary" onMouseDown={() => setPeek(true)} onMouseUp={() => setPeek(false)}
          onMouseLeave={() => setPeek(false)} onTouchStart={() => setPeek(true)} onTouchEnd={() => setPeek(false)}>
          Hold to peek
        </button>
        {target >= 24 && (
          <button type="button" className="jg-hint-button" onClick={() => dispatch(useHint())}
            disabled={phase !== "playing" || hintsRemaining === 0 || !pieces.some((piece) => !piece.placed && piece.id !== hintedPieceId)}>
            Hint ({hintsRemaining} left)
          </button>
        )}
        <button className="secondary" onClick={() => dispatch(backToSetup())}>
          New puzzle
        </button>
      </div>
      {hintedPiece && <p className="jg-hint-note" role="status">Match the gold piece to its gold outline.</p>}

      <svg
        ref={svgRef}
        className="jg-svg"
        viewBox={`${-pad} ${-pad} ${bw + 2 * pad} ${bh + 2 * pad}`}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <defs>
          {pieces.map((p) => (
            <clipPath key={p.id} id={`jg-clip-${p.id}`}>
              <path d={piecePath(cw, ch, sidesOf(game, p.row, p.col))} />
            </clipPath>
          ))}
        </defs>
        <rect x={0} y={0} width={bw} height={bh} fill="#fff" stroke="#555" strokeDasharray="8 6" strokeWidth={3} />
        <image
          href={image.src}
          width={bw}
          height={bh}
          preserveAspectRatio="none"
          opacity={peek ? 0.9 : 0.12}
        />
        {ordered.map((p) => {
          const held = drag && drag.id === p.id;
          const x = held ? drag.x : p.x;
          const y = held ? drag.y : p.y;
          const d = piecePath(cw, ch, sidesOf(game, p.row, p.col));
          return (
            <g
              key={p.id}
              transform={`translate(${x} ${y})`}
              className={`jg-piece${p.placed ? " placed" : ""}${p.id === hintedPieceId ? " jg-piece-hinted" : ""}`}
              onPointerDown={(e) => onDown(e, p)}
            >
              <g clipPath={`url(#jg-clip-${p.id})`}>
                <image
                  href={image.src}
                  x={-p.col * cw}
                  y={-p.row * ch}
                  width={bw}
                  height={bh}
                  preserveAspectRatio="none"
                />
              </g>
              <path
                d={d}
                fill="transparent"
                stroke={p.id === hintedPieceId ? "#d96a00" : p.placed ? "rgba(0,0,0,.12)" : "rgba(0,0,0,.55)"}
                strokeWidth={p.id === hintedPieceId ? 7 : p.placed ? 1 : 2.5}
              />
            </g>
          );
        })}
        {hintedPiece && (
          <path
            className="jg-hint-slot"
            transform={`translate(${hintedPiece.col * cw} ${hintedPiece.row * ch})`}
            d={piecePath(cw, ch, sidesOf(game, hintedPiece.row, hintedPiece.col))}
            fill="#ffd166"
            fillOpacity=".35"
            stroke="#d96a00"
            strokeWidth="6"
            strokeDasharray="12 7"
            pointerEvents="none"
            aria-hidden="true"
          />
        )}
      </svg>
      <p className="jg-note">{rows} × {cols} pieces.</p>

      {phase === "won" && (
        <GameResult label="Puzzle complete">
          <div className="jg-win">
            <h2>Puzzle complete!</h2>
            <div className="jg-choices">
              <button onClick={() => dispatch(start({ image, target: game.target }))}>
                Same picture again
              </button>
              <button className="secondary" onClick={() => dispatch(backToSetup())}>
                New puzzle
              </button>
            </div>
          </div>
        </GameResult>
      )}
    </div>
  );
}

export default function Jigsaw() {
  const { phase } = useSelector(selectJigsaw);

  return (
    <div className={`jg${phase === "won" ? " jg-won" : ""}`}>
      <div className="jg-top">
        <AllGamesLink />
        <h1>Jigsaw</h1>
      </div>
      {phase === "setup" ? <Setup /> : <Play />}
    </div>
  );
}
