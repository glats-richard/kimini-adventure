"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";

/* ========== Types ========== */
interface Step {
  id: number;
  label: string;
  sublabel: string;
  icon: string;
  stage: 1 | 2;
  color: string;
  action?: string;
  actionUrl?: string;
}

type StepState = "locked" | "active" | "completed";

/* ========== Step Data — Figma 有料転換施策ページ faithful ========== */
const STEPS: Step[] = [
  // Stage 1 — はじまりの森
  { id: 1, label: "フォニックス", sublabel: "音の練習をしよう", icon: "🔤", stage: 1, color: "#06d6a0" },
  { id: 2, label: "三種の神器", sublabel: "基本フレーズを覚えよう", icon: "📖", stage: 1, color: "#4cc9f0" },
  { id: 3, label: "マイクチェック", sublabel: "マイクの設定をしよう", icon: "🎤", stage: 1, color: "#ff9f43" },
  { id: 4, label: "予習教材", sublabel: "レッスンの準備をしよう", icon: "📚", stage: 1, color: "#a78bfa", action: "教材を見る", actionUrl: "https://help.kimini.online" },
  { id: 5, label: "レッスン予約", sublabel: "最初のレッスンを予約！", icon: "📅", stage: 1, color: "#ff6b9d", action: "予約する" },
  // Stage 2 — 冒険の世界
  { id: 6, label: "レッスン受講", sublabel: "レッスンを受けよう", icon: "🎓", stage: 2, color: "#f472b6" },
  { id: 7, label: "録画で復習", sublabel: "レッスンを振り返ろう", icon: "🎬", stage: 2, color: "#34d399", action: "録画を見る" },
  { id: 8, label: "次回の予約", sublabel: "次のレッスンを決めよう", icon: "🗓️", stage: 2, color: "#ffd93d", action: "予約する" },
  { id: 9, label: "アルファベット", sublabel: "シートで練習しよう", icon: "✏️", stage: 2, color: "#c084fc" },
  { id: 10, label: "冒険の仲間", sublabel: "LINEで応援を受けよう", icon: "💚", stage: 2, color: "#06c755" },
];

const STAGE_NAMES: Record<number, { name: string; emoji: string; desc: string }> = {
  1: { name: "はじまりの森", emoji: "🌳", desc: "英語学習の第一歩！基礎を固めよう" },
  2: { name: "冒険の世界", emoji: "🌍", desc: "実践で英語を使ってみよう" },
};

/* ========== Component ========== */
export default function KiminiAdventure() {
  const [stepStates, setStepStates] = useState<StepState[]>(
    STEPS.map((_, i) => (i === 0 ? "active" : "locked"))
  );
  const [showStageClear, setShowStageClear] = useState<number | null>(null);
  const [showLinePopup, setShowLinePopup] = useState(false);
  const [showHatch, setShowHatch] = useState(false);
  const [hatchStep, setHatchStep] = useState<Step | null>(null);
  const [sparkles, setSparkles] = useState<{ x: number; y: number; id: number }[]>([]);
  const [selectedStep, setSelectedStep] = useState<Step | null>(null);
  const [showDetailPopup, setShowDetailPopup] = useState(false);
  const [eggHatched, setEggHatched] = useState(false);
  const sparkleId = useRef(0);
  const mapRef = useRef<HTMLDivElement>(null);

  const completedCount = stepStates.filter((s) => s === "completed").length;
  const totalSteps = STEPS.length;
  const progress = (completedCount / totalSteps) * 100;

  const stage1Steps = STEPS.filter(s => s.stage === 1);
  const stage2Steps = STEPS.filter(s => s.stage === 2);
  const stage1Done = stage1Steps.every((_, i) => stepStates[i] === "completed");
  const allDone = stepStates.every((s) => s === "completed");

  /* ---- Step click ---- */
  const handleStepClick = useCallback(
    (step: Step, index: number) => {
      if (stepStates[index] === "locked") return;

      if (stepStates[index] === "active") {
        // Show detail popup
        setSelectedStep(step);
        setShowDetailPopup(true);
      }
    },
    [stepStates]
  );

  /* ---- Complete step ---- */
  const completeStep = useCallback(
    (step: Step, index: number) => {
      // Sparkles
      const rect = mapRef.current?.getBoundingClientRect();
      if (rect) {
        const el = document.querySelector(`[data-step-id="${step.id}"]`);
        if (el) {
          const elRect = el.getBoundingClientRect();
          const sx = elRect.left - rect.left + elRect.width / 2;
          const sy = elRect.top - rect.top + elRect.height / 2;
          const newSparkles = Array.from({ length: 12 }, (_, i) => ({
            x: sx + (Math.random() - 0.5) * 160,
            y: sy + (Math.random() - 0.5) * 160,
            id: sparkleId.current + i,
          }));
          sparkleId.current += 12;
          setSparkles((prev) => [...prev, ...newSparkles]);
          setTimeout(() => {
            setSparkles((prev) => prev.filter((s) => !newSparkles.some((n) => n.id === s.id)));
          }, 1200);
        }
      }

      // Hatch animation
      setHatchStep(step);
      setShowHatch(true);
      setShowDetailPopup(false);

      setTimeout(() => {
        setShowHatch(false);
        setHatchStep(null);

        setStepStates((prev) => {
          const next = [...prev];
          next[index] = "completed";
          if (index + 1 < next.length) {
            next[index + 1] = "active";
          }
          return next;
        });

        // Stage 1 clear → egg hatch + LINE popup
        if (step.id === 5) {
          setTimeout(() => setShowStageClear(1), 500);
          setTimeout(() => {
            setShowStageClear(null);
            setEggHatched(true);
            setShowLinePopup(true);
            setTimeout(() => setShowLinePopup(false), 6000);
          }, 3500);
        }

        // All done
        if (step.id === 10) {
          setTimeout(() => setShowStageClear(2), 500);
        }
      }, 2000);
    },
    []
  );

  /* ---- Zigzag positions for steps ---- */
  const getStepPosition = (index: number, total: number) => {
    const isLeft = index % 2 === 0;
    return {
      left: isLeft ? "18%" : "72%",
      transform: isLeft ? "translateX(-50%)" : "translateX(-50%)",
    };
  };

  return (
    <div className="adventure-app">
      {/* ======== Progress Bar ======== */}
      <header className="progress-header">
        <div className="progress-inner">
          <div className="progress-top">
            <span className="progress-title">🐣 Kimini Adventure</span>
            <span className="progress-count">{completedCount}/{totalSteps}</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </header>

      {/* ======== Hero ======== */}
      <section className="hero">
        <div className="hero-clouds">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="cloud" style={{
              top: `${10 + i * 20}%`,
              animationDuration: `${35 + i * 8}s`,
              fontSize: `${32 + i * 6}px`,
            }}>☁️</div>
          ))}
        </div>
        <h1 className="hero-title">Kimini Adventure</h1>
        <p className="hero-sub">英語学習の冒険に出発しよう！</p>
        <div className="hero-egg">
          <div className={`egg ${eggHatched ? "hatched" : ""} ${completedCount > 0 ? "wobbling" : ""}`}>
            {eggHatched ? "🐣" : "🥚"}
          </div>
          {eggHatched && <div className="egg-message">たまごがかえったよ！</div>}
        </div>
      </section>

      {/* ======== Stages ======== */}
      {[1, 2].map((stageNum) => {
        const stage = STAGE_NAMES[stageNum];
        const steps = STEPS.filter(s => s.stage === stageNum);
        const startIdx = stageNum === 1 ? 0 : stage1Steps.length;
        const isStageLocked = stageNum === 2 && !stage1Done;

        return (
          <section key={stageNum} className={`stage-section ${isStageLocked ? "stage-locked" : ""}`}
            style={{
              backgroundImage: stageNum === 1
                ? "url('/kimini-adventure/assets/figma/bkg_1.png')" 
                : "url('/kimini-adventure/assets/figma/bkg_2.png')",
              backgroundSize: "cover",
              backgroundPosition: "center top",
              backgroundRepeat: "no-repeat",
            }}
          >
            <div className="stage-content">
            {/* Stage header */}
            <div className="stage-header">
              <div className="stage-badge" style={{
                background: stageNum === 1
                  ? "linear-gradient(135deg, #06d6a0, #34d399)"
                  : "linear-gradient(135deg, #a78bfa, #c084fc)"
              }}>
                STAGE {stageNum}
              </div>
              <h2 className="stage-name">{stage.emoji} {stage.name}</h2>
              <p className="stage-desc">{stage.desc}</p>
              {isStageLocked && (
                <div className="stage-lock-msg">🔒 STAGE 1 をクリアすると解放されます</div>
              )}
            </div>
            </div>

            {/* Steps */}
            <div className="steps-container" ref={stageNum === 1 ? mapRef : undefined}>
              {/* Winding path SVG */}
              <svg className="path-svg" viewBox="0 0 400 600" preserveAspectRatio="none">
                <path
                  d={steps.map((_, i) => {
                    const y = 60 + i * 120;
                    const x = i % 2 === 0 ? 80 : 320;
                    if (i === 0) return `M ${x} ${y}`;
                    const prevY = 60 + (i - 1) * 120;
                    const prevX = (i - 1) % 2 === 0 ? 80 : 320;
                    return `C ${prevX} ${(prevY + y) / 2}, ${x} ${(prevY + y) / 2}, ${x} ${y}`;
                  }).join(" ")}
                  fill="none"
                  stroke={isStageLocked ? "#ddd" : "#a78bfa"}
                  strokeWidth="3"
                  strokeDasharray="8 6"
                  opacity="0.5"
                />
              </svg>

              {steps.map((step, localIdx) => {
                const globalIdx = startIdx + localIdx;
                const state = stepStates[globalIdx];
                const pos = getStepPosition(localIdx, steps.length);

                return (
                  <div
                    key={step.id}
                    className={`step-wrapper ${state}`}
                    style={{ top: `${60 + localIdx * 120}px`, left: pos.left }}
                    data-step-id={step.id}
                  >
                    {/* Step node */}
                    <button
                      className={`step-node ${state}`}
                      onClick={() => handleStepClick(step, globalIdx)}
                      disabled={state === "locked"}
                    >
                      <div
                        className="step-circle"
                        style={{
                          borderColor: state !== "locked" ? step.color : "#ccc",
                          boxShadow: state !== "locked" ? `0 0 20px ${step.color}33` : "none",
                          backgroundImage: state === "completed" 
                            ? "url('/kimini-adventure/assets/figma/trasure_achieved.png')"
                            : state === "active"
                            ? `url('/kimini-adventure/assets/figma/node_pink.png')`
                            : state === "locked" && step.id <= 5
                            ? `url('/kimini-adventure/assets/figma/note_orange.png')`
                            : "none",
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                        }}
                      >
                        {state === "locked" && <span className="lock">🔒</span>}
                        {state === "completed" && <span className="check">✓</span>}
                        {state === "active" && (
                          <div className="pulse" style={{ borderColor: step.color }} />
                        )}
                      </div>
                    </button>

                    {/* Label */}
              <div className="step-info">
                <div className="step-num" style={{ color: state !== "locked" ? step.color : "#999" }}>
                  {step.id}
                </div>
                <div className="step-label" style={{ wordBreak: "keep-all", overflowWrap: "break-word" }}>
                  {step.label}
                </div>
                <div className="step-sublabel" style={{ wordBreak: "keep-all", overflowWrap: "break-word" }}>
                  {step.sublabel}
                </div>
              </div>

                    {/* ZZZ on locked */}
                    {state === "locked" && (
                      <div className="zzz-group">
                        <span className="zzz">💤</span>
                        <span className="zzz">💤</span>
                        <span className="zzz">💤</span>
                      </div>
                    )}

                    {/* Arrow on active */}
                    {state === "active" && (
                      <div className="active-arrow">▶ ここをタップ！</div>
                    )}
                  </div>
                );
              })}

              {/* Piyo characters — さらに大きく表示（2倍） */}
              <div className="piyo piyo-1">
                <Image src="/kimini-adventure/assets/figma/piyo-cheer.png" alt="ぴよ" width={240} height={240} />
              </div>
              {stageNum === 2 && (
                <div className="piyo piyo-2">
                  <Image src="/kimini-adventure/assets/figma/piyo-sit.png" alt="ぴよ" width={220} height={220} />
                </div>
              )}
              {stageNum === 1 && (
                <div className="piyo piyo-3">
                  <Image src="/kimini-adventure/assets/figma/piyo-walk.png" alt="ぴよ" width={200} height={200} />
                </div>
              )}
            </div>
          </section>
        );
      })}

      {/* ======== Sparkles ======== */}
      {sparkles.map((s) => (
        <div key={s.id} className="sparkle" style={{ left: s.x, top: s.y }}>
          ✨
        </div>
      ))}

      {/* ======== All Clear ======== */}
      {allDone && (
        <section className="all-clear">
          <div className="all-clear-inner">
            <Image src="/kimini-adventure/assets/figma/piyo-jump.png" alt="おめでとう" width={150} height={150} />
            <h2>🏆 全ステージクリア！</h2>
            <p>おめでとうございます！冒険コンプリート！</p>
          </div>
        </section>
      )}

      {/* ======== Detail Popup ======== */}
      {showDetailPopup && selectedStep && (
        <div className="overlay" onClick={() => setShowDetailPopup(false)}>
          <div 
            className="detail-popup" 
            onClick={(e) => e.stopPropagation()}
          >
            <button className="popup-close" onClick={() => setShowDetailPopup(false)}>✕</button>
            <div className="detail-content">
              <div className="step-indicator">
                <span className="step-number">{selectedStep.id}</span>
                <span className="step-total">/ {totalSteps}</span>
              </div>
              <h3 className="detail-title">
                {selectedStep.label}
              </h3>
              <p className="detail-desc">{selectedStep.sublabel}</p>
              
              <div className="progress-visual">
                <div className="progress-bar">
                  <div 
                    className="progress-fill-modal" 
                    style={{ 
                      width: `${(selectedStep.id / totalSteps) * 100}%`,
                      background: selectedStep.color 
                    }}
                  />
                </div>
                <span className="progress-text">
                  {Math.round((selectedStep.id / totalSteps) * 100)}% 完了
                </span>
              </div>

              <div className="character-message">
                <div className="character-icon">🐣</div>
                <div className="character-text">
                  {selectedStep.id === 1 && "音の練習から始めよう！フォニックスは英語の基礎だよ。一緒に頑張ろう！"}
                  {selectedStep.id === 2 && "基本フレーズを覚えて、会話の土台を作ろう！毎日少しずつ練習するのがコツだよ。"}
                  {selectedStep.id === 3 && "マイクの設定を確認して、クリアな音声でレッスンに臨もう！準備は大切だよ。"}
                  {selectedStep.id === 4 && "予習教材でレッスンの内容を確認しておこう！予習をするとレッスンがもっと楽しくなるよ。"}
                  {selectedStep.id === 5 && "いよいよレッスン予約！ワクワクするね！新しい先生との出会いが待っているよ。"}
                </div>
              </div>

              <div className="action-buttons">
                {selectedStep.action && (
                  <a
                    href={selectedStep.actionUrl || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="detail-action"
                    style={{ background: selectedStep.color }}
                  >
                    {selectedStep.action} →
                  </a>
                )}
                <button
                  className="detail-complete"
                  style={{ background: selectedStep.color }}
                  onClick={() => {
                    const idx = STEPS.findIndex(s => s.id === selectedStep.id);
                    completeStep(selectedStep, idx);
                  }}
                >
                  ✓ 完了にする
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======== Hatch Animation ======== */}
      {showHatch && hatchStep && (
        <div className="overlay hatch-overlay">
          <div className="hatch-content">
            <div className="hatch-egg">
              <div className="hatch-emoji">{hatchStep.icon}</div>
            </div>
            <div className="hatch-text">STEP {hatchStep.id} クリア！</div>
            <div className="hatch-label">{hatchStep.label}</div>
          </div>
        </div>
      )}

      {/* ======== Stage Clear Overlay ======== */}
      {showStageClear && (
        <div className="overlay" onClick={() => setShowStageClear(null)}>
          <div className="stage-clear-card">
            <div className="confetti-container">
              {[...Array(30)].map((_, i) => (
                <div key={i} className="confetti" style={{
                  left: `${Math.random() * 100}%`,
                  background: ["#ff6b9d", "#4cc9f0", "#ff9f43", "#06d6a0", "#a78bfa", "#ffd93d"][i % 6],
                  animationDuration: `${2 + Math.random() * 2}s`,
                  animationDelay: `${Math.random() * 1.5}s`,
                }} />
              ))}
            </div>
            <div className="clear-emoji">{showStageClear === 1 ? "🎉" : "🏆"}</div>
            <h2 className="clear-title">STAGE {showStageClear} CLEAR!</h2>
            <p className="clear-desc">
              {showStageClear === 1
                ? "はじまりの森を制覇！たまごがかえったよ！"
                : "全ステップクリア！おめでとう！🎊"}
            </p>
            {showStageClear === 1 && (
              <div className="clear-next">→ STAGE 2「冒険の世界」が解放！</div>
            )}
          </div>
        </div>
      )}

      {/* ======== LINE Popup ======== */}
      {showLinePopup && (
        <div className="overlay" onClick={() => setShowLinePopup(false)}>
          <div className="line-card">
            <button className="popup-close" onClick={() => setShowLinePopup(false)}>✕</button>
            <div className="line-icon">💚</div>
            <h3 className="line-title">冒険サポーター登録</h3>
            <p className="line-desc">
              LINEで進捗をシェアして<br />仲間と一緒に学習を続けよう！
            </p>
            <div className="line-btn">LINE で登録する</div>
            <div className="line-timer" style={{ animationDuration: "6s" }} />
          </div>
        </div>
      )}

      {/* ======== Footer ======== */}
      <footer className="footer">
        Kimini Adventure © 2026 — 英語学習を冒険に変えよう
      </footer>
    </div>
  );
}
