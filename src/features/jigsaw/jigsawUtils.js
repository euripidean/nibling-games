export const BOARD_W = 1000; // board width in SVG units; height follows the picture
export const PIECE_OPTIONS = [6, 12, 24, 48, 96];
export const SNAP = 0.3; // snap when within 30% of a piece's size of its home

// Is a piece dropped at (x, y) close enough to its home spot to click into place?
export const snapsHome = (piece, x, y, cw, ch) =>
  Math.hypot(x - piece.col * cw, y - piece.row * ch) <= SNAP * Math.min(cw, ch);

export function dropFeedback(game, piece, x, y) {
  const { bw, bh, cw, ch, pieces } = game;
  if (snapsHome(piece, x, y, cw, ch)) {
    return pieces.every((other) => other.placed || other.id === piece.id) ? "win" : "correct";
  }
  const moved = Math.hypot(x - piece.x, y - piece.y) > 4;
  const centerX = x + cw / 2;
  const centerY = y + ch / 2;
  return moved && centerX >= 0 && centerX < bw && centerY >= 0 && centerY < bh ? "wrong" : null;
}

// Picks rows x cols so pieces are roughly square and the total is close to `target`.
export function gridFor(target, aspect) {
  const cols = Math.max(2, Math.round(Math.sqrt(target * aspect)));
  const rows = Math.max(2, Math.round(target / cols));
  return { rows, cols };
}

// Builds a new puzzle. All randomness is injected so it can be tested.
export function createPuzzle({ width, height, target }, random = Math.random) {
  const { rows, cols } = gridFor(target, width / height);
  const bw = BOARD_W;
  const bh = (BOARD_W * height) / width;
  const cw = bw / cols;
  const ch = bh / rows;
  const sign = () => (random() < 0.5 ? 1 : -1);

  // vEdges[r][c]: the edge between (r,c) and (r,c+1). hEdges[r][c]: between (r,c) and (r+1,c).
  // +1 means a tab sticks out of the left/upper piece, -1 means it sticks out of the other one.
  const vEdges = Array.from({ length: rows }, () => Array.from({ length: cols - 1 }, sign));
  const hEdges = Array.from({ length: rows - 1 }, () => Array.from({ length: cols }, sign));

  const pad = Math.max(0.25 * bw, 1.3 * Math.max(cw, ch));
  const scatter = () => {
    const side = Math.floor(random() * 4);
    if (side === 0) return { x: -pad + random() * (bw + 2 * pad - cw), y: -pad + random() * (pad - ch) };
    if (side === 1) return { x: -pad + random() * (bw + 2 * pad - cw), y: bh + random() * (pad - ch) };
    if (side === 2) return { x: -pad + random() * (pad - cw), y: random() * (bh - ch) };
    return { x: bw + random() * (pad - cw), y: random() * (bh - ch) };
  };

  const pieces = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const id = row * cols + col;
      pieces.push({ id, row, col, ...scatter(), placed: false, z: id });
    }
  }
  return { rows, cols, bw, bh, cw, ch, pad, vEdges, hEdges, pieces };
}

// Which way each side of a piece bulges: 1 = tab, -1 = blank, 0 = flat border.
export function sidesOf({ rows, cols, vEdges, hEdges }, row, col) {
  return {
    top: row === 0 ? 0 : -hEdges[row - 1][col],
    right: col === cols - 1 ? 0 : vEdges[row][col],
    bottom: row === rows - 1 ? 0 : hEdges[row][col],
    left: col === 0 ? 0 : -vEdges[row][col - 1],
  };
}

const f = (n) => Math.round(n * 100) / 100;

// One edge of a piece as SVG path commands, from p0 to p1. `out` is the outward
// normal for that side. `s` flips the knob in or out (0 = straight line).
function edge(p0, p1, out, s) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const L = Math.hypot(dx, dy);
  const d = [dx / L, dy / L];
  const pt = (t, n) =>
    `${f(p0[0] + L * (t * d[0] + s * n * out[0]))} ${f(p0[1] + L * (t * d[1] + s * n * out[1]))}`;
  if (s === 0) return `L ${f(p1[0])} ${f(p1[1])}`;
  return [
    `L ${pt(0.35, 0)}`,
    `C ${pt(0.4, 0)} ${pt(0.42, 0.06)} ${pt(0.38, 0.1)}`,
    `C ${pt(0.3, 0.2)} ${pt(0.4, 0.28)} ${pt(0.5, 0.28)}`,
    `C ${pt(0.6, 0.28)} ${pt(0.7, 0.2)} ${pt(0.62, 0.1)}`,
    `C ${pt(0.58, 0.06)} ${pt(0.6, 0)} ${pt(0.65, 0)}`,
    `L ${f(p1[0])} ${f(p1[1])}`,
  ].join(" ");
}

// Outline of a piece in its own coordinates (top-left of the cell is 0,0).
export function piecePath(cw, ch, sides) {
  return [
    "M 0 0",
    edge([0, 0], [cw, 0], [0, -1], sides.top),
    edge([cw, 0], [cw, ch], [1, 0], sides.right),
    edge([cw, ch], [0, ch], [0, 1], sides.bottom),
    edge([0, ch], [0, 0], [-1, 0], sides.left),
    "Z",
  ].join(" ");
}
