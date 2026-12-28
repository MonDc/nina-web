const boardEl = document.getElementById("board");
const newGameBtn = document.getElementById("new-game");
const checkBtn = document.getElementById("check");
const hintBtn = document.getElementById("hint");

let board = [];
let solution = [];
let fixed = [];
let selected = null;
let difficulty = "medium";

function newBoard() {
  const { puzzle, solution: sol } = NinaEngine.generatePuzzle(difficulty);
  board = puzzle.map(row => row.slice());
  solution = sol;
  fixed = puzzle.map(row => row.map(v => v !== 0));
  selected = null;
  render();
}

function render() {
  boardEl.innerHTML = "";
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.r = r;
      cell.dataset.c = c;
      if (fixed[r][c]) cell.classList.add("fixed");
      else cell.classList.add("editable");
      if (selected && selected.r === r && selected.c === c) cell.classList.add("selected");
      cell.textContent = board[r][c] === 0 ? "" : board[r][c];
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

function setNumber(n) {
  if (!selected) return;
  board[selected.r][selected.c] = n;
  render();
}

function clearCell() {
  if (!selected) return;
  board[selected.r][selected.c] = 0;
  render();
}

function checkBoard() {
  const { conflicts } = NinaEngine.validate(board);
  render();
  conflicts.forEach(([r, c]) => {
    const idx = r * 9 + c;
    boardEl.children[idx].classList.add("error");
  });
}

function hint() {
  const h = NinaEngine.getHint(board, solution);
  if (!h) return;
  board[h.r][h.c] = h.value;
  render();
}

document.addEventListener("keydown", (e) => {
  if (e.key >= "1" && e.key <= "9") setNumber(Number(e.key));
  else if (e.key === "Backspace" || e.key === "Delete") clearCell();
});

newGameBtn.addEventListener("click", newBoard);
checkBtn.addEventListener("click", checkBoard);
hintBtn.addEventListener("click", hint);

newBoard();