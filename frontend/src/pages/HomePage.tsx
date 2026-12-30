import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  Flower2,
  HelpCircle,
  Music,
  Sparkles,
  Target,
  Users,
  Bookmark,
  Share2,
} from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import type { Granth, PanchangDay, Verse } from '../types';

export function HomePage() {
  const { events, lifetimeCounts, sankalps, bookmarks, toggleBookmark } = useAppStore();
  const [dailyShlok, setDailyShlok] = useState<{ verse: Verse; granthTitle: string } | null>(null);
  const [granths, setGranths] = useState<Granth[]>([]);
  const [panchang, setPanchang] = useState<PanchangDay | null>(null);
  const [copiedCard, setCopiedCard] = useState(false);

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayCount = events
    .filter((e) => e.timestamp.startsWith(todayStr))
    .reduce((sum, e) => sum + e.delta, 0);
  const totalLifetime = Object.values(lifetimeCounts).reduce((a, b) => a + b, 0);
  const completedMalas = Math.floor(totalLifetime / 108);

  useEffect(() => {
    apiFetch<{ verse: Verse; granthTitle: string } | null>('/content/daily-shlok')
      .then(setDailyShlok)
      .catch(() => {});
    apiFetch<Granth[]>('/content/granths')
      .then((list) => setGranths(list.slice(0, 6)))
      .catch(() => {});
    apiFetch<{ allSampleDates: PanchangDay[] }>('/content/panchang')
      .then((res) => setPanchang(res.allSampleDates[0] || null))
      .catch(() => {});
  }, []);

  const handleShareShlok = async () => {
    if (!dailyShlok) return;
    const text = `${dailyShlok.granthTitle} (${dailyShlok.verse.sourceEdition})\n\n${
      dailyShlok.verse.sanskrit || ''
    }\n\n${dailyShlok.verse.englishMeaning}\n\n— Shared via Radha Naam (Demo v0.1)`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCard(true);
      setTimeout(() => setCopiedCard(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="bg-gradient-to-r from-[#803D45] to-[#683037] text-[#FFF8E7] rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#E8A34B] font-semibold">
            Radha Naam • Version 0.1
          </p>
          <h2 className="text-2xl font-bold mt-1">Radhe Radhe 🙏</h2>
          <p className="text-sm text-[#FFF8E7]/85 mt-1 max-w-xl">
            Your peaceful space for Naam Jap, verified spiritual reading, personal reflection, and
            mindful devotion.
          </p>
        </div>
        <Link
          to="/jap"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#E8A34B] text-[#392B25] font-semibold text-sm hover:opacity-95 shrink-0"
        >
          <Flower2 className="w-4 h-4" />
          Quick Start Naam Jap
        </Link>
      </section>

      {/* Stats Row */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30">
          <p className="text-xs text-[#392B25]/70">Today&apos;s Jap Count</p>
          <p className="text-3xl font-bold text-[#803D45] mt-1">{todayCount}</p>
        </div>
        <div className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30">
          <p className="text-xs text-[#392B25]/70">Completed Malas (108)</p>
          <p className="text-3xl font-bold text-[#28665B] mt-1">{completedMalas}</p>
        </div>
        <div className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30">
          <p className="text-xs text-[#392B25]/70">Lifetime Jap Count</p>
          <p className="text-3xl font-bold text-[#E8A34B] mt-1">{totalLifetime}</p>
        </div>
      </section>

      {/* Daily Shlok (Feature 13) */}
      {dailyShlok && (
        <section className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#D98BA0]/40 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#803D45]">
                Daily Shlok • Verified Sample
              </span>
              <h3 className="font-semibold text-[#392B25]">{dailyShlok.granthTitle}</h3>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => toggleBookmark(dailyShlok.verse.id)}
                className={`p-2 rounded-xl border text-xs inline-flex items-center gap-1 ${
                  bookmarks.includes(dailyShlok.verse.id)
                    ? 'bg-[#803D45] text-white border-[#803D45]'
                    : 'bg-[#FFF8E7] border-[#E8A34B]/40'
                }`}
                title="Bookmark Shlok"
              >
                <Bookmark className="w-4 h-4" />
              </button>
              <button
                onClick={handleShareShlok}
                className="p-2 rounded-xl bg-[#FFF8E7] border border-[#E8A34B]/40 text-xs inline-flex items-center gap-1"
                title="Copy Shareable Devotional Card"
              >
                <Share2 className="w-4 h-4" />
                {copiedCard && <span className="text-[#28665B] font-medium">Copied!</span>}
              </button>
            </div>
          </div>
          {dailyShlok.verse.sanskrit && (
            <p className="text-base font-medium text-[#803D45] whitespace-pre-line mb-2">
              {dailyShlok.verse.sanskrit}
            </p>
          )}
          <p className="text-sm text-[#392B25]/90 mb-1">{dailyShlok.verse.hindiMeaning}</p>
          <p className="text-sm text-[#392B25]/75">{dailyShlok.verse.englishMeaning}</p>
          <p className="text-xs text-[#28665B] mt-2 font-medium">
            Source: {dailyShlok.verse.sourceEdition}
          </p>
        </section>
      )}

      {/* Shortcuts Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link
          to="/sankalp"
          className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 hover:border-[#803D45]/50 transition-colors"
        >
          <div className="flex items-center gap-2 text-[#803D45] font-semibold mb-1">
            <Target className="w-4 h-4" /> Sankalp Progress
          </div>
          <p className="text-xs text-[#392B25]/75">
            {sankalps.length === 0
              ? 'Set gentle personal spiritual goals without pressure.'
              : `${sankalps.filter((s) => s.completed).length} of ${sankalps.length} sankalps completed.`}
          </p>
        </Link>

        <Link
          to="/audio"
          className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 hover:border-[#803D45]/50 transition-colors"
        >
          <div className="flex items-center gap-2 text-[#28665B] font-semibold mb-1">
            <Music className="w-4 h-4" /> Devotional Audio
          </div>
          <p className="text-xs text-[#392B25]/75">
            Listen to Bhajan, Aarti, Mantra & Granth Narration demos.
          </p>
        </Link>

        <Link
          to="/panchang"
          className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 hover:border-[#803D45]/50 transition-colors"
        >
          <div className="flex items-center gap-2 text-[#803D45] font-semibold mb-1">
            <Calendar className="w-4 h-4" /> Panchang Preview (Sample)
          </div>
          <p className="text-xs text-[#392B25]/75">
            {panchang ? `${panchang.tithi} • ${panchang.nakshatra}` : 'View sample Panchang & festivals.'}
          </p>
        </Link>

        <Link
          to="/ai"
          className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 hover:border-[#803D45]/50 transition-colors"
        >
          <div className="flex items-center gap-2 text-[#803D45] font-semibold mb-1">
            <Sparkles className="w-4 h-4" /> AI Spiritual Assistant
          </div>
          <p className="text-xs text-[#392B25]/75">
            Ask questions with deterministic retrieval over verified passages.
          </p>
        </Link>

        <Link
          to="/quiz"
          className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 hover:border-[#803D45]/50 transition-colors"
        >
          <div className="flex items-center gap-2 text-[#28665B] font-semibold mb-1">
            <HelpCircle className="w-4 h-4" /> Spiritual Quiz
          </div>
          <p className="text-xs text-[#392B25]/75">
            Test your knowledge with verified sample questions.
          </p>
        </Link>

        <Link
          to="/groups"
          className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 hover:border-[#803D45]/50 transition-colors"
        >
          <div className="flex items-center gap-2 text-[#803D45] font-semibold mb-1">
            <Users className="w-4 h-4" /> Collective Naam Jap
          </div>
          <p className="text-xs text-[#392B25]/75">
            Join devotional groups and contribute to shared jap counts.
          </p>
        </Link>
      </section>

      {/* Granth Categories Preview */}
      <section className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-[#803D45] flex items-center gap-2">
            <BookOpen className="w-4 h-4" /> Digital Dharmik Granth Library
          </h3>
          <Link to="/granth" className="text-xs font-semibold text-[#28665B] hover:underline">
            View All Categories →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {granths.map((g) => (
            <Link
              key={g.id}
              to={`/granth/${g.id}`}
              className="p-3 rounded-xl bg-[#FFF8E7] border border-[#E8A34B]/25 hover:border-[#803D45]/40"
            >
              <p className="text-xs font-semibold text-[#803D45]">{g.category}</p>
              <p className="text-xs text-[#392B25]/75 truncate mt-0.5">{g.title}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
