"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

// Three.js needs the browser, so the 3D scene is only rendered on the client.
const Scene = dynamic(() => import("./scene/Scene"), {
  ssr: false,
  loading: () => <div className="loading">Đang treo đồ trang trí…</div>,
});

export default function Experience() {
  const [trainRunning, setTrainRunning] = useState(true);
  const [snowing, setSnowing] = useState(true);
  const [fireworkCount, setFireworkCount] = useState(0);

  return (
    <main>
      <div className="stage">
        <Scene trainRunning={trainRunning} snowing={snowing} fireworkCount={fireworkCount} />
      </div>

      <div className="overlay">
        <header>
          <h1 className="title">Merry Christmas, bảo bối à ^^</h1>
          <p className="subtitle">Đẹp hem cục dàng ? :3</p>
        </header>

        <footer className="controls">
          <button onClick={() => setTrainRunning((v) => !v)}>
            {trainRunning ? "Dừng tàu" : "Chạy tàu"}
          </button>
          <button onClick={() => setSnowing((v) => !v)}>
            {snowing ? "Ngừng tuyết" : "Cho tuyết rơi"}
          </button>
          <span className="hint">Kéo để xoay, cuộn để phóng to</span>
        </footer>
      </div>

      <button className="firework-button" onClick={() => setFireworkCount((n) => n + 1)}>
        Bấm để bất ngờ
      </button>
    </main>
  );
}
