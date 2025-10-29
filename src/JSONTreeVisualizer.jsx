import React, { useState, useCallback } from "react";
import ReactFlow, {
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  useReactFlow,
} from "reactflow";
import "reactflow/dist/style.css";
import "./App.css";

function JSONTreeVisualizerInner() {
  const [input, setInput] = useState('{\n  "name": "Asha",\n  "age": 22\n}');
  const [error, setError] = useState("");
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchMessage, setSearchMessage] = useState("");
  const [theme, setTheme] = useState("light");
  const [selectedNode, setSelectedNode] = useState(null);
  const [uploadedJSON, setUploadedJSON] = useState(null); // ✅ new state
  const reactFlowInstance = useReactFlow();

  const NODE_WIDTH = 220;
  const NODE_HEIGHT = 70;
  const H_SPACING = 250;
  const V_SPACING = 130;

  // --- THEME COLORS ---
  const colors = {
    light: {
      background: "linear-gradient(135deg, #f7f9fb, #e0e0e0)",
      border: "#ccc",
      text: "#000",
      nodeBorder: "#333",
      inputBg: "#ffffff",
    },
    dark: {
      background: "linear-gradient(135deg, #101010, #1b1b1b)",
      border: "#555",
      text: "#f1f1f1",
      nodeBorder: "#999",
      inputBg: "#1e1e1e",
    },
  };

  // --- Build JSON tree ---
  const buildTree = useCallback(
    (data, parentId = null, depth = 0, index = 0, path = "$") => {
      const id = `${path}-${Math.random().toString(36).substr(2, 5)}`;
      const nodes = [];
      const edges = [];

      let label = "";
      let color = "";

      if (Array.isArray(data)) {
        label = "Array";
        color = "#2E7D32";
      } else if (typeof data === "object" && data !== null) {
        label = "Object";
        color = "#1976D2";
      } else {
        label = `${data}`;
        color = "#F9A825";
      }

      const x = index * (NODE_WIDTH + H_SPACING);
      const y = depth * (NODE_HEIGHT + V_SPACING);

      nodes.push({
        id,
        data: { label: `${path}: ${label}`, value: data, path },
        position: { x, y },
        style: {
          background: color,
          color: "#fff",
          padding: 10,
          borderRadius: 10,
          fontSize: 13,
          border: `1px solid ${colors[theme].nodeBorder}`,
          textAlign: "center",
          width: NODE_WIDTH,
          boxShadow: "0px 2px 8px rgba(0,0,0,0.2)",
          cursor: "pointer",
        },
      });

      if (parentId) {
        edges.push({ id: `e-${parentId}-${id}`, source: parentId, target: id });
      }

      if (typeof data === "object" && data !== null) {
        Object.entries(data).forEach(([key, value], i) => {
          const childPath = Array.isArray(data)
            ? `${path}[${i}]`
            : `${path}.${key}`;
          const { nodes: childNodes, edges: childEdges } = buildTree(
            value,
            id,
            depth + 1,
            i,
            childPath
          );
          nodes.push(...childNodes);
          edges.push(...childEdges);
        });
      }

      return { nodes, edges };
    },
    [theme]
  );

  // --- Visualize JSON ---
  const visualizeJSON = (jsonText) => {
    try {
      const parsed = JSON.parse(jsonText);
      const { nodes: builtNodes, edges: builtEdges } = buildTree(parsed);
      setNodes(builtNodes);
      setEdges(builtEdges);
      setError("");
      setSearchMessage("");
    } catch (err) {
      setError("Invalid JSON structure");
      setNodes([]);
      setEdges([]);
    }
  };

  const handleVisualize = () => visualizeJSON(input);

  // --- Search ---
  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setSearchMessage("Enter a key, value, or path to search");
      return;
    }

    let found = false;
    let matchedNode = null;

    const updatedNodes = nodes.map((node) => {
      if (node.data.label.toLowerCase().includes(searchQuery.toLowerCase())) {
        found = true;
        matchedNode = node;
        return {
          ...node,
          style: {
            ...node.style,
            border: "4px solid #FF4081",
            boxShadow: "0 0 12px #FF4081",
          },
        };
      }
      return {
        ...node,
        style: {
          ...node.style,
          border: `1px solid ${colors[theme].nodeBorder}`,
          boxShadow: "0px 2px 8px rgba(0,0,0,0.2)",
        },
      };
    });

    setNodes(updatedNodes);

    if (found && matchedNode) {
      setSearchMessage("✅ Match found!");
      reactFlowInstance.setCenter(
        matchedNode.position.x + NODE_WIDTH / 2,
        matchedNode.position.y + NODE_HEIGHT / 2,
        { zoom: 1.8, duration: 800 }
      );
    } else {
      setSearchMessage("❌ No match found.");
    }
  };

  const handleSample = () => {
    const sampleJSON = {
      name: "Asha",
      age: 22,
      skills: ["React", "Node"],
      address: { city: "Pune", zip: 411001 },
      hobbies: ["Reading", "Music", "Travel"],
    };
    const text = JSON.stringify(sampleJSON, null, 2);
    setInput(text);
    visualizeJSON(text);
  };

  const handleClear = () => {
    setInput("");
    setError("");
    setNodes([]);
    setEdges([]);
    setSearchQuery("");
    setSearchMessage("");
    setSelectedNode(null);
    setUploadedJSON(null);
  };

  // --- ✅ File Upload (visualize manually later) ---
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.endsWith(".json")) {
      setError("Please upload a valid .json file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        const parsed = JSON.parse(text);
        const formatted = JSON.stringify(parsed, null, 2);
        setUploadedJSON(formatted); // ✅ save for later visualization
        setInput(formatted);
        setError("");
      } catch {
        setError("Invalid JSON in uploaded file");
      }
    };
    reader.readAsText(file);
  };

  // --- visualize uploaded only when button clicked ---
  const handleVisualizeUploaded = () => {
    if (uploadedJSON) visualizeJSON(uploadedJSON);
  };

  const handleNodeClick = (_, node) => {
    setSelectedNode({
      path: node.data.path,
      value: node.data.value,
      type: Array.isArray(node.data.value)
        ? "Array"
        : typeof node.data.value === "object" && node.data.value !== null
        ? "Object"
        : typeof node.data.value,
    });
  };

  // --- Move view ---
  const moveView = (direction) => {
    const { x, y, zoom } = reactFlowInstance.getViewport();
    const moveDistance = 100;
    let newX = x;
    let newY = y;

    if (direction === "left") newX += moveDistance;
    if (direction === "right") newX -= moveDistance;
    if (direction === "up") newY += moveDistance;
    if (direction === "down") newY -= moveDistance;

    reactFlowInstance.setViewport({ x: newX, y: newY, zoom }, { duration: 300 });
  };

  return (
    <div
      style={{
        width: "100%",
        padding: "20px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        background: colors[theme].background,
        color: colors[theme].text,
        minHeight: "100vh",
        transition: "0.3s ease",
      }}
    >
      {/* Header */}
      <div
        style={{
          width: "100%",
          maxWidth: "1400px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "10px",
        }}
      >
        <h1 style={{ fontSize: "clamp(22px, 3vw, 28px)", fontWeight: "700" }}>
          JSON Tree Visualizer
        </h1>
        <button
          onClick={() =>
            setTheme((prev) => (prev === "light" ? "dark" : "light"))
          }
          style={{
            padding: "8px 14px",
            borderRadius: "8px",
            background: theme === "light" ? "#333" : "#fafafa",
            color: theme === "light" ? "#fff" : "#000",
            border: "none",
            cursor: "pointer",
            fontWeight: "600",
          }}
        >
          {theme === "light" ? "🌙 Dark Mode" : "🌞 Light Mode"}
        </button>
      </div>

      {/* Search Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "10px",
          width: "100%",
          maxWidth: "700px",
          marginBottom: "20px",
        }}
      >
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search key, value, or path"
          style={{
            flex: "1 1 60%",
            padding: "10px",
            borderRadius: "8px",
            border: `1px solid ${colors[theme].border}`,
            minWidth: "250px",
            background: colors[theme].inputBg,
            color: colors[theme].text,
          }}
        />
        <button onClick={handleSearch} style={mainBtn("#FF4081")}>
          Search
        </button>
      </div>

      {searchMessage && (
        <p
          style={{
            marginTop: "-10px",
            marginBottom: "10px",
            fontSize: "14px",
            color: searchMessage.includes("✅") ? "green" : "red",
          }}
        >
          {searchMessage}
        </p>
      )}

      {/* Layout */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "20px",
          width: "100%",
          maxWidth: "1400px",
        }}
      >
        {/* Left Input Panel */}
        <div style={{ flex: "1 1 300px", maxWidth: "400px", minWidth: "250px" }}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste or upload your JSON here"
            style={{
              width: "100%",
              height: "60vh",
              fontSize: "14px",
              padding: "10px",
              borderRadius: "10px",
              border: `1px solid ${colors[theme].border}`,
              resize: "vertical",
              background: colors[theme].inputBg,
              color: colors[theme].text,
              boxShadow: "0px 3px 6px rgba(0,0,0,0.1)",
            }}
          />

          <div
            style={{
              marginTop: "10px",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            <button onClick={handleVisualize} style={mainBtn("#3f51b5")}>
              Visualize
            </button>
            <button onClick={handleSample} style={mainBtn("#555")}>
              Load Sample
            </button>
            <button onClick={handleClear} style={mainBtn("#e53935")}>
              Clear
            </button>
          </div>

          {/* File Upload */}
          <div style={{ marginTop: "15px", textAlign: "center" }}>
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              style={{
                background: colors[theme].inputBg,
                color: colors[theme].text,
                border: `1px solid ${colors[theme].border}`,
                borderRadius: "8px",
                padding: "8px",
                cursor: "pointer",
              }}
            />
          </div>

          {/* ✅ Show only when uploaded */}
          {uploadedJSON && (
            <div style={{ marginTop: "10px", textAlign: "center" }}>
              <button
                onClick={handleVisualizeUploaded}
                style={mainBtn("#009688")}
              >
                Visualize Uploaded File
              </button>
            </div>
          )}
        </div>

        {/* Visualization Canvas */}
        <div
          style={{
            flex: "2.5 1 700px",
            minWidth: "300px",
            height: "70vh",
            border: `2px solid ${colors[theme].border}`,
            borderRadius: "12px",
            background: theme === "light" ? "#f4f5f7" : "#181818",
            boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
            position: "relative",
          }}
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={handleNodeClick}
            fitView
            fitViewOptions={{ padding: 0.2 }}
          >
            <Controls showZoom={false} showFitView={true} showInteractive={true} />
            <Background gap={25} color={theme === "light" ? "#ddd" : "#444"} />
          </ReactFlow>

          {/* Move buttons top-left */}
          <div
            style={{
              position: "absolute",
              top: "10px",
              left: "10px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <button onClick={() => moveView("up")} style={btnStyle(theme)}>
              ↑
            </button>
            <button onClick={() => moveView("down")} style={btnStyle(theme)}>
              ↓
            </button>
            <button onClick={() => moveView("left")} style={btnStyle(theme)}>
              ←
            </button>
            <button onClick={() => moveView("right")} style={btnStyle(theme)}>
              →
            </button>
          </div>
        </div>
      </div>

      {/* Node Details Popup */}
      {selectedNode && (
        <div
          style={{
            position: "fixed",
            bottom: "20px",
            right: "20px",
            background: colors[theme].inputBg,
            color: colors[theme].text,
            border: `1px solid ${colors[theme].border}`,
            borderRadius: "10px",
            padding: "15px 20px",
            boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
            maxWidth: "300px",
            zIndex: 999,
          }}
        >
          <h4 style={{ marginTop: 0 }}>🧩 Node Details</h4>
          <p>
            <b>Path:</b> {selectedNode.path}
          </p>
          <p>
            <b>Type:</b> {selectedNode.type}
          </p>
          {typeof selectedNode.value !== "object" && (
            <p>
              <b>Value:</b> {String(selectedNode.value)}
            </p>
          )}
          <button
            onClick={() => setSelectedNode(null)}
            style={{
              marginTop: "5px",
              padding: "5px 10px",
              borderRadius: "6px",
              border: "none",
              background: "#FF4081",
              color: "#fff",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            Close
          </button>
        </div>
      )}

      {error && <p style={{ color: "red", marginTop: 10 }}>Error: {error}</p>}
    </div>
  );
}

const btnStyle = (theme) => ({
  background: theme === "dark" ? "#333" : "#fff",
  border: "1px solid #ccc",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "18px",
  padding: "5px 8px",
});

const mainBtn = (color) => ({
  padding: "8px 16px",
  borderRadius: "8px",
  border: "none",
  background: color,
  color: "#fff",
  fontWeight: "600",
  cursor: "pointer",
});

export default function JSONTreeVisualizer() {
  return (
    <ReactFlowProvider>
      <JSONTreeVisualizerInner />
    </ReactFlowProvider>
  );
}
