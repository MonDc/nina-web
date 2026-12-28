(function () {
  function emptyBoard() {
    return Array.from({ length: 9 }, () => Array(9).fill(0));
  }

  function isValid(board, r, c, v) {
    for (let i = 0; i < 9; i++) {
      if (i !== c && board[r][i] === v) return false;
      if (i !== r && board[i][c] === v) return false;
    }
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const rr = br + i, cc = bc + j;
        if ((rr !== r || cc !== c) && board[rr][cc] === v) return false;
      }
    }
    return true;
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function fillBoard(board) {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] !== 0) continue;
        const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        for (const n of nums) {
          if (isValid(board, r, c, n)) {
            board[r][c] = n;
            if (fillBoard(board)) return true;
            board[r][c] = 0;
          }
        }
        return false;
      }
    }
    return true;
  }

  function countSolutions(board, limit) {
    let count = 0;
    function solve() {
      if (count >= limit) return;
      let r = -1, c = -1;
      outer: for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
          if (board[i][j] === 0) { r = i; c = j; break outer; }
        }
      }
      if (r === -1) { count++; return; }
      for (let n = 1; n <= 9; n++) {
        if (isValid(board, r, c, n)) {
          board[r][c] = n;
          solve();
          board[r][c] = 0;
          if (count >= limit) return;
        }
      }
    }
    solve();
    return count;
  }

  function generatePuzzle(difficulty) {
    const solution = emptyBoard();
    fillBoard(solution);

    const puzzle = solution.map(row => row.slice());
    const cells = [];
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) cells.push([r, c]);
    shuffle(cells);

    const targets = { easy: 40, medium: 32, hard: 26 };
    const targetRemovals = 81 - (targets[difficulty] || 32);
    let removed = 0;

    for (const [r, c] of cells) {
      if (removed >= targetRemovals) break;
      const backup = puzzle[r][c];
      puzzle[r][c] = 0;
      const copy = puzzle.map(row => row.slice());
      if (countSolutions(copy, 2) !== 1) {
        puzzle[r][c] = backup;
      } else {
        removed++;
      }
    }
    return { puzzle, solution };
  }

  function validate(board) {
    const conflicts = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const v = board[r][c];
        if (v && !isValid(board, r, c, v)) conflicts.push([r, c]);
      }
    }
    return { valid: conflicts.length === 0, conflicts };
  }

  function getHint(board, solution) {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] === 0 && solution && solution[r][c]) {
          return { r, c, value: solution[r][c] };
        }
      }
    }
    return null;
  }

  function hasConflict(board, r, c, v) {
    return !isValid(board, r, c, v);
  }

  window.NinaEngine = {
    generatePuzzle,
    validate,
    getHint,
    hasConflict
  };
})();