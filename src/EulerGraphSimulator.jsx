
import React, { useState, useRef, useEffect } from 'react';
import { Trash2, RotateCcw, Info } from 'lucide-react';

export default function EulerGraphSimulator() {
  const canvasRef = useRef(null);
  const [vertices, setVertices] = useState([]);
  const [edges, setEdges] = useState([]);
  const [selectedVertex, setSelectedVertex] = useState(null);
  const [hoveredVertex, setHoveredVertex] = useState(null);
  const [mode, setMode] = useState('vertex'); // 'vertex' or 'edge'
  const [faces, setFaces] = useState(1); // Start with 1 (outer face)
  const [showInfo, setShowInfo] = useState(true);

  const VERTEX_RADIUS = 20;
  const CANVAS_WIDTH = 800;
  const CANVAS_HEIGHT = 600;

  useEffect(() => {
    drawGraph();
  }, [vertices, edges, hoveredVertex, selectedVertex]);

  useEffect(() => {
    // Calculate faces for connected planar graphs
    if (vertices.length > 0 && edges.length > 0) {
      // For a connected planar graph: F = E - V + 2
      const calculatedFaces = edges.length - vertices.length + 2;
      setFaces(calculatedFaces > 0 ? calculatedFaces : 1);
    } else {
      setFaces(1); // Just the outer face
    }
  }, [vertices, edges]);

  const drawGraph = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // Clear canvas with gradient background
    const gradient = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#fdf2f8');
    gradient.addColorStop(1, '#f3e8ff');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw edges
    ctx.lineWidth = 3;
    edges.forEach(edge => {
      const v1 = vertices[edge.from];
      const v2 = vertices[edge.to];

      ctx.strokeStyle = '#d8b4fe';
      ctx.beginPath();
      ctx.moveTo(v1.x, v1.y);
      ctx.lineTo(v2.x, v2.y);
      ctx.stroke();
    });

    // Draw vertices
    vertices.forEach((vertex, index) => {
      const isHovered = hoveredVertex === index;
      const isSelected = selectedVertex === index;

      // Outer glow for selected/hovered
      if (isSelected || isHovered) {
        ctx.fillStyle = isSelected ? 'rgba(236, 72, 153, 0.3)' : 'rgba(167, 139, 250, 0.3)';
        ctx.beginPath();
        ctx.arc(vertex.x, vertex.y, VERTEX_RADIUS + 8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Vertex circle
      const gradientV = ctx.createRadialGradient(vertex.x - 5, vertex.y - 5, 2, vertex.x, vertex.y, VERTEX_RADIUS);
      if (isSelected) {
        gradientV.addColorStop(0, '#fce7f3');
        gradientV.addColorStop(1, '#ec4899');
      } else {
        gradientV.addColorStop(0, '#fef3ff');
        gradientV.addColorStop(1, '#c084fc');
      }

      ctx.fillStyle = gradientV;
      ctx.beginPath();
      ctx.arc(vertex.x, vertex.y, VERTEX_RADIUS, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isSelected ? '#ec4899' : '#a855f7';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Vertex label
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(vertex.id, vertex.x, vertex.y);
    });
  };

  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const clickedVertexIndex = findVertexAt(x, y);

    if (mode === 'vertex') {
      if (clickedVertexIndex === null) {
        // Add new vertex
        const newVertex = {
          id: String.fromCharCode(65 + vertices.length),
          x,
          y
        };
        setVertices([...vertices, newVertex]);
      }
    } else if (mode === 'edge') {
      if (clickedVertexIndex !== null) {
        if (selectedVertex === null) {
          setSelectedVertex(clickedVertexIndex);
        } else if (selectedVertex !== clickedVertexIndex) {
          // Check if edge already exists
          const edgeExists = edges.some(
            edge => 
              (edge.from === selectedVertex && edge.to === clickedVertexIndex) ||
              (edge.from === clickedVertexIndex && edge.to === selectedVertex)
          );

          if (!edgeExists) {
            setEdges([...edges, { from: selectedVertex, to: clickedVertexIndex }]);
          }
          setSelectedVertex(null);
        } else {
          setSelectedVertex(null);
        }
      } else {
        setSelectedVertex(null);
      }
    }
  };

  const handleCanvasMove = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const vertexIndex = findVertexAt(x, y);
    setHoveredVertex(vertexIndex);
  };

  const findVertexAt = (x, y) => {
    for (let i = vertices.length - 1; i >= 0; i--) {
      const vertex = vertices[i];
      const distance = Math.sqrt((x - vertex.x) ** 2 + (y - vertex.y) ** 2);
      if (distance <= VERTEX_RADIUS) {
        return i;
      }
    }
    return null;
  };

  const clearGraph = () => {
    setVertices([]);
    setEdges([]);
    setSelectedVertex(null);
    setFaces(1);
  };

  const resetToExample = () => {
    // Create a simple planar graph example
    const exampleVertices = [
      { id: 'A', x: 200, y: 150 },
      { id: 'B', x: 400, y: 150 },
      { id: 'C', x: 600, y: 150 },
      { id: 'D', x: 400, y: 350 }
    ];
    const exampleEdges = [
      { from: 0, to: 1 },
      { from: 1, to: 2 },
      { from: 1, to: 3 },
      { from: 0, to: 3 },
      { from: 2, to: 3 }
    ];
    setVertices(exampleVertices);
    setEdges(exampleEdges);
    setSelectedVertex(null);
  };

  const V = vertices.length;
  const E = edges.length;
  const F = faces;
  const eulerResult = V - E + F;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-pink-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Graph Simulator
          </h1>
          <p className="text-purple-700 text-lg">V − E + F = 2</p>
        </div>

        {showInfo && (
          <div className="bg-white/80 backdrop-blur rounded-2xl p-6 mb-6 shadow-lg border-2 border-pink-200">
            <div className="flex items-start gap-3">
              <Info className="text-purple-600 flex-shrink-0 mt-1" size={24} />
              <div>
                <h3 className="font-bold text-purple-900 mb-2">How to use:</h3>
                <ul className="text-purple-800 space-y-1 text-sm">
                  <li><strong>Add Vertices:</strong> Click "Add Vertex" mode and click anywhere on the canvas</li>
                  <li><strong>Add Edges:</strong> Click "Add Edge" mode, then click two vertices to connect them</li>
                  <li><strong>Euler's Formula:</strong> For planar graphs, V − E + F = 2 (where F includes the outer face)</li>
                </ul>
                <button 
                  onClick={() => setShowInfo(false)}
                  className="text-pink-600 text-sm mt-2 hover:underline"
                >
                  Got it!
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white/90 backdrop-blur rounded-2xl p-6 shadow-2xl border-2 border-purple-200">
          <div className="flex gap-4 mb-4 flex-wrap">
            <button
              onClick={() => { setMode('vertex'); setSelectedVertex(null); }}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                mode === 'vertex'
                  ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg'
                  : 'bg-pink-100 text-purple-700 hover:bg-pink-200'
              }`}
            >
              Add Vertex
            </button>
            <button
              onClick={() => { setMode('edge'); setSelectedVertex(null); }}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                mode === 'edge'
                  ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg'
                  : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
              }`}
            >
              Add Edge
            </button>
            <button
              onClick={resetToExample}
              className="px-6 py-3 rounded-xl font-semibold bg-purple-100 text-purple-700 hover:bg-purple-200 transition-all flex items-center gap-2"
            >
              <RotateCcw size={18} />
              Example
            </button>
            <button
              onClick={clearGraph}
              className="px-6 py-3 rounded-xl font-semibold bg-pink-100 text-pink-700 hover:bg-pink-200 transition-all flex items-center gap-2"
            >
              <Trash2 size={18} />
              Clear
            </button>
          </div>

          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            onClick={handleCanvasClick}
            onMouseMove={handleCanvasMove}
            className="border-4 border-purple-300 rounded-xl cursor-crosshair shadow-inner bg-gradient-to-br from-pink-50 to-purple-50"
          />

          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-pink-100 to-pink-200 p-4 rounded-xl text-center shadow-md">
              <div className="text-pink-700 font-semibold mb-1">Vertices (V)</div>
              <div className="text-4xl font-bold text-pink-900">{V}</div>
            </div>
            <div className="bg-gradient-to-br from-purple-100 to-purple-200 p-4 rounded-xl text-center shadow-md">
              <div className="text-purple-700 font-semibold mb-1">Edges (E)</div>
              <div className="text-4xl font-bold text-purple-900">{E}</div>
            </div>
            <div className="bg-gradient-to-br from-pink-100 to-purple-200 p-4 rounded-xl text-center shadow-md">
              <div className="text-purple-700 font-semibold mb-1">Faces (F)</div>
              <div className="text-4xl font-bold text-purple-900">{F}</div>
            </div>
            <div className={`p-4 rounded-xl text-center shadow-md ${
              eulerResult === 2 && V > 0
                ? 'bg-gradient-to-br from-green-100 to-emerald-200'
                : 'bg-gradient-to-br from-pink-200 to-purple-300'
            }`}>
              <div className="text-purple-900 font-semibold mb-1">V − E + F</div>
              <div className={`text-4xl font-bold ${
                eulerResult === 2 && V > 0 ? 'text-green-700' : 'text-purple-900'
              }`}>
                {V > 0 ? eulerResult : '−'}
              </div>
              {eulerResult === 2 && V > 0 && (
                <div className="text-green-700 text-sm mt-1 font-semibold">✓ Valid!</div>
              )}
            </div>
          </div>

          <div className="mt-4 text-center text-purple-700 text-sm">
            {mode === 'edge' && selectedVertex !== null && (
              <p className="font-semibold">Click another vertex to create an edge</p>
            )}
            {V === 0 && (
              <p className="italic">Start by adding vertices to the canvas</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
