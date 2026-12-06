"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock3, Compass, Flame, Layers3, ListOrdered, Map, Network, Sparkles, Volume2, VolumeX } from "lucide-react";
import { EMPTY_STATS, readDailyStats, type DailyStats } from "@/lib/game";
import { setAudioEnabled } from "@/lib/sound";

const modes = [
  { id: "01", name: "Chronomap", note: "Pinpoint the exact year", icon: Clock3, available: true },
  { id: "02", name: "Empire Footprint", note: "Match territory to ruler", icon: Map },
  { id: "03", name: "Geopolitical Heatmap", note: "Trace shifting conflict zones", icon: Compass },
  { id: "04", name: "Historical Top 5", note: "Rank events by era", icon: ListOrdered },
  { id: "05", name: "Border Imposter", note: "Spot the forged frontier", icon: Layers3 },
  { id: "06", name: "Treaty Web", note: "Connect alliances across decades", icon: Network },
];

export default function Lobby() {
  const [stats, setStats] = useState<DailyStats>(EMPTY_STATS);
  const [audioOn, setAudioOn] = useState(true);
  const [comingSoon, setComingSoon] = useState<string | null>(null);

  useEffect(() => {
    setStats(readDailyStats());
    const enabled = localStorage.getItem("chronomap_audio") !== "off";
    setAudioOn(enabled);
    setAudioEnabled(enabled);
  }, []);

  function toggleAudio() {
    const next = !audioOn;
    setAudioOn(next);
    setAudioEnabled(next);
    localStorage.setItem("chronomap_audio", next ? "on" : "off");
  }

  return (
    <div className="lobby-paper flex h-dvh flex-col overflow-hidden bg-paper">
      <header className="shrink-0 border-b border-rule/40 bg-paper">
        <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 text-ink">
            <span className="grid h-8 w-8 place-items-center border border-ink bg-white"><Compass size={18} strokeWidth={1.5} /></span>
            <span className="font-display text-[24px] leading-none">ChronoMap</span>
            <span className="hidden font-mono text-[10px] uppercase tracking-[.14em] text-ink/60 sm:inline">Archival Edition</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 border border-rule/40 bg-white px-2.5 py-1.5">
              <Flame size={13} className="text-brass" />
              <span className="hidden text-[10px] font-semibold uppercase tracking-wide text-ink/60 sm:inline">Streak</span>
              <span className="font-mono text-xs font-bold tabular-nums">{stats.streak}</span>
            </div>
            <div className="flex items-center gap-2 border border-rule/40 bg-white px-2.5 py-1.5">
              <span className="font-mono text-[10px] uppercase tracking-wide text-ink/60">Best</span>
              <span className="font-mono text-xs font-bold tabular-nums text-vermilion">{stats.bestScore.toLocaleString()}</span>
            </div>
            <button type="button" onClick={toggleAudio} aria-pressed={audioOn} aria-label={audioOn ? "Turn audio off" : "Turn audio on"} className="inline-flex items-center gap-1.5 border border-rule px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wide hover:border-ink">
              {audioOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
              <span className="hidden sm:inline">Audio {audioOn ? "On" : "Off"}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="lobby-main mx-auto flex min-h-0 w-full max-w-[1200px] flex-1 flex-col gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
        <section aria-label="Daily Gauntlet" className="lobby-hero grid shrink-0 grid-cols-1 items-center gap-4 border border-ink bg-[#F0EDE9] p-4 sm:p-5 lg:grid-cols-[1fr_290px] lg:gap-7">
          <div className="flex flex-col items-start gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-vermilion px-2 py-1 font-mono text-[10px] uppercase tracking-[.12em] text-white">Daily Feature</span>
              <span className="font-mono text-[10px] uppercase tracking-wide text-brass">5 eras · 5 rounds · 1815–2025</span>
            </div>
            <h1 className="font-display text-[32px] leading-[1.05] sm:text-[38px]">Daily 5-Era Gauntlet</h1>
            <p className="max-w-[620px] text-[13px] leading-5 text-ink/70">Five border puzzles spanning revolutions, partitions, and shifting alliances. One archival challenge, reset at midnight UTC.</p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link href="/play/daily" className="inline-flex min-h-10 items-center gap-2 border border-vermilion bg-vermilion px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#B93822]">
                Start Daily Gauntlet <ArrowRight size={15} strokeWidth={1.7} />
              </Link>
              <span className="font-mono text-[11px] tabular-nums text-ink/60">Best {stats.bestScore.toLocaleString()} / 5,000</span>
            </div>
          </div>
          <div className="hidden h-[126px] flex-col justify-between border border-rule/35 bg-white p-3 lg:flex" aria-hidden="true">
            <div className="flex justify-between font-mono text-[9px] uppercase tracking-wider text-ink/55"><span>48°N 11°E</span><span>Archive index</span></div>
            <svg viewBox="0 0 280 60" className="h-14 w-full" fill="none">
              <path d="M8 45 45 38 78 23 112 31 146 12 180 25 218 15 270 32" stroke="#971F0C" strokeWidth="1.5" />
              <path d="M0 30h280" stroke="#8D716B" strokeOpacity=".35" strokeDasharray="3 4" />
              {[45, 78, 146, 180, 218].map((x, index) => <circle key={x} cx={x} cy={[38, 23, 12, 25, 15][index]} r="3" fill={index === 2 ? "#971F0C" : "#FCF9F4"} stroke={index === 2 ? "#971F0C" : "#1C1C19"} strokeWidth="1.5" />)}
            </svg>
            <div className="flex justify-between font-mono text-[9px] tabular-nums text-ink/55"><span>1815</span><span>1871</span><span>1914</span><span>1961</span><span>2025</span></div>
          </div>
        </section>

        <section aria-label="Game Modes" className="flex min-h-0 flex-1 flex-col justify-center">
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <h2 className="text-[15px] font-semibold">Archive Modes</h2>
            <span className="font-mono text-[9px] uppercase tracking-[.12em] text-ink/55 sm:text-[10px]">Select a cartographic discipline</span>
          </div>
          <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-3 gap-2 sm:gap-3 lg:grid-cols-3 lg:grid-rows-2">
            {modes.map(({ id, name, note, icon: Icon, available }) => {
              const content = (
                <>
                  <div className="flex items-start justify-between">
                    <span className={`grid h-9 w-9 place-items-center border ${available ? "border-vermilion/40 bg-[#F6F3EE] text-vermilion" : "border-rule/35 bg-[#F6F3EE] text-ink/65"}`}><Icon size={18} strokeWidth={1.5} /></span>
                    <span className="font-mono text-[10px] tabular-nums text-ink/55">{id}</span>
                  </div>
                  <div>
                    <h3 className="mb-1 text-[13px] font-semibold leading-4 group-hover:text-vermilion sm:text-[14px]">{name}</h3>
                    <p className="text-[10px] leading-4 text-ink/60 sm:text-[11px]">{note}</p>
                  </div>
                </>
              );
              const cardClass = "mode-card group relative flex min-h-0 flex-col justify-between border border-rule/40 bg-white p-3 transition-colors duration-150 hover:border-ink focus-visible:border-vermilion sm:p-4";
              return available ? (
                <Link key={id} href="/play/chronomap" className={cardClass}>{content}</Link>
              ) : (
                <button key={id} type="button" onClick={() => { setComingSoon(id); window.setTimeout(() => setComingSoon(null), 1200); }} className={`${cardClass} text-left`}>
                  {content}
                  {comingSoon === id && <span className="absolute right-2 top-1/2 -rotate-6 border border-vermilion bg-paper px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-widest text-vermilion">Coming Soon</span>}
                </button>
              );
            })}
          </div>
        </section>
        <footer className="hidden shrink-0 items-center justify-between border-t border-rule/30 pt-2 font-mono text-[9px] uppercase tracking-[.12em] text-ink/50 sm:flex">
          <span>ChronoMap · Archive collection no. 01</span>
          <span className="inline-flex items-center gap-1"><Sparkles size={11} /> Borders are a record of change</span>
        </footer>
      </main>
    </div>
  );
}
