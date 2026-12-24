import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { loadImage } from "../../features/jigsaw/loadImage";
import {
  backToSetup,
  movePiece,
  selectJigsaw,
  start,
} from "../../features/jigsaw/jigsawSlice";
import {
  PIECE_OPTIONS,
  piecePath,
  sidesOf,
  snapsHome,
} from "../../features/jigsaw/jigsawUtils";
import { playCorrect, playWin, playWrong } from "./sounds";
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

  const choose = async (source, name) => {
    setError("");
    try {
      setImage({ ...(await loadImage(source)), name });
    } catch (e) {
      setError(e.message);
    }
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
      <h2>1. Pick a picture</h2>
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
                  onClick={() => choose(`${BASE}puzzles/${s.file}`, s.name)}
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
          <span className="jg-plus">📷</span>
          <span>Use my own picture</span>
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => e.target.files[0] && choose(e.target.files[0], "Your picture")}
          />
        </label>
      </div>
      {error && <p className="jg-error">{error}</p>}
      {image && (
        <p className="jg-chosen">
          Selected: <strong>{image.name}</strong>
          <img src={image.src} alt="Chosen picture preview" />
        </p>
      )}

      <h2>2. How many pieces?</h2>
      <div className="jg-choices">
        {PIECE_OPTIONS.map((n) => (
          <button key={n} className={n === target ? "active" : ""} onClick={() => setTarget(n)}>
            {n}
          </button>
        ))}
      </div>

      <button
        className="jg-go"
        disabled={!image}
        onClick={() => dispatch(start({ image, target }))}
      >
        Start puzzle!
      </button>
    </div>
  );
}

function Play() {
  const dispatch = useDispatch();
  const game = useSelector(selectJigsaw);
  const { phase, image, pieces, rows, cols, bw, bh, cw, ch, pad } = game;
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
    const moved = piece && Math.hypot(drag.x - piece.x, drag.y - piece.y) > 4;
    if (piece && snapsHome(piece, drag.x, drag.y, cw, ch)) {
      const isLast = pieces.every((p) => p.placed || p.id === piece.id);
      if (isLast) playWin();
      else playCorrect();
    } else if (moved) playWrong();
    dispatch(movePiece({ id: drag.id, x: drag.x, y: drag.y }));
    setDrag(null);
  };

  // Placed pieces sit underneath; loose pieces stack by last-touched; the held piece is on top.
  const ordered = [...pieces].sort(
    (a, b) => Number(b.placed) - Number(a.placed) || a.z - b.z
  );
  if (drag) ordered.sort((a, b) => Number(a.id === drag.id) - Number(b.id === drag.id));
  const placedCount = pieces.filter((p) => p.placed).length;

  return (
    <div className="jg-play">
      <div className="jg-bar">
        <span>
          🧩 {placedCount} / {pieces.length}
        </span>
        <button className="secondary" onMouseDown={() => setPeek(true)} onMouseUp={() => setPeek(false)}
          onMouseLeave={() => setPeek(false)} onTouchStart={() => setPeek(true)} onTouchEnd={() => setPeek(false)}>
          👁 Hold to peek
        </button>
        <button className="secondary" onClick={() => dispatch(backToSetup())}>
          New puzzle
        </button>
      </div>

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
              className={p.placed ? "jg-piece placed" : "jg-piece"}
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
                stroke={p.placed ? "rgba(0,0,0,.12)" : "rgba(0,0,0,.55)"}
                strokeWidth={p.placed ? 1 : 2.5}
              />
            </g>
          );
        })}
      </svg>
      <p className="jg-note">
        Drag the pieces into place. {rows} × {cols} pieces.
      </p>

      {phase === "won" && (
        <div className="jg-win">
          <h2>🎉 Puzzle complete!</h2>
          <div className="jg-choices">
            <button onClick={() => dispatch(start({ image, target: game.target }))}>
              Same picture again
            </button>
            <button className="secondary" onClick={() => dispatch(backToSetup())}>
              New puzzle
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Jigsaw() {
  const { phase } = useSelector(selectJigsaw);

  return (
    <div className="jg">
      <div className="jg-top">
        <Link to="/">← All games</Link>
        <h1>🧩 Jigsaw</h1>
      </div>
      {phase === "setup" ? <Setup /> : <Play />}
    </div>
  );
}
