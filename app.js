const boardEl = document.getElementById("board");
const newGameBtn = document.getElementById("new-game");
const checkBtn = document.getElementById("check");
const hintBtn = document.getElementById("hint");

let board = [];
let fixed = [];
let selected = null;

function newBoard() {
  board = Array.from({ length: 9 }, () => Array(9).fill(0));
  fixed = Array.from({ length: 9 }, () => Array(9).fill(false));
  // placeholder puzzle (will be replaced by generator later)
  const puzzle = [
    [5,3,0,0,7,0,0,0,0],
    [6,0,0,1,9,5,0,0,0],
    [0,9,8,0,0,0,0,6,0],
    [8,0,0,0,6,0,0,0,3],
    [4,0,0,8,0,3,0,0,1],
    [7,0,0,0,2,0,0,0,6],
    [0,6,0,0,0,0,2,8,0],
    [0,0,0,4,1,9,0,0,5],
    [0,0,0,0,8,0,0,7,9]
  ];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      board[r][c] = puzzle[r][c];
      fixed[r][c] = puzzle[r][c] !== 0;
    }
  }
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
  // placeholder: just highlight conflicts
  const conflicts = new Set();
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const v = board[r][c];
      if (!v) continue;
      if (hasConflict(r, c, v)) conflicts.add(`${r},${c}`);
    }
  }
  render();
  conflicts.forEach(key => {
    const [r, c] = key.split(",").map(Number);
    const idx = r * 9 + c;
    boardEl.children[idx].classList.add("error");
  });
}

function hasConflict(r, c, v) {
  for (let i = 0; i < 9; i++) {
    if (i !== c && board[r][i] === v) return true;
    if (i !== r && board[i][c] === v) return true;
  }
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const rr = br + i, cc = bc + j;
      if ((rr !== r || cc !== c) && board[rr][cc] === v) return true;
    }
  }
  return false;
}

function hint() {
  // placeholder: fill first empty cell with a valid number
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === 0) {
        for (let n = 1; n <= 9; n++) {
          if (!hasConflict(r, c, n)) {
            board[r][c] = n;
            render();
            return;
          }
        }
      }
    }
  }
}

document.addEventListener("keydown", (e) => {
  if (e.key >= "1" && e.key <= "9") setNumber(Number(e.key));
  else if (e.key === "Backspace" || e.key === "Delete") clearCell();
});

newGameBtn.addEventListener("click", newBoard);
checkBtn.addEventListener("click", checkBoard);
hintBtn.addEventListener("click", hint);

newBoard();