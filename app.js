const boardEl = document.getElementById("board");
const newGameBtn = document.getElementById("new-game");
const checkBtn = document.getElementById("check");
const hintBtn = document.getElementById("hint");
const eraseBtn = document.getElementById("erase");
const numpadEl = document.getElementById("numpad");
const difficultyEl = document.getElementById("difficulty");
const timerEl = document.getElementById("timer");
const notesToggle = document.getElementById("notes-toggle");
const undoBtn = document.getElementById("undo");

let board = [];
let solution = [];
let fixed = [];
let notes = [];
let selected = null;
let difficulty = difficultyEl.value;
let notesMode = false;
let history = [];
let timerInterval = null;
let seconds = 0;
let gameWon = false;

const STORAGE_KEY = "nina-sudoku-state";

async function newBoard() {
  const { puzzle, solution: sol } = await NinaAPI.newGame(difficulty);
  board = puzzle.map(row => row.slice());
  solution = sol;
  fixed = puzzle.map(row => row.map(v => v !== 0));
  notes = Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => new Set()));
  selected = null;
  history = [];
  gameWon = false;
  resetTimer();
  render();
  saveState();
}

function render() {
  boardEl.innerHTML = "";
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.r = r;
      cell.dataset.c = c;

      if (c % 3 === 2 && c !== 8) cell.classList.add("thick-right");
      if (r % 3 === 2 && r !== 8) cell.classList.add("thick-bottom");

      if (fixed[r][c]) cell.classList.add("fixed");
      else cell.classList.add("editable");
      if (selected && selected.r === r && selected.c === c) cell.classList.add("selected");
      if (board[r][c] !== 0) {
        cell.textContent = board[r][c];
      } else if (notes[r][c].size > 0) {
        cell.classList.add("notes");
        for (let n = 1; n <= 9; n++) {
          const s = document.createElement("span");
          s.textContent = notes[r][c].has(n) ? n : "";
          cell.appendChild(s);
        }
      }
      if (gameWon) cell.classList.add("win");
      cell.addEventListener("click", () => selectCell(r, c));
      boardEl.appendChild(cell);
    }
  }
}

function selectCell(r, c) {
  if (fixed[r][c]) return;
  selected = { r, c };
  render();
}

function pushHistory() {
  history.push({
    board: board.map(row => row.slice()),
    notes: notes.map(row => row.map(set => new Set(set)))
  });
  if (history.length > 200) history.shift();
}

function setNumber(n) {
  if (!selected || gameWon) return;
  const { r, c } = selected;
  pushHistory();
  if (notesMode) {
    if (board[r][c] !== 0) board[r][c] = 0;
    if (notes[r][c].has(n)) notes[r][c].delete(n);
    else notes[r][c].add(n);
  } else {
    board[r][c] = n;
    notes[r][c].clear();
  }
  render();
  saveState();
  checkWin();
}

function clearCell() {
  if (!selected || gameWon) return;
  const { r, c } = selected;
  pushHistory();
  board[r][c] = 0;
  notes[r][c].clear();
  render();
  saveState();
}

function undo() {
  if (history.length === 0 || gameWon) return;
  const prev = history.pop();
  board = prev.board;
  notes = prev.notes;
  render();
  saveState();
}

async function checkBoard() {
  const { conflicts } = await NinaAPI.check(board);
  render();
  conflicts.forEach(([r, c]) => {
    const idx = r * 9 + c;
    boardEl.children[idx].classList.add("error");
  });
}

async function hint() {
  if (gameWon) return;
  const h = await NinaAPI.hint(board, solution);
  if (!h || h.hint === null) return;
  pushHistory();
  board[h.r][h.c] = h.value;
  notes[h.r][h.c].clear();
  render();
  saveState();
  checkWin();
}

function checkWin() {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] !== solution[r][c]) return;
    }
  }
  gameWon = true;
  stopTimer();
  render();
  saveState();
}

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function startTimer() {
  stopTimer();
  timerInterval = setInterval(() => {
    seconds++;
    timerEl.textContent = formatTime(seconds);
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function resetTimer() {
  stopTimer();
  seconds = 0;
  timerEl.textContent = "00:00";
  startTimer();
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      board,
      solution,
      fixed,
      notes: notes.map(row => row.map(set => Array.from(set))),
      difficulty,
      seconds,
      gameWon
    }));
  } catch (e) { }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data.board || !data.solution) return false;
    board = data.board;
    solution = data.solution;
    fixed = data.fixed;
    notes = data.notes.map(row => row.map(arr => new Set(arr)));
    difficulty = data.difficulty || "medium";
    difficultyEl.value = difficulty;
    seconds = data.seconds || 0;
    gameWon = !!data.gameWon;
    timerEl.textContent = formatTime(seconds);
    history = [];
    render();
    if (!gameWon) startTimer();
    return true;
  } catch (e) {
    return false;
  }
}

for (let n = 1; n <= 9; n++) {
  const b = document.createElement("button");
  b.className = "num-btn";
  b.textContent = n;
  b.addEventListener("click", () => setNumber(n));
  numpadEl.appendChild(b);
}

document.addEventListener("keydown", (e) => {
  if (e.key >= "1" && e.key <= "9") setNumber(Number(e.key));
  else if (e.key === "Backspace" || e.key === "Delete") clearCell();
  else if (e.key === "z" && (e.ctrlKey || e.metaKey)) undo();
});

newGameBtn.addEventListener("click", newBoard);
checkBtn.addEventListener("click", checkBoard);
hintBtn.addEventListener("click", hint);
eraseBtn.addEventListener("click", clearCell);
undoBtn.addEventListener("click", undo);
notesToggle.addEventListener("click", () => {
  notesMode = !notesMode;
  notesToggle.textContent = notesMode ? "Notes: On" : "Notes: Off";
});
difficultyEl.addEventListener("change", () => {
  difficulty = difficultyEl.value;
  newBoard();
});

if (!loadState()) {
  newBoard();
}