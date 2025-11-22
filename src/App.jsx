import React, { useState } from "react";

export default function SudokuSolver() {
  const emptyGrid = () => Array.from({ length: 9 }, () => Array(9).fill(0));

  const [grid, setGrid] = useState(emptyGrid());
  const [message, setMessage] = useState("");
  const [solvedGrid, setSolvedGrid] = useState(null);

  const handleChange = (r, c, value) => {
    const v = value === "" ? 0 : Math.max(0, Math.min(9, Number(value)));
    setGrid(prev => {
      const copy = prev.map(row => row.slice());
      copy[r][c] = Number.isNaN(v) ? 0 : v;
      return copy;
    });
    if (solvedGrid !== null) setSolvedGrid(null);
    if (message !== "") setMessage("");
  };

  // Utility checks
  const isValidPlacement = (g, row, col, val) => {
    if (val === 0) return true;
    for (let c = 0; c < 9; c++) if (g[row][c] === val && c !== col) return false;
    for (let r = 0; r < 9; r++) if (g[r][col] === val && r !== row) return false;
    const sr = Math.floor(row / 3) * 3;
    const sc = Math.floor(col / 3) * 3;
    for (let r = sr; r < sr + 3; r++)
      for (let c = sc; c < sc + 3; c++)
        if (g[r][c] === val && (r !== row || c !== col)) return false;
    return true;
  };

  // Backtracking solver (returns solved grid or null)
  const solveBacktrack = g => {
    // find empty
    let found = false;
    let r0 = -1, c0 = -1;
    for (let r = 0; r < 9 && !found; r++) {
      for (let c = 0; c < 9; c++) {
        if (g[r][c] === 0) {
          r0 = r; c0 = c; found = true; break;
        }
      }
    }
    if (!found) return g.map(row => row.slice()); // solved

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
    // Basic validation: check current grid has no conflicts
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const v = grid[r][c];
        if (v !== 0 && !isValidPlacement(grid, r, c, v)) {
          setMessage(`Invalid puzzle: conflict at row ${r + 1}, col ${c + 1}`);
          return;
        }
      }
    }
    // clone grid for solver
    const clone = grid.map(row => row.slice());
    const solved = solveBacktrack(clone);
    if (solved) {
      setSolvedGrid(solved);
      setMessage("Solved — see result below. You can step through or copy it.");
    } else {
      setMessage("No solution found (puzzle might be invalid or have multiple solutions).");
    }
  };

  const handleClear = () => {
    setGrid(emptyGrid());
    setSolvedGrid(null);
    setMessage("");
  };

  const handleFillSample = () => {
    // a known medium-difficulty puzzle (0 = empty)
    const sample = [
      [0,0,0, 2,6,0, 7,0,1],
      [6,8,0, 0,7,0, 0,9,0],
      [1,9,0, 0,0,4, 5,0,0],

      [8,2,0, 1,0,0, 0,4,0],
      [0,0,4, 6,0,2, 9,0,0],
      [0,5,0, 0,0,3, 0,2,8],

      [0,0,9, 3,0,0, 0,7,4],
      [0,4,0, 0,5,0, 0,3,6],
      [7,0,3, 0,1,8, 0,0,0]
    ];
    setGrid(sample);
    setSolvedGrid(null);
    setMessage("Sample puzzle loaded.");
  };

  const renderGrid = (g, editable = true) => (
    <div className="grid grid-cols-9 gap-px bg-gray-700 rounded">
      {g.flatMap((row, r) =>
        row.map((val, c) => (
          <div key={`${r}-${c}`} className={`p-0 bg-white ${((Math.floor(r/3)+Math.floor(c/3))%2===0)?'bg-gray-50':''}`}>
            {editable ? (
              <input
                inputMode="numeric"
                maxLength={1}
                value={val === 0 ? "" : val}
                onChange={e => handleChange(r, c, e.target.value)}
                className="w-full h-12 text-center text-lg outline-none bg-transparent"
              />
            ) : (
              <div className="w-full h-12 flex items-center justify-center text-lg">{val}</div>
            )}
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex items-start justify-center p-6 bg-gradient-to-b from-sky-50 to-white">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg p-6">
        <h1 className="text-2xl font-semibold mb-4">Sudoku Solver — Starter</h1>
        <p className="text-sm text-gray-600 mb-4">Enter numbers (1–9) or load the sample. Click <strong>Solve</strong> to run a backtracking solver.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            {renderGrid(grid, true)}
            <div className="flex gap-2 mt-3">
              <button className="px-3 py-1 rounded bg-blue-600 text-white" onClick={handleSolve}>Solve</button>
              <button className="px-3 py-1 rounded bg-gray-200" onClick={handleFillSample}>Load sample</button>
              <button className="px-3 py-1 rounded bg-red-500 text-white" onClick={handleClear}>Clear</button>
            </div>
            {message && <div className="mt-3 text-sm text-gray-700">{message}</div>}
          </div>

          <div className="p-4 border rounded">
            <h3 className="font-medium">Result</h3>
            {solvedGrid ? (
              <>
                {renderGrid(solvedGrid, false)}
                <div className="mt-2 text-xs text-gray-600">Solved grid (read-only). Copy or screenshot for your README.</div>
              </>
            ) : (
              <div className="text-sm text-gray-500 mt-2">No solved grid yet — click Solve.</div>
            )}

            <hr className="my-3" />
            <div className="text-xs text-gray-600">Quick actions:</div>
            <ol className="text-xs list-decimal list-inside mt-2 text-gray-700">
              <li>Paste a puzzle or use the sample.</li>
              <li>Click Solve to use the backtracking algorithm.</li>
              <li>Use Clear to reset.</li>
            </ol>
          </div>
        </div>

        <div className="mt-6 text-xs text-gray-500">
          Notes: this starter focuses on clarity. Future improvements: solver explanations, step-by-step visualization, puzzle generator, difficulty classifier, and unit tests.
        </div>
      </div>
    </div>
  );
}
