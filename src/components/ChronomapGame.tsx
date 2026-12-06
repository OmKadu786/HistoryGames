"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";
import { ArrowLeft, ArrowRight, Check, Copy, Stamp, Volume2, VolumeX } from "lucide-react";
import HistoricalMap from "@/components/HistoricalMap";
import {
  EMPTY_STATS,
  getDailyRounds,
  getRandomRound,
  readDailyStats,
  saveDailyResult,
  scoreGuess,
  utcDateKey,
  rounds,
  type ChronomapRound,
  type DailyStats,
} from "@/lib/game";
import { playReveal, playStamp, playTick, setAudioEnabled } from "@/lib/sound";

type Mode = "daily" | "practice";
type Result = { round: ChronomapRound; guess: number; score: number };

const YEAR_MIN = 1815;
const YEAR_MAX = 2025;
const MAJOR_YEARS = [1815, 1850, 1900, 1950, 2000, 2025];

function accuracyMark(score: number) {
  if (score >= 800) return "🟩";
  if (score >= 500) return "🟨";
  return "🟥";
}

export default function ChronomapGame({ mode }: { mode: Mode }) {
  const [dailyRounds, setDailyRounds] = useState<ChronomapRound[]>([]);
  const [dayKey, setDayKey] = useState("");
  const [practiceRound, setPracticeRound] = useState(rounds[0]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [guess, setGuess] = useState(1955);
  const [totalScore, setTotalScore] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [clueUsed, setClueUsed] = useState(false);
  const [roundScore, setRoundScore] = useState(0);
  const [stampPop, setStampPop] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [copied, setCopied] = useState(false);
  const [audioOn, setAudioOn] = useState(true);
  const [stats, setStats] = useState<DailyStats>(EMPTY_STATS);

  const activeRound = mode === "daily" ? dailyRounds[roundIndex] : practiceRound;
  const roundNumber = mode === "daily" ? roundIndex + 1 : roundIndex + 1;
  const yearPercent = ((guess - YEAR_MIN) / (YEAR_MAX - YEAR_MIN)) * 100;
  const nextLabel = mode === "daily"
    ? roundIndex < 4 ? "Next Round" : "Finish Gauntlet"
    : "Next Round";

  useEffect(() => {
    const today = utcDateKey();
    setDayKey(today);
    setDailyRounds(getDailyRounds(today));
    setStats(readDailyStats());
    const audioEnabled = localStorage.getItem("chronomap_audio") !== "off";
    setAudioOn(audioEnabled);
    setAudioEnabled(audioEnabled);
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;
      const interactive = target instanceof HTMLInputElement || target instanceof HTMLButtonElement || target instanceof HTMLAnchorElement;
      const gameplayFocused = target === document.body || target === document.documentElement;
      const yearSliderFocused = target instanceof HTMLInputElement && target.type === "range";
      if (event.key === "Enter" && !revealed && (gameplayFocused || yearSliderFocused)) {
        event.preventDefault();
        stampYear();
      } else if (event.code === "Space" && revealed && !interactive) {
        event.preventDefault();
        advanceRound();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const progress = useMemo(() => mode === "daily" ? `${roundNumber} / 05` : `Practice · ${String(roundNumber).padStart(2, "0")}`, [mode, roundNumber]);

  function updateGuess(value: number) {
    if (value !== guess) playTick();
    setGuess(value);
  }

  function stampYear() {
    if (!activeRound || revealed) return;
    playStamp();
    setStampPop(true);
    window.setTimeout(() => setStampPop(false), 260);
    const earned = scoreGuess(guess, activeRound.year, clueUsed ? 150 : 0);
    setRoundScore(earned);
    setTotalScore((score) => score + earned);
    setResults((current) => [...current, { round: activeRound, guess, score: earned }]);
    setRevealed(true);
    playReveal(earned);
  }

  function advanceRound() {
    if (!revealed) return;
    if (mode === "daily" && roundIndex === 4) {
      const nextStats = saveDailyResult(totalScore, dayKey);
      setStats(nextStats);
      setShowSummary(true);
      return;
    }
    setRoundIndex((index) => index + 1);
    if (mode === "practice") setPracticeRound(getRandomRound(activeRound?.id));
    setGuess(1955);
    setRevealed(false);
    setClueUsed(false);
    setRoundScore(0);
    setStampPop(false);
  }

  function revealClue() {
    if (!clueUsed && !revealed) setClueUsed(true);
  }

  function toggleAudio() {
    const next = !audioOn;
    setAudioOn(next);
    setAudioEnabled(next);
    localStorage.setItem("chronomap_audio", next ? "on" : "off");
  }

  async function copyResult() {
    const marks = results.map((result) => accuracyMark(result.score)).join("");
    const recap = `ChronoMap Daily · ${dayKey}\n${marks}\n${totalScore.toLocaleString()} / 5,000 points`;
    try {
      await navigator.clipboard.writeText(recap);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  if (!activeRound) {
    return <main className="grid h-dvh place-items-center bg-paper font-mono text-sm text-ink/60">Opening today’s archive…</main>;
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-paper">
      <header className="z-20 flex h-[52px] shrink-0 items-center justify-between gap-2 border-b border-rule/40 bg-paper px-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <Link href="/" aria-label="Return to lobby" className="inline-flex h-8 items-center gap-1 border border-rule px-2 text-[11px] font-semibold hover:border-ink sm:px-3">
            <ArrowLeft size={13} /> <span className="hidden sm:inline">Lobby</span>
          </Link>
          <div className="flex min-w-0 items-center gap-2 font-mono text-[10px] uppercase tracking-[.08em] sm:text-[11px]">
            <span className="truncate text-ink/60">Chronomap</span><span className="text-rule">/</span>
            <span className="tabular-nums text-ink">{progress}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 border border-rule/40 bg-white px-2 py-1.5 sm:px-3">
            <span className="font-mono text-[9px] uppercase text-ink/55">Score</span>
            <motion.span key={totalScore} initial={{ y: -3, opacity: .4 }} animate={{ y: 0, opacity: 1 }} className="font-mono text-xs font-bold tabular-nums text-vermilion">{totalScore.toLocaleString()}</motion.span>
          </div>
          <div className="hidden items-center gap-1.5 border border-rule/40 bg-white px-3 py-1.5 sm:flex">
            <span className="font-mono text-[9px] uppercase text-ink/55">Streak</span>
            <span className="font-mono text-xs font-bold tabular-nums text-brass">{stats.streak}</span>
          </div>
          <button type="button" onClick={toggleAudio} aria-pressed={audioOn} aria-label={audioOn ? "Turn audio off" : "Turn audio on"} className="grid h-8 w-8 place-items-center border border-rule hover:border-ink">
            {audioOn ? <Volume2 size={15} strokeWidth={1.6} /> : <VolumeX size={15} strokeWidth={1.6} />}
          </button>
        </div>
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-[1200px] flex-1 flex-col gap-2 px-3 py-2 sm:gap-3 sm:px-6 sm:py-3">
        <section className="flex shrink-0 items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="mb-1 font-mono text-[9px] uppercase tracking-[.13em] text-brass sm:text-[10px]">{activeRound.eraTag}</p>
            <h1 className="max-w-[900px] font-display text-[22px] leading-[1.08] sm:text-[29px]">{activeRound.prompt}</h1>
          </div>
          <div className="hidden shrink-0 border-l border-rule/40 pl-3 font-mono text-[10px] uppercase text-ink/55 md:block">Mode 01<br />Date the Borders</div>
        </section>

        <section aria-label="Historical border map" className="relative flex min-h-[130px] flex-1 flex-col overflow-hidden border border-ink/80 bg-white">
          <HistoricalMap key={activeRound.id} round={activeRound} clueUsed={clueUsed} onRevealClue={revealClue} />
        </section>

        <AnimatePresence initial={false}>
          {revealed && (
            <motion.section
              key="debrief"
              initial={{ opacity: 0, y: 28, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: 18, height: 0 }}
              transition={{ duration: .24, ease: [.22, 1, .36, 1] }}
              className="flex shrink-0 items-center justify-between gap-3 overflow-hidden border border-rule/50 bg-vellum px-3 py-2 sm:px-4"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="font-mono text-[10px] font-bold uppercase text-success">True Year: {activeRound.year}</span>
                  <span className="font-mono text-[10px] tabular-nums text-ink/65">{Math.abs(guess - activeRound.year)} years off · +{roundScore.toLocaleString()} pts</span>
                </div>
                <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-ink/70 sm:text-[11px]">{activeRound.historicalContext}</p>
              </div>
              <button type="button" onClick={advanceRound} className="inline-flex min-h-9 shrink-0 items-center gap-1.5 border border-vermilion bg-vermilion px-3 text-[11px] font-semibold text-white hover:bg-[#B93822] sm:px-4 sm:text-xs">
                {nextLabel}<ArrowRight size={14} />
              </button>
            </motion.section>
          )}
        </AnimatePresence>

        <section aria-label="Year timeline" className="grid shrink-0 grid-cols-[76px_1fr] items-center gap-x-3 gap-y-2 border border-rule bg-vellum p-3 sm:grid-cols-[112px_1fr] sm:p-4 lg:grid-cols-[150px_1fr_158px]">
          <div className="row-span-2 lg:row-span-1">
            <span className="block font-sans text-[9px] font-semibold uppercase tracking-wide text-ink/55">Your Estimate</span>
            <span className="block font-mono text-[25px] font-bold leading-8 tabular-nums text-vermilion sm:text-[30px]">{guess}</span>
          </div>
          <div className="relative min-w-0 px-1 sm:px-2 lg:row-span-1">
            {revealed && (
              <div className="timeline-beam" style={{ left: `${Math.min(yearPercent, ((activeRound.year - YEAR_MIN) / (YEAR_MAX - YEAR_MIN)) * 100)}%`, width: `${Math.abs(yearPercent - ((activeRound.year - YEAR_MIN) / (YEAR_MAX - YEAR_MIN)) * 100)}%` }} />
            )}
            <input
              aria-label="Select a year from 1815 to 2025"
              className={`chrono-range w-full ${stampPop ? "stamp-pop" : ""}`}
              type="range"
              min={YEAR_MIN}
              max={YEAR_MAX}
              step={1}
              value={guess}
              disabled={revealed}
              onChange={(event) => updateGuess(Number(event.target.value))}
            />
            <div className="mt-1 flex justify-between px-0.5 font-mono text-[8px] tabular-nums text-ink/55 sm:text-[9px]">
              {MAJOR_YEARS.map((year) => <span key={year}>{year}</span>)}
            </div>
          </div>
          <button
            type="button"
            disabled={revealed}
            onClick={stampYear}
            className={`col-span-2 inline-flex min-h-10 items-center justify-center gap-2 border border-vermilion bg-vermilion px-4 text-[12px] font-semibold text-white transition-colors hover:bg-[#B93822] disabled:cursor-default disabled:border-ink/25 disabled:bg-ink/15 lg:col-span-1`}
          >
            <Stamp size={15} strokeWidth={1.7} />
            {revealed ? "Year Stamped" : "Stamp Year"}
          </button>
          <div className="col-start-2 row-start-2 flex items-center justify-between gap-3 px-1 font-mono text-[9px] uppercase tracking-wide text-ink/50 lg:hidden">
            <span>1815–2025</span>
            {clueUsed && <span className="text-vermilion">Clue −150</span>}
          </div>
          <div className="hidden items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-wide text-ink/50 lg:flex">
            <span>1815–2025</span>
            {clueUsed && <span className="text-vermilion">−150</span>}
          </div>
        </section>
      </main>

      <AnimatePresence>
        {showSummary && mode === "daily" && (
          <DailySummary
            day={dayKey}
            results={results}
            score={totalScore}
            onCopy={copyResult}
            copied={copied}
            onClose={() => setShowSummary(false)}
            onRestart={() => window.location.reload()}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function DailySummary({
  day,
  results,
  score,
  onCopy,
  copied,
  onClose,
  onRestart,
}: {
  day: string;
  results: Result[];
  score: number;
  onCopy: () => void;
  copied: boolean;
  onClose: () => void;
  onRestart: () => void;
}) {
  useEffect(() => {
    if (score >= 2500) {
      confetti({ particleCount: 85, spread: 48, origin: { y: .72 }, colors: ["#971F0C", "#81551B", "#00537C", "#FCF9F4"] });
    }
  }, [score]);

  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center bg-ink/45 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.section role="dialog" aria-modal="true" aria-labelledby="summary-title" className="w-full max-w-[520px] border border-ink bg-paper p-5 sm:p-7" initial={{ y: 18, scale: .98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 12, scale: .98 }}>
        <div className="flex items-start justify-between gap-3 border-b border-rule/35 pb-4">
          <div>
            <p className="mb-1 font-mono text-[10px] uppercase tracking-[.15em] text-brass">Daily Archive · {day}</p>
            <h2 id="summary-title" className="font-display text-[32px] leading-tight">Gauntlet complete</h2>
          </div>
          <span className="border border-vermilion px-2 py-1 font-mono text-[9px] uppercase tracking-widest text-vermilion">Filed</span>
        </div>
        <p className="py-4 font-mono text-[26px] font-bold tabular-nums text-vermilion sm:text-[32px]">{score.toLocaleString()} <span className="text-base font-medium text-ink/55">/ 5,000</span></p>
        <div className="space-y-2">
          {results.map(({ round, guess: answerGuess, score: earned }, index) => (
            <div key={round.id} className="grid grid-cols-[28px_1fr_auto] items-center gap-2 border-b border-rule/20 py-2 last:border-0">
              <span className="font-mono text-[10px] tabular-nums text-ink/50">0{index + 1}</span>
              <div>
                <p className="text-[12px] font-semibold">{round.eraTag.split(" · ")[1]}</p>
                <p className="font-mono text-[10px] tabular-nums text-ink/60">You: {answerGuess} · Archive: {round.year} · ±{Math.abs(answerGuess - round.year)} yrs</p>
              </div>
              <span className="font-mono text-xs font-bold tabular-nums">{earned}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-rule/35 pt-4">
          <button type="button" onClick={onCopy} className="inline-flex min-h-9 items-center gap-2 border border-rule px-3 text-[11px] font-semibold hover:border-ink">
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copied" : "Copy Archival Result"}
          </button>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="min-h-9 px-3 text-[11px] font-semibold text-ink/70 hover:text-ink">Close</button>
            <button type="button" onClick={onRestart} className="inline-flex min-h-9 items-center gap-1.5 border border-vermilion bg-vermilion px-3 text-[11px] font-semibold text-white hover:bg-[#B93822]">Play Again<ArrowRight size={13} /></button>
          </div>
        </div>
      </motion.section>
    </motion.div>
  );
}
