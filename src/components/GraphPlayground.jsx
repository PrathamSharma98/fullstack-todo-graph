import React, { useState, useMemo } from "react";

/**
 * GraphPlayground
 *
 * - Stateful frontend-only graph editor.
 * - Nodes are labeled V0, V1, ...
 * - Internal representation: adjacency matrix (NxN boolean).
 * - Provides adjacency matrix view and adjacency list view.
 *
 * Usage:
 * <GraphPlayground />
 */

const defaultNodeStyle = {
  width: 40,
  height: 40,
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  userSelect: "none",
  boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
};

function makeEmptyMatrix(n) {
  return Array.from({ length: n }, () => Array(n).fill(false));
}

export default function GraphPlayground() {
  const [n, setN] = useState(4);
  const [matrix, setMatrix] = useState(() => makeEmptyMatrix(4));
  const [directed, setDirected] = useState(false);
  const [mode, setMode] = useState("matrix"); // matrix | list | visual
  const [selection, setSelection] = useState([]); // for click-to-create edges

  const adjacencyList = useMemo(() => 
  matrix.map(row =>
    row.reduce((acc, val, j) => {
      if (val) acc.push(`V${j}`);
      return acc;
    }, [])
  ),
[matrix]);


  // helper: update matrix immutably
  const updateMatrix = (newMat) => {
    setMatrix(newMat.map((r) => r.slice()));
  };

  // Add vertex: expands matrix
  function addVertex() {
    const newN = n + 1;
    const newMat = matrix.map((row) => [...row, false]);
    newMat.push(Array(newN).fill(false));
    setN(newN);
    updateMatrix(newMat);
  }

  // Remove vertex by index (remove last by default)
  function removeVertex(idx = n - 1) {
    if (n <= 1) return;
    const newMat = matrix
      .filter((_, i) => i !== idx)
      .map((row) => row.filter((_, j) => j !== idx));
    setN(n - 1);
    updateMatrix(newMat);
    setSelection([]);
  }

  // Toggle an edge u -> v
  function toggleEdge(u, v) {
    const newMat = matrix.map((r) => r.slice());
    newMat[u][v] = !newMat[u][v];
    if (!directed) {
      newMat[v][u] = newMat[u][v];
    }
    updateMatrix(newMat);
  }

  // Clear graph
  function clearGraph() {
    setMatrix(makeEmptyMatrix(0));
    setN(0);
    setSelection([]);
  }

  // Click handler for visual nodes: build selection for edge creation
  function onNodeClick(i) {
    // if nothing selected, start selection
    if (selection.length === 0) {
      setSelection([i]);
      return;
    }
    // if same node clicked, clear selection
    if (selection.length === 1 && selection[0] === i) {
      setSelection([]);
      return;
    }
    // otherwise we have pair -> toggle edge between selection[0] and i
    const u = selection[0];
    const v = i;
    toggleEdge(u, v);
    setSelection([]);
  }

  // Add a vertex via index input (append by default)
  function insertVertexAt(index) {
    // insert new row/col at index
    const newMat = [];
    const newN = n + 1;
    for (let i = 0; i < newN; i++) {
      newMat[i] = Array(newN).fill(false);
    }
    // copy values with shift after index
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const ii = i < index ? i : i + 1;
        const jj = j < index ? j : j + 1;
        newMat[ii][jj] = matrix[i][j];
      }
    }
    setN(newN);
    updateMatrix(newMat);
  }

  // Remove by index (not only last)
  function removeVertexAt(index) {
    removeVertex(index);
  }

  // Toggle edge via form inputs
  function handleFormToggle(uStr, vStr) {
    const u = Number(uStr.replace(/\D/g, ""));
    const v = Number(vStr.replace(/\D/g, ""));
    if (Number.isFinite(u) && Number.isFinite(v) && u >= 0 && v >= 0 && u < n && v < n) {
      toggleEdge(u, v);
    } else {
      alert("Invalid vertex numbers");
    }
  }

  // Visual layout: positions in circle
  function nodePositions() {
    const radius = 140;
    const cx = 160;
    const cy = 160;
    return Array.from({ length: n }, (_, i) => {
      const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
      return {
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle),
      };
    });
  }

  const positions = nodePositions();

  return (
    <div style={{ fontFamily: "system-ui, Arial", maxWidth: 980 }}>
      <h2 style={{ marginBottom: 6 }}>Graph Playground</h2>

      <div style={{ display: "flex", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button onClick={addVertex}>Add Vertex</button>
          <button onClick={() => removeVertex()}>Remove Last Vertex</button>
          <button onClick={() => { if (n > 0) removeVertexAt(0); }}>Remove V0</button>
          <button onClick={() => insertVertexAt(n)}>Insert at End</button>
          <button onClick={clearGraph}>Clear</button>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input type="checkbox" checked={directed} onChange={(e) => setDirected(e.target.checked)} />
            Directed
          </label>

          <label>
            View:
            <select value={mode} onChange={(e) => setMode(e.target.value)} style={{ marginLeft: 6 }}>
              <option value="matrix">Adjacency Matrix</option>
              <option value="list">Adjacency List</option>
              <option value="visual">Visual</option>
            </select>
          </label>
        </div>
      </div>

      <div style={{ display: "flex", gap: 18, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ minWidth: 320, flex: "1 1 420px" }}>
          {/* Matrix view */}
          {mode === "matrix" && (
            <div style={{ overflowX: "auto", border: "1px solid #eee", padding: 8, borderRadius: 8 }}>
              <div style={{ marginBottom: 8, fontWeight: 600 }}>Adjacency Matrix (N = {n})</div>
              <table style={{ borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={{ padding: 6, border: "1px solid #ddd" }}></th>
                    {matrix.map((_, j) => (
                      <th key={j} style={{ padding: 6, border: "1px solid #ddd" }}>{`V${j}`}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {matrix.map((row, i) => (
                    <tr key={i}>
                      <td style={{ padding: 6, border: "1px solid #ddd", fontWeight: 700 }}>{`V${i}`}</td>
                      {row.map((val, j) => (
                        <td
                          key={j}
                          onClick={() => toggleEdge(i, j)}
                          style={{
                            padding: 6,
                            border: "1px solid #ddd",
                            cursor: "pointer",
                            textAlign: "center",
                            background: val ? "rgba(37,150,190,0.12)" : "transparent",
                          }}
                          title={`Toggle edge V${i} → V${j}`}
                        >
                          {val ? "1" : "0"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* List view */}
          {mode === "list" && (
            <div style={{ border: "1px solid #eee", padding: 8, borderRadius: 8 }}>
              <div style={{ marginBottom: 8, fontWeight: 600 }}>Adjacency List (N = {n})</div>
              <div>
                {adjacencyList.map((arr, i) => (
                  <div key={i} style={{ padding: 6, borderBottom: "1px solid #f3f3f3" }}>
                    <strong>{`V${i}: `}</strong>
                    {arr.length ? arr.join(", ") : "—"}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Visual view */}
          {mode === "visual" && (
            <div style={{ border: "1px solid #eee", padding: 12, borderRadius: 8, width: 360, height: 360 }}>
              <div style={{ marginBottom: 8, fontWeight: 600 }}>Visual (click two nodes to toggle edge)</div>
              <div style={{ position: "relative", width: 320, height: 320, margin: "0 auto" }}>
                <svg width="320" height="320" style={{ position: "absolute", left: 0, top: 0 }}>
                  {/* edges */}
                  {matrix.map((row, i) =>
                    row.map((val, j) => {
                      if (!val) return null;
                      const a = positions[i];
                      const b = positions[j];
                      if (!a || !b) return null;
                      const dx = b.x - a.x;
                      const dy = b.y - a.y;
                      const dist = Math.sqrt(dx * dx + dy * dy);
                      const offset = 20;
                      const sx = a.x + (dx / dist) * offset;
                      const sy = a.y + (dy / dist) * offset;
                      const ex = b.x - (dx / dist) * offset;
                      const ey = b.y - (dy / dist) * offset;
                      return (
                        <g key={`e-${i}-${j}`}>
                          <line x1={sx} y1={sy} x2={ex} y2={ey} stroke="rgba(0,0,0,0.2)" strokeWidth="2" />
                          {/* arrow for directed */}
                          {directed && (
                            <polygon
                              points={`${(ex + sx) / 2},${(ey + sy) / 2} ${(ex + sx) / 2 - 6},${(ey + sy) / 2 - 4} ${(ex + sx) / 2 - 6},${(ey + sy) / 2 + 4}`}
                              fill="rgba(0,0,0,0.2)"
                            />
                          )}
                        </g>
                      );
                    })
                  )}
                </svg>

                {/* nodes */}
                {positions.map((p, i) => (
                  <div
                    key={i}
                    onClick={() => onNodeClick(i)}
                    style={{
                      ...defaultNodeStyle,
                      position: "absolute",
                      left: p.x - defaultNodeStyle.width / 2,
                      top: p.y - defaultNodeStyle.height / 2,
                      background: selection.includes(i) ? "#25A0BE" : "#fff",
                      color: selection.includes(i) ? "#fff" : "#000",
                      border: "1px solid #ddd",
                    }}
                    title={`V${i}`}
                  >
                    {`V${i}`}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={{ minWidth: 260, flex: "0 0 300px" }}>
          <div style={{ border: "1px solid #eee", padding: 12, borderRadius: 8 }}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>Quick Controls</div>

            <div style={{ marginBottom: 8 }}>
              <div>
                <label>
                  Insert vertex at index:
                  <input
                    type="number"
                    min="0"
                    max={n}
                    defaultValue={n}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const idx = Number(e.target.value);
                        if (!Number.isFinite(idx) || idx < 0 || idx > n) return alert("invalid index");
                        insertVertexAt(idx);
                        e.target.value = n + 1;
                      }
                    }}
                    style={{ width: 72, marginLeft: 8 }}
                  />
                </label>
                <div style={{ fontSize: 12, color: "#555", marginTop: 6 }}>
                  (press Enter to insert)
                </div>
              </div>
            </div>

            <div style={{ marginBottom: 8 }}>
              <div>
                <label>
                  Remove vertex index:
                  <input
                    type="number"
                    min="0"
                    max={Math.max(0, n - 1)}
                    defaultValue={Math.max(0, n - 1)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const idx = Number(e.target.value);
                        if (!Number.isFinite(idx) || idx < 0 || idx >= n) return alert("invalid index");
                        removeVertexAt(idx);
                      }
                    }}
                    style={{ width: 72, marginLeft: 8 }}
                  />
                </label>
                <div style={{ fontSize: 12, color: "#555", marginTop: 6 }}>(press Enter to remove)</div>
              </div>
            </div>

            <hr style={{ margin: "10px 0" }} />

            <div style={{ marginBottom: 8 }}>
              <div style={{ fontWeight: 600 }}>Toggle Edge (by labels)</div>
              <form
                onSubmit={(ev) => {
                  ev.preventDefault();
                  const u = ev.target.u.value.trim();
                  const v = ev.target.v.value.trim();
                  handleFormToggle(u, v);
                  ev.target.reset();
                }}
                style={{ display: "flex", gap: 6, marginTop: 8 }}
              >
                <input name="u" placeholder="V0" style={{ width: 72 }} />
                <input name="v" placeholder="V1" style={{ width: 72 }} />
                <button type="submit">Toggle</button>
              </form>
              <div style={{ marginTop: 8, fontSize: 12, color: "#555" }}>Examples: V0, V1 ...</div>
            </div>

            <hr style={{ margin: "10px 0" }} />

            <div style={{ fontWeight: 600 }}>Quick info</div>
            <div style={{ marginTop: 6, fontSize: 14 }}>
              <div>Vertices: {n}</div>
              <div>Edges: {matrix.flat().filter(Boolean).length}</div>
            </div>
          </div>

          <div style={{ marginTop: 12, fontSize: 13, color: "#555" }}>
            Tip: use the Matrix view to rapidly toggle edges. Use Visual view to click two nodes to create/remove an edge.
          </div>
        </div>
      </div>
    </div>
  );
}
