"use client";

import { useState, useEffect } from "react";
import confetti from "canvas-confetti";

type AppState = "IDLE" | "LOADING" | "SUCCESS" | "MODAL";

const LOADING_TEXTS = [
  "Choo initiated",
  "collecting all targets for choo",
  "chooing all targets.",
  "almost there",
];

export default function Home() {
  const [appState, setAppState] = useState<AppState>("IDLE");
  const [loadingStep, setLoadingStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (appState === "LOADING") {
      let currentProgress = 0;
      const totalDuration = 10000; // 10 seconds
      const intervalDelay = 50;
      const progressIncrement = (intervalDelay / totalDuration) * 100;

      const progressInterval = setInterval(() => {
        currentProgress += progressIncrement;
        if (currentProgress >= 100) {
          currentProgress = 100;
          clearInterval(progressInterval);
          setAppState("SUCCESS");
        }
        setProgress(currentProgress);
      }, intervalDelay);

      // Handle text changes
      const textInterval = setInterval(() => {
        setLoadingStep((prev) => Math.min(prev + 1, LOADING_TEXTS.length - 1));
      }, totalDuration / LOADING_TEXTS.length);

      return () => {
        clearInterval(progressInterval);
        clearInterval(textInterval);
      };
    }
  }, [appState]);

  useEffect(() => {
    if (appState === "SUCCESS") {
      const audio = new Audio("/twinkle.mpeg");
      audio.play().catch((e) => console.error("Audio playback failed:", e));

      // Pastel confetti explosion
      const end = Date.now() + 2 * 1000;
      const colors = ["#ffc0cb", "#e6e6fa", "#ffdab9", "#e0ffff", "#ff85a2"];

      (function frame() {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: colors,
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: colors,
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        } else {
          setTimeout(() => setAppState("MODAL"), 1500);
        }
      })();
    }
  }, [appState]);

  const handleStart = () => {
    setAppState("LOADING");
    setLoadingStep(0);
    setProgress(0);
  };

  const handleReset = () => {
    setAppState("IDLE");
  };

  return (
    <>
      {/* Decorative Background Elements */}
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      
      {/* Main Content Area */}
      <div className="relative z-10 flex flex-col items-center justify-center w-full h-full p-4">
        
        {appState === "IDLE" && (
          <button 
            onClick={handleStart} 
            className="cute-btn"
          >
            commencing choo
          </button>
        )}

        {appState === "LOADING" && (
          <div className="glass-panel min-w-[300px] flex flex-col items-center gap-6 transition-all duration-500 opacity-100 scale-100">
            <h2 className="text-2xl font-bold text-pink-400 animate-pulse text-center min-h-[4rem] flex items-center justify-center">
              {LOADING_TEXTS[loadingStep]}
            </h2>
            
            {/* Progress Bar Container */}
            <div className="w-full h-6 bg-white/50 rounded-full overflow-hidden shadow-inner relative border border-pink-200">
              {/* Animated fill */}
              <div 
                className="h-full bg-gradient-to-r from-pink-300 via-purple-300 to-peach-300 transition-all duration-200 ease-out"
                style={{ width: `${progress}%` }}
              >
                {/* Embedded sparkles could go here, but glowing shadow handles it well */}
                <div className="absolute top-0 right-0 bottom-0 left-0 bg-white/20 animate-pulse mix-blend-overlay"></div>
              </div>
            </div>
            <p className="text-sm font-semibold text-pink-400/80">
              {Math.round(progress)}%
            </p>
          </div>
        )}

        {appState === "SUCCESS" && (
          <div className="text-center animate-[softBounce_1s_ease-in-out]">
            <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400 drop-shadow-md mb-4">
              All targets chooed ✨
            </h1>
            {Array.from({ length: 5 }).map((_, i) => (
              <div 
                key={i} 
                className="sparkle" 
                style={{ 
                  left: `${Math.random() * 80 + 10}%`, 
                  top: `${Math.random() * 80 + 10}%`,
                  animationDelay: `${Math.random() * 2}s`
                }}
              ></div>
            ))}
          </div>
        )}

        {appState === "MODAL" && (
          <>
            <div className="absolute inset-0 bg-white/30 backdrop-blur-sm z-40 transition-opacity duration-1000"></div>
            <div className="glass-panel z-50 flex flex-col items-center gap-8 animate-[softBounce_0.5s_ease-out]">
              <h2 className="text-3xl font-bold text-pink-500 drop-shadow-sm text-center">
                All targets chooed.<br />
                <span className="text-2xl font-medium text-pink-400">You can chillax now.</span>
              </h2>
              <button 
                onClick={handleReset} 
                className="cute-btn text-xl px-10 py-3"
              >
                choo again 💖
              </button>
            </div>
          </>
        )}

      </div>
    </>
  );
}
