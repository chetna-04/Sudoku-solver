// src/App.jsx
import { useState } from "react";

export default function SudokuSolver() {
  const emptyGrid = () => Array.from({ length: 9 }, () => Array(9).fill(0));

  const [grid, setGrid] = useState(emptyGrid());      // what is shown
  const [userGrid, setUserGrid] = useState(emptyGrid()); // what user initially entered
  const [message, setMessage] = useState("");
  const [isSolved, setIsSolved] = useState(false);

  const handleChange = (r, c, value) => {
    if (isSolved) setIsSolved(false); // editing after solve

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

    setMessage(""); // clear any old “Solved” / error text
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
    setMessage("Solving...");
    setIsSolved(false);

    // basic validation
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
      setGrid(solved);      // show solution in the SAME grid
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
  setMessage("Sample puzzle loaded.");
  };

  const renderGrid = (g, editable = true) => (
  <div className="inline-grid grid-cols-9 bg-white">
    {g.map((row, r) =>
      row.map((val, c) => {
        const isUserCell = userGrid[r][c] !== 0;
        const displayVal = val === 0 ? "" : val;

        // base: only top + left borders draw the internal lines
        let cellClasses =
          "w-10 h-10 md:w-11 md:h-11 flex items-center justify-center text-3xl " +
          "border border-gray-400 border-b-0 border-r-0";

        // thick 3x3 box lines (top)
        if (r === 0 || r === 3 || r === 6) {
          cellClasses += " border-t-2 border-t-gray-700";
        }

        // thick 3x3 box lines (left)
        if (c === 0 || c === 3 || c === 6) {
          cellClasses += " border-l-2 border-l-gray-700";
        }

        // outer bottom border (only last row)
        if (r === 8) {
          cellClasses += " border-b-2 border-b-gray-700";
        }

        // outer right border (only last col)
        if (c === 8) {
          cellClasses += " border-r-2 border-r-gray-700";
        }

        if (editable) {
          // editing mode: inputs
          return (
            <input
              key={`${r}-${c}`}
              inputMode="numeric"
              maxLength={1}
              value={displayVal}
              onChange={(e) => handleChange(r, c, e.target.value)}
              className={
                cellClasses +
                " text-center outline-none focus:bg-blue-100"
              }
            />
          );
        } else {
          // solved mode: read-only, user vs solver colors
          const textColor = isUserCell
            ? "text-gray-600 font-normal"
            : "text-solved-digit font-normal";
          return (
            <div key={`${r}-${c}`} className={`${cellClasses} ${textColor}`}>
              {displayVal}
            </div>
          );
        }
      })
    )}
  </div>
);

  return (
    <div className="min-h-screen flex items-start justify-center p-4 md:p-6 bg-gradient-to-b from-sky-50 to-white">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg p-4 md:p-6 border border-gray-200">
        <h1 className="text-2xl md:text-3xl font-semibold mb-2">
          Sudoku Solver — Starter
        </h1>
        <p className="text-sm text-gray-600 mb-4">
          Enter numbers (1–9) or load the sample. Click{" "}
          <strong>Solve</strong> to run a backtracking solver.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left: main grid */}
          <div className="md:col-span-2 flex flex-col gap-3 items-center">
            {renderGrid(grid, !isSolved)}

            <div className="flex flex-wrap gap-2 mt-1">
              <button
                className="px-3 py-1.5 rounded bg-blue-600 text-white text-sm hover:bg-blue-700"
                onClick={handleSolve}
              >
                Solve
              </button>
              <button
                className="px-3 py-1.5 rounded bg-gray-200 text-sm hover:bg-gray-300"
                onClick={handleFillSample}
              >
                Load sample
              </button>
              <button
                className="px-3 py-1.5 rounded bg-red-500 text-white text-sm hover:bg-red-600"
                onClick={handleClear}
              >
                Clear
              </button>
            </div>
            {message && (
              <div className="mt-1 text-sm text-gray-700 text-center">
                {message}
              </div>
            )}
          </div>

          {/* Right: info panel*/}
          <div className="p-3 md:p-4 border rounded-lg bg-gray-50">
            <h3 className="font-medium mb-1">Result</h3>
            <p className="text-sm text-gray-700">
              {isSolved
                ? "Solved! Your original numbers are in black. Solver-filled numbers are in blue."
                : "No solved grid yet — click Solve to see the solution in the main board."}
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

        <div className="mt-4 text-xs text-gray-500">
          Notes: this starter focuses on clarity. Future improvements: solver
          explanations, step-by-step visualization, puzzle generator, difficulty
          classifier, and unit tests.
        </div>
      </div>
    </div>
  );
}
