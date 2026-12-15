"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

// Three.js needs the browser, so the 3D scene is only rendered on the client.
const Scene = dynamic(() => import("./scene/Scene"), {
  ssr: false,
  loading: () => <div className="loading">Hanging the ornaments…</div>,
});

export default function Experience() {
  const [trainRunning, setTrainRunning] = useState(true);
  const [snowing, setSnowing] = useState(true);

  return (
    <main>
      <div className="stage">
        <Scene trainRunning={trainRunning} snowing={snowing} />
      </div>

      <div className="overlay">
        <header>
          <h1 className="title">Merry Christmas</h1>
          <p className="subtitle">a little toy train, a lot of snow</p>
        </header>

        <footer className="controls">
          <button onClick={() => setTrainRunning((v) => !v)}>
            {trainRunning ? "Stop the train" : "Start the train"}
          </button>
          <button onClick={() => setSnowing((v) => !v)}>
            {snowing ? "Stop the snow" : "Let it snow"}
          </button>
          <span className="hint">Drag to look around, scroll to zoom</span>
        </footer>
      </div>
    </main>
  );
}
