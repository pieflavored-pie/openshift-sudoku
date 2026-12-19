const SIZE = 9;
const BOX = 3;
const EMPTY = 0;

const boardEl = document.getElementById("board");
const messageEl = document.getElementById("message");
const timerEl = document.getElementById("timer");
const difficultyEl = document.getElementById("difficulty");

let solution = [];
let cells = [];
let seconds = 0;
let timerId = null;
let solved = false;

function formatTime(total) {
  const minutes = String(Math.floor(total / 60)).padStart(2, "0");
  const secs = String(total % 60).padStart(2, "0");
  return `${minutes}:${secs}`;
}

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function startTimer() {
  stopTimer();
  seconds = 0;
  solved = false;
  timerEl.textContent = formatTime(0);
  timerId = setInterval(() => {
    if (!solved) {
      seconds += 1;
      timerEl.textContent = formatTime(seconds);
    }
  }, 1000);
}

function buildBoard() {
  boardEl.innerHTML = "";
  cells = [];
  for (let row = 0; row < SIZE; row += 1) {
    const rowEl = document.createElement("div");
    rowEl.className = "row";
    const rowCells = [];
    for (let col = 0; col < SIZE; col += 1) {
      const input = document.createElement("input");
      input.className = "cell";
      input.maxLength = 1;
      input.inputMode = "numeric";
      input.autocomplete = "off";
      input.setAttribute("aria-label", `Row ${row + 1} column ${col + 1}`);
      input.addEventListener("input", onInput);
      rowEl.appendChild(input);
      rowCells.push(input);
    }
    boardEl.appendChild(rowEl);
    cells.push(rowCells);
  }
}

function readGrid() {
  return cells.map((row) => row.map((input) => Number(input.value) || EMPTY));
}

function findConflicts(grid) {
  const conflicts = new Set();

  function check(group) {
    const seen = new Map();
    for (const [row, col] of group) {
      const value = grid[row][col];
      if (!value) continue;
      if (seen.has(value)) {
        conflicts.add(`${row},${col}`);
        conflicts.add(seen.get(value));
      } else {
        seen.set(value, `${row},${col}`);
      }
    }
  }

  for (let index = 0; index < SIZE; index += 1) {
    const rowGroup = [];
    const colGroup = [];
    for (let other = 0; other < SIZE; other += 1) {
      rowGroup.push([index, other]);
      colGroup.push([other, index]);
    }
    check(rowGroup);
    check(colGroup);

    const top = Math.floor(index / BOX) * BOX;
    const left = (index % BOX) * BOX;
    const boxGroup = [];
    for (let row = 0; row < BOX; row += 1) {
      for (let col = 0; col < BOX; col += 1) {
        boxGroup.push([top + row, left + col]);
      }
    }
    check(boxGroup);
  }

  return conflicts;
}

function updateConflicts() {
  const conflicts = findConflicts(readGrid());
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      cells[row][col].classList.toggle("conflict", conflicts.has(`${row},${col}`));
    }
  }
}

function onInput(event) {
  const input = event.target;
  input.value = input.value.replace(/[^1-9]/g, "").slice(-1);
  input.classList.remove("wrong");
  if (messageEl.textContent.startsWith("Solved")) {
    messageEl.textContent = "";
  }
  updateConflicts();
}

function render(puzzle) {
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      const input = cells[row][col];
      const value = puzzle[row][col];
      input.value = value ? String(value) : "";
      input.readOnly = Boolean(value);
      input.classList.toggle("given", Boolean(value));
      input.classList.remove("conflict", "wrong");
    }
  }
  updateConflicts();
}

async function newGame() {
  messageEl.textContent = "Loading...";
  try {
    const response = await fetch(
      `/api/puzzle?difficulty=${encodeURIComponent(difficultyEl.value)}`,
    );
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    solution = data.solution;
    render(data.puzzle);
    startTimer();
    messageEl.textContent = "";
  } catch (error) {
    messageEl.textContent = `Could not load puzzle (${error.message}).`;
  }
}

function check() {
  if (!solution.length) return;

  let filled = 0;
  let wrong = 0;
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      const input = cells[row][col];
      input.classList.remove("wrong");
      if (!input.value) continue;
      filled += 1;
      if (Number(input.value) !== solution[row][col]) {
        input.classList.add("wrong");
        wrong += 1;
      }
    }
  }

  if (wrong === 0 && filled === SIZE * SIZE) {
    solved = true;
    messageEl.textContent = `Solved! Time: ${formatTime(seconds)}`;
  } else if (wrong > 0) {
    messageEl.textContent = `${wrong} wrong cell${wrong === 1 ? "" : "s"} highlighted.`;
  } else {
    messageEl.textContent = "No mistakes so far.";
  }
}

function reset() {
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      const input = cells[row][col];
      if (!input.readOnly) {
        input.value = "";
      }
      input.classList.remove("conflict", "wrong");
    }
  }
  messageEl.textContent = "";
  startTimer();
}

document.getElementById("new-game").addEventListener("click", newGame);
document.getElementById("check").addEventListener("click", check);
document.getElementById("reset").addEventListener("click", reset);

buildBoard();
newGame();
