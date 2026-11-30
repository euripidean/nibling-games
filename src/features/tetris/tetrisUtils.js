export const ROWS = 18;
export const COLS = 10;
export const SPAWN_X = 3;
export const SPAWN_Y = -4;

export const random = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

export const gridDefault = () =>
  Array.from({ length: ROWS }, () => Array(COLS).fill(0));

// Block shapes and their rotations. Index 0 is "none"; 1-7 are I, T, L, J, Z, S, O.
export const shapes = [
  [
    [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  ],
  // I
  [
    [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
    ],
  ],
  // T
  [
    [
      [0, 0, 0, 0],
      [1, 1, 1, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 1, 0, 0],
      [1, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 1, 0, 0],
      [1, 1, 1, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 1, 0, 0],
      [0, 1, 1, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0],
    ],
  ],
  // L
  [
    [
      [0, 0, 0, 0],
      [1, 1, 1, 0],
      [1, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [1, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 0, 1, 0],
      [1, 1, 1, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 1, 0],
      [0, 0, 0, 0],
    ],
  ],
  // J
  [
    [
      [1, 0, 0, 0],
      [1, 1, 1, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 1, 1, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 0, 0, 0],
      [1, 1, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [1, 1, 0, 0],
      [0, 0, 0, 0],
    ],
  ],
  // Z
  [
    [
      [0, 0, 0, 0],
      [1, 1, 0, 0],
      [0, 1, 1, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 0, 1, 0],
      [0, 1, 1, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0],
    ],
  ],
  // S
  [
    [
      [0, 0, 0, 0],
      [0, 1, 1, 0],
      [1, 1, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 1, 0, 0],
      [0, 1, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 0],
    ],
  ],
  // O
  [
    [
      [0, 1, 1, 0],
      [0, 1, 1, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  ],
];

export const randomShape = () => random(1, shapes.length - 1);

export const defaultState = (shape = randomShape(), nextShape = randomShape()) => ({
  grid: gridDefault(),
  shape,
  rotation: 0,
  x: SPAWN_X,
  y: SPAWN_Y,
  nextShape,
  isRunning: true,
  score: 0,
  speed: 1000,
  gameOver: false,
});

// Returns a new grid with the block locked in, and whether any part of it
// stuck out above the top (which ends the game). Does not mutate `grid`.
export const addBlockToGrid = (shape, grid, x, y, rotation) => {
  const block = shapes[shape][rotation];
  const newGrid = grid.map((row) => [...row]);
  let gameOver = false;
  for (let row = 0; row < block.length; row++) {
    for (let col = 0; col < block[row].length; col++) {
      if (block[row][col]) {
        if (row + y < 0) gameOver = true;
        else newGrid[row + y][col + x] = shape;
      }
    }
  }
  return { newGrid, gameOver };
};

const POINTS = [0, 40, 100, 300, 1200];

// Removes full rows. Returns the new grid and the points earned.
export const clearRows = (grid) => {
  const kept = grid.filter((row) => row.some((cell) => cell === 0));
  const cleared = grid.length - kept.length;
  const newGrid = [...Array.from({ length: cleared }, () => Array(COLS).fill(0)), ...kept];
  return { newGrid, points: POINTS[cleared] };
};

export const nextRotation = (shape, rotation) => (rotation + 1) % shapes[shape].length;

export const canMoveTo = (shape, grid, x, y, rotation) => {
  const block = shapes[shape][rotation];
  for (let row = 0; row < block.length; row++) {
    for (let col = 0; col < block[row].length; col++) {
      if (block[row][col] === 0) continue;
      const gridX = col + x;
      const gridY = row + y;
      // Walls apply even while the piece is still above the board.
      if (gridX < 0 || gridX >= COLS) return false;
      if (gridY < 0) continue;
      const gridRow = grid[gridY];
      if (!gridRow || gridRow[gridX] !== 0) return false;
    }
  }
  return true;
};
