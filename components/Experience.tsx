"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { unlockFireworkSound } from "./scene/fireworkSound";

// Three.js needs the browser, so the 3D scene is only rendered on the client.
const Scene = dynamic(() => import("./scene/Scene"), {
  ssr: false,
  loading: () => <div className="loading">Đang treo đồ trang trí…</div>,
});

export default function Experience() {
  const [trainRunning, setTrainRunning] = useState(true);
  const [snowing, setSnowing] = useState(true);
  const [fireworkCount, setFireworkCount] = useState(0);
  const [musicOn, setMusicOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Browsers only allow sound after a click, so music starts from a button press.
  const playMusic = () => {
    audioRef.current?.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false));
  };
  const toggleMusic = () => {
    if (musicOn) {
      audioRef.current?.pause();
      setMusicOn(false);
    } else {
      playMusic();
    }
  };

  return (
    <main>
      <audio ref={audioRef} src="/music.m4a" loop preload="auto" />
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
          <button onClick={toggleMusic}>{musicOn ? "Tắt nhạc" : "Bật nhạc"}</button>
          <span className="hint">Kéo để xoay, cuộn để phóng to</span>
        </footer>
      </div>

      <button className="firework-button" onClick={() => {
          unlockFireworkSound();
          setFireworkCount((n) => n + 1);
          if (!musicOn) playMusic();
        }}>
        Bấm để bất ngờ
      </button>
    </main>
  );
}
