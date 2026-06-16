export interface Point {
  x: number;
  y: number;
}

export interface AIDecision {
  direction: Point;
  thoughts: string[];
}

const GRID_SIZE = 20;

function heuristic(a: Point, b: Point): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function pointEqual(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y;
}

function pointKey(p: Point): string {
  return `${p.x},${p.y}`;
}

const DIRECTIONS: Point[] = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
];

const DIR_NAMES: Record<string, string> = {
  "0,-1": "UP",
  "1,0": "RIGHT",
  "0,1": "DOWN",
  "-1,0": "LEFT",
};

function findPath(
  start: Point,
  goal: Point,
  obstacles: Set<string>
): Point[] | null {
  const open: { pos: Point; g: number; f: number }[] = [];
  const closed = new Set<string>();
  const cameFrom = new Map<string, Point>();

  open.push({ pos: start, g: 0, f: heuristic(start, goal) });

  while (open.length > 0) {
    open.sort((a, b) => a.f - b.f);
    const current = open.shift()!;
    const key = pointKey(current.pos);

    if (pointEqual(current.pos, goal)) {
      const path: Point[] = [];
      let node: Point | undefined = goal;
      while (node && !pointEqual(node, start)) {
        path.unshift(node);
        node = cameFrom.get(pointKey(node));
      }
      return path;
    }

    closed.add(key);

    for (const dir of DIRECTIONS) {
      const neighbor: Point = {
        x: (current.pos.x + dir.x + GRID_SIZE) % GRID_SIZE,
        y: (current.pos.y + dir.y + GRID_SIZE) % GRID_SIZE,
      };
      const nKey = pointKey(neighbor);

      if (closed.has(nKey) || obstacles.has(nKey)) continue;

      const g = current.g + 1;
      const existing = open.find((n) => pointEqual(n.pos, neighbor));

      if (!existing) {
        const h = heuristic(neighbor, goal);
        cameFrom.set(nKey, current.pos);
        open.push({ pos: neighbor, g, f: g + h });
      } else if (g < existing.g) {
        existing.g = g;
        existing.f = g + heuristic(neighbor, goal);
        cameFrom.set(nKey, current.pos);
      }
    }
  }

  return null;
}

const THEATRICAL_COMMENTS: Record<string, string[]> = {
  pathing: [
    "Scanning the grid for optimal route...",
    "Evaluating shortest path via A*...",
    "Computing trajectory to target...",
    "Mapping safe corridors through the field...",
  ],
  weaving: [
    "Threading the needle between segments...",
    "Navigating a tight squeeze here...",
    "Careful — the tail is close. Adjusting course...",
    "Weaving through a narrow gap. Precision required.",
  ],
  hunting: [
    "Food detected. Locking on...",
    "Target acquired. Adjusting heading...",
    "Closing in on the prize...",
    "Optimal approach vector calculated.",
  ],
  safe: [
    "No immediate threats detected. Proceeding...",
    "Clear path ahead. Full speed.",
    "Open field — maintaining current trajectory.",
    "Safe zone confirmed. Moving confidently.",
  ],
  fallback: [
    "No safe path to food. Switching to survival mode...",
    "Following the tail to buy time...",
    "Playing defensive — avoiding dead ends...",
    "Reassessing strategy. Tail-following for safety.",
  ],
  close: [
    "Almost there — just a few more moves...",
    "Within striking distance...",
    "Narrowing the gap...",
    "Approaching from the optimal angle...",
  ],
};

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getAIDecision(
  snake: Point[],
  food: Point
): AIDecision {
  const head = snake[0];
  const bodySet = new Set<string>();

  for (let i = 1; i < snake.length; i++) {
    bodySet.add(pointKey(snake[i]));
  }

  const distToFood = heuristic(head, food);
  const thoughts: string[] = [];

  // Try path to food
  const pathToFood = findPath(head, food, bodySet);

  if (pathToFood && pathToFood.length > 0) {
    const dir: Point = {
      x: pathToFood[0].x - head.x,
      y: pathToFood[0].y - head.y,
    };

    // Wrap around handling
    if (dir.x > 1) dir.x = -1;
    if (dir.x < -1) dir.x = 1;
    if (dir.y > 1) dir.y = -1;
    if (dir.y < -1) dir.y = 1;

    const dirName = DIR_NAMES[pointKey(dir)] || "?";

    if (distToFood <= 3) {
      thoughts.push(pickRandom(THEATRICAL_COMMENTS.close));
    } else if (pathToFood.length <= 5) {
      thoughts.push(pickRandom(THEATRICAL_COMMENTS.hunting));
    } else if (snake.length > 10) {
      thoughts.push(pickRandom(THEATRICAL_COMMENTS.weaving));
    } else {
      thoughts.push(pickRandom(THEATRICAL_COMMENTS.pathing));
    }

    thoughts.push(
      `Path found: ${pathToFood.length} steps ${dirName}`
    );
    thoughts.push(pickRandom(THEATRICAL_COMMENTS.safe));

    return { direction: dir, thoughts };
  }

  // Fallback: follow tail
  const tail = snake[snake.length - 1];
  const pathToTail = findPath(head, tail, bodySet);

  if (pathToTail && pathToTail.length > 0) {
    const dir: Point = {
      x: pathToTail[0].x - head.x,
      y: pathToTail[0].y - head.y,
    };

    if (dir.x > 1) dir.x = -1;
    if (dir.x < -1) dir.x = 1;
    if (dir.y > 1) dir.y = -1;
    if (dir.y < -1) dir.y = 1;

    thoughts.push(pickRandom(THEATRICAL_COMMENTS.fallback));
    thoughts.push("Following tail to stay alive...");

    return { direction: dir, thoughts };
  }

  // Last resort: pick any safe direction
  thoughts.push("Critical situation. Searching for any safe move...");
  thoughts.push(pickRandom(THEATRICAL_COMMENTS.fallback));

  for (const d of DIRECTIONS) {
    const next: Point = {
      x: (head.x + d.x + GRID_SIZE) % GRID_SIZE,
      y: (head.y + d.y + GRID_SIZE) % GRID_SIZE,
    };
    if (!bodySet.has(pointKey(next))) {
      thoughts.push(`Emergency move: ${DIR_NAMES[pointKey(d)]}`);
      return { direction: d, thoughts };
    }
  }

  // Completely boxed in
  thoughts.push("No safe moves available. Game over imminent.");
  return { direction: DIRECTIONS[0], thoughts };
}
