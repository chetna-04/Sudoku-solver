import { useState } from "react";

export default function SudokuSolver() {
  const emptyGrid = () => Array.from({ length: 9 }, () => Array(9).fill(0));

  const [grid, setGrid] = useState(emptyGrid());
  const [userGrid, setUserGrid] = useState(emptyGrid());
  const [message, setMessage] = useState("");
  const [isSolved, setIsSolved] = useState(false);
  const [selectedCell, setSelectedCell] = useState({ row: 0, col: 0 });

  const handleChange = (r, c, value) => {
    if (isSolved) setIsSolved(false);

    const v = value === "" ? 0 : Math.max(0, Math.min(9, Number(value)));

    setGrid((prev) => {
      const copy = prev.map((row) => row.slice());
      copy[r][c] = Number.isNaN(v) ? 0 : v;
      return copy;
    });

    setUserGrid((prev) => {
      const copy = prev.map((row) => row.slice());
      copy[r][c] = Number.isNaN(v) || v === 0 ? 0 : v;
      return copy;
    });

    setMessage("");
  };

  const handleCellFocus = (r, c) => {
    setSelectedCell({ row: r, col: c });
  };

  const handleKeyDown = (e, r, c) => {
    if (
      e.key !== "ArrowUp" &&
      e.key !== "ArrowDown" &&
      e.key !== "ArrowLeft" &&
      e.key !== "ArrowRight"
    ) {
      return;
    }

    e.preventDefault();
    let nr = r;
    let nc = c;

    if (e.key === "ArrowUp") nr = Math.max(0, r - 1);
    if (e.key === "ArrowDown") nr = Math.min(8, r + 1);
    if (e.key === "ArrowLeft") nc = Math.max(0, c - 1);
    if (e.key === "ArrowRight") nc = Math.min(8, c + 1);

    setSelectedCell({ row: nr, col: nc });

    const nextId = `cell-${nr}-${nc}`;
    const el = document.getElementById(nextId);
    if (el) el.focus();
  };

  const isValidPlacement = (g, row, col, val) => {
    if (val === 0) return true;

    // row
    for (let c = 0; c < 9; c++) {
      if (g[row][c] === val && c !== col) return false;
    }
    // col
    for (let r = 0; r < 9; r++) {
      if (g[r][col] === val && r !== row) return false;
    }
    // box
    const sr = Math.floor(row / 3) * 3;
    const sc = Math.floor(col / 3) * 3;
    for (let r = sr; r < sr + 3; r++) {
      for (let c = sc; c < sc + 3; c++) {
        if (g[r][c] === val && (r !== row || c !== col)) return false;
      }
    }
    return true;
  };

  const solveBacktrack = (g) => {
    let found = false;
    let r0 = -1,
      c0 = -1;
    for (let r = 0; r < 9 && !found; r++) {
      for (let c = 0; c < 9; c++) {
        if (g[r][c] === 0) {
          r0 = r;
          c0 = c;
          found = true;
          break;
        }
      }
    }
    if (!found) return g.map((row) => row.slice()); // solved

    for (let v = 1; v <= 9; v++) {
      if (isValidPlacement(g, r0, c0, v)) {
        g[r0][c0] = v;
        const attempt = solveBacktrack(g);
        if (attempt) return attempt;
        g[r0][c0] = 0;
      }
    }
    return null;
  };

  const handleSolve = () => {
    setIsSolved(false);

    // validate current grid
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const v = grid[r][c];
        if (v !== 0 && !isValidPlacement(grid, r, c, v)) {
          setMessage(`Invalid puzzle: conflict at row ${r + 1}, col ${c + 1}`);
          return;
        }
      }
    }

    const clone = grid.map((row) => row.slice());
    const solved = solveBacktrack(clone);
    if (solved) {
      setGrid(solved);
      setIsSolved(true);
      setMessage("Solved — blue numbers are filled by the solver.");
    } else {
      setMessage(
        "No solution found (puzzle might be invalid or have multiple solutions)."
      );
    }
  };

  const handleClear = () => {
    setGrid(emptyGrid());
    setUserGrid(emptyGrid());
    setIsSolved(false);
    setSelectedCell({ row: 0, col: 0 });
    setMessage("");
  };

  const handleFillSample = () => {
    const sample = [
      [0, 0, 0, 2, 6, 0, 7, 0, 1],
      [6, 8, 0, 0, 7, 0, 0, 9, 0],
      [1, 9, 0, 0, 0, 4, 5, 0, 0],

      [8, 2, 0, 1, 0, 0, 0, 4, 0],
      [0, 0, 4, 6, 0, 2, 9, 0, 0],
      [0, 5, 0, 0, 0, 3, 0, 2, 8],

      [0, 0, 9, 3, 0, 0, 0, 7, 4],
      [0, 4, 0, 0, 5, 0, 0, 3, 6],
      [7, 0, 3, 0, 1, 8, 0, 0, 0],
    ];
    setGrid(sample);
    setUserGrid(sample);
    setIsSolved(false);
    setSelectedCell({ row: 0, col: 0 });
    setMessage("Sample puzzle loaded.");
  };

  const renderGrid = (g, editable = true) => (
    <div className="inline-grid grid-cols-9 bg-white">
      {g.map((row, r) =>
        row.map((val, c) => {
          const isUserCell = userGrid[r][c] !== 0;
          const displayVal = val === 0 ? "" : val;

          const hasConflict =
            val !== 0 && !isValidPlacement(grid, r, c, val);

          const isSelected =
            selectedCell &&
            selectedCell.row === r &&
            selectedCell.col === c;

          const inSelectedRowOrCol =
            selectedCell &&
            (selectedCell.row === r || selectedCell.col === c);

          let cellClasses =
            "w-10 h-10 md:w-11 md:h-11 flex items-center justify-center text-xl " +
            "bg-slate-50 border border-slate-400 border-b-0 border-r-0";

          // 3x3 box + outer borders (side-specific colors)
          if (r === 0 || r === 3 || r === 6) {
            cellClasses += " border-t-3 border-t-slate-700";
          }
          if (c === 0 || c === 3 || c === 6) {
            cellClasses += " border-l-3 border-l-slate-700";
          }
          if (r === 8) {
            cellClasses += " border-b-3 border-b-slate-700";
          }
          if (c === 8) {
            cellClasses += " border-r-3 border-r-slate-700";
          }

          // visual states
          if (hasConflict) {
            cellClasses += " bg-rose-300 border-rose-800 text-rose-700";
          } else if (isSelected) {
            cellClasses += " bg-blue-800 border-blue-400";
          } else if (inSelectedRowOrCol) {
            cellClasses += " bg-blue-100";
          }

          if (editable) {
            return (
              <input
                key={`${r}-${c}`}
                id={`cell-${r}-${c}`}
                inputMode="numeric"
                maxLength={1}
                value={displayVal}
                onChange={(e) => handleChange(r, c, e.target.value)}
                onFocus={() => handleCellFocus(r, c)}
                onKeyDown={(e) => handleKeyDown(e, r, c)}
                className={
                  cellClasses +
                  " text-center outline-none focus:bg-blue-50"
                }
              />
            );
          } else {
            const textColor = isUserCell
              ? "text-slate-800 font-medium"
              : "text-solved-digit font-medium";
            return (
              <div
                key={`${r}-${c}`}
                className={`${cellClasses} ${textColor}`}
              >
                {displayVal}
              </div>
            );
          }
        })
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex items-start justify-center p-4 md:p-6 bg-[url('/src/assets/star-pastel.jpg')] bg-slate-950">
      <div className="w-full max-w-4xl bg-blue-200/50 backdrop-blur-[3px] rounded-3xl shadow-2xl p-6 md:p-8 border border-slate-500">
        <h1 className="text-2xl md:text-4xl font-bold text-primary-color mb-2">
          Sudoku Solver
        </h1>
        <p className="text-normal font-semibold text-white mb-4">
          Enter a puzzle to solve or load the sample and click{" "}
          <strong>Solve</strong>.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left: main grid */}
          <div className="md:col-span-2 flex flex-col gap-3 items-center">
            {renderGrid(grid, !isSolved)}

            <div className="flex flex-wrap gap-2 mt-1">
              <button
                className="px-3 py-1.5 rounded bg-blue-500 text-sm font-normal text-white hover:bg-sky-700"
                onClick={handleSolve}
              >
                Solve
              </button>
              <button
                className="px-3 py-1.5 rounded bg-slate-300 text-sm font-normal text-slate-900 hover:bg-slate-400"
                onClick={handleFillSample}
              >
                Load sample
              </button>
              <button
                className="px-3 py-1.5 rounded bg-rose-500 text-sm font-normal text-white hover:bg-rose-600"
                onClick={handleClear}
              >
                Clear
              </button>
            </div>
          </div>

          {/* Right: info panel */}
          <div className="p-3 md:p-4 border rounded-lg bg-gray-50">
            <h3 className="font-medium mb-1">Result</h3>
            <p className="text-sm text-gray-700">
              {message ||
                (isSolved
                  ? "Solved! Your original numbers are in black. Solver-filled numbers are in blue."
                  : "Enter a puzzle or load the sample, then click Solve.")}
            </p>

            <hr className="my-3" />
            <div className="text-xs text-gray-600">Quick actions:</div>
            <ol className="text-xs list-decimal list-inside mt-2 text-gray-700 space-y-1">
              <li>Paste a puzzle or use the sample.</li>
              <li>Click Solve to use the backtracking algorithm.</li>
              <li>Use Clear to reset the board.</li>
            </ol>
          </div>
        </div>

        <div className="mt-4 text-sm font-normal text-white">
          Current version focuses on clarity. Future versions will include solver
          explanations, step-by-step visualization, puzzle generator and difficulty
          classifier.
        </div>
      </div>
    </div>
  );
}
