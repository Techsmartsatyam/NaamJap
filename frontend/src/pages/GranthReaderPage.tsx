import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, Minus, Plus } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import type { Chapter, Granth, Verse } from '../types';

export function GranthReaderPage() {
  const { id } = useParams<{ id: string }>();
  const { bookmarks, toggleBookmark, readingProgress, setReadingProgress } = useAppStore();
  const [data, setData] = useState<{ granth: Granth; chapters: Chapter[]; verses: Verse[] } | null>(
    null
  );
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [fontSize, setFontSize] = useState(16);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    apiFetch<{ granth: Granth; chapters: Chapter[]; verses: Verse[] }>(`/content/granths/${id}`)
      .then((res) => {
        setData(res);
        if (res.chapters.length > 0) {
          setSelectedChapter(res.chapters[0].number);
        }
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load granth'));
  }, [id]);

  if (error) {
    return (
      <div className="space-y-4">
        <Link to="/granth" className="inline-flex items-center gap-1 text-sm text-[#803D45]">
          <ArrowLeft className="w-4 h-4" /> Back to Library
        </Link>
        <p className="text-sm text-[#803D45]">{error}</p>
      </div>
    );
  }

  if (!data) {
    return <p className="text-sm text-[#392B25]/70">Loading granth...</p>;
  }

  const visibleVerses = selectedChapter
    ? data.verses.filter((v) => v.chapterNumber === selectedChapter)
    : data.verses;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/granth" className="inline-flex items-center gap-1 text-xs text-[#28665B] mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Library
          </Link>
          <h2 className="text-2xl font-bold text-[#803D45]">{data.granth.title}</h2>
          <p className="text-xs text-[#392B25]/70">
            {data.granth.titleHindi} • Source: {data.granth.sourceEdition}
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#FFFDF7] px-3 py-1.5 rounded-xl border border-[#E8A34B]/30">
          <span className="text-xs">Font</span>
          <button
            onClick={() => setFontSize((f) => Math.max(13, f - 2))}
            className="p-1 rounded hover:bg-[#FFF8E7]"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs font-semibold">{fontSize}px</span>
          <button
            onClick={() => setFontSize((f) => Math.min(24, f + 2))}
            className="p-1 rounded hover:bg-[#FFF8E7]"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {data.granth.availability === 'catalog_only' ? (
        <div className="bg-[#FFFDF7] rounded-2xl p-6 border border-[#E8A34B]/30 text-sm text-[#392B25]/80">
          <p className="font-semibold text-[#803D45] mb-1">Content Not Yet Loaded in Demo v0.1</p>
          <p>{data.granth.description}</p>
        </div>
      ) : (
        <>
          {/* Chapter Tabs */}
          {data.chapters.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {data.chapters.map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => setSelectedChapter(ch.number)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium ${
                    selectedChapter === ch.number
                      ? 'bg-[#803D45] text-white'
                      : 'bg-[#FFFDF7] border border-[#E8A34B]/30'
                  }`}
                >
                  Ch {ch.number}: {ch.title}
                </button>
              ))}
            </div>
          )}

          {/* Verses */}
          <div className="space-y-4">
            {visibleVerses.map((v, idx) => {
              const isBookmarked = bookmarks.includes(v.id);
              const isLastRead = readingProgress[data.granth.id] === idx;
              return (
                <div
                  key={v.id}
                  className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30 space-y-3"
                  style={{ fontSize: `${fontSize}px` }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#28665B]">
                      Chapter {v.chapterNumber} • Verse {v.verseNumber}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setReadingProgress(data.granth.id, idx)}
                        className={`px-2.5 py-1 rounded-lg text-xs ${
                          isLastRead
                            ? 'bg-[#28665B] text-white'
                            : 'bg-[#FFF8E7] border border-[#E8A34B]/30'
                        }`}
                      >
                        {isLastRead ? 'Current Progress' : 'Mark Read'}
                      </button>
                      <button
                        onClick={() => toggleBookmark(v.id)}
                        className={`p-1.5 rounded-lg border ${
                          isBookmarked ? 'bg-[#803D45] text-white' : 'bg-[#FFF8E7]'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {v.sanskrit && (
                    <p className="font-semibold text-[#803D45] whitespace-pre-line leading-relaxed">
                      {v.sanskrit}
                    </p>
                  )}
                  {v.transliteration && (
                    <p className="text-xs italic text-[#392B25]/70 whitespace-pre-line">
                      {v.transliteration}
                    </p>
                  )}
                  <p className="text-[#392B25]/90 leading-relaxed">{v.hindiMeaning}</p>
                  <p className="text-[#392B25]/75 leading-relaxed">{v.englishMeaning}</p>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
