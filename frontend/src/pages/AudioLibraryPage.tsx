import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Repeat, Volume2 } from 'lucide-react';
import { apiFetch } from '../services/api';
import type { AudioItem } from '../types';

export function AudioLibraryPage() {
  const [items, setItems] = useState<AudioItem[]>([]);
  const [category, setCategory] = useState<string>('All');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [speed, setSpeed] = useState(1);
  const [volume, setVolume] = useState(0.8);
  const [repeat, setRepeat] = useState(false);
  const oscRef = useRef<OscillatorNode | null>(null);

  useEffect(() => {
    apiFetch<AudioItem[]>('/content/audio').then(setItems).catch(() => {});
    return () => {
      window.speechSynthesis?.cancel();
      oscRef.current?.stop();
    };
  }, []);

  const stopAll = () => {
    window.speechSynthesis?.cancel();
    if (oscRef.current) {
      try {
        oscRef.current.stop();
      } catch {
        // ignore
      }
      oscRef.current = null;
    }
    setActiveId(null);
  };

  const playItem = (item: AudioItem) => {
    if (activeId === item.id) {
      stopAll();
      return;
    }
    stopAll();
    setActiveId(item.id);

    if (item.mode === 'tts_demo' && 'speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(item.ttsText || item.title);
      utter.rate = speed;
      utter.volume = volume;
      utter.onend = () => {
        if (repeat) {
          playItem(item);
        } else {
          setActiveId(null);
        }
      };
      window.speechSynthesis.speak(utter);
    } else if (item.mode === 'synth_tone') {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(432, ctx.currentTime);
        gain.gain.setValueAtTime(0.05 * volume, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        oscRef.current = osc;
      } catch {
        setActiveId(null);
      }
    }
  };

  const filtered = category === 'All' ? items : items.filter((i) => i.category === category);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#803D45]">Devotional Audio Library</h2>
        <p className="text-xs text-[#392B25]/70">
          Uses browser SpeechSynthesis (TTS) and Web Audio API meditation tone demonstrations—no
          unauthorized media links.
        </p>
      </div>

      {/* Controls */}
      <div className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {['All', 'Bhajan', 'Aarti', 'Mantra', 'Granth Narration'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium ${
                category === cat ? 'bg-[#803D45] text-white' : 'bg-[#FFF8E7]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs">
          <label className="flex items-center gap-1.5">
            Speed:
            <select
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="bg-[#FFF8E7] border border-[#E8A34B]/40 rounded px-2 py-1"
            >
              <option value={0.75}>0.75x</option>
              <option value={1}>1x</option>
              <option value={1.25}>1.25x</option>
            </select>
          </label>
          <label className="flex items-center gap-1.5">
            <Volume2 className="w-4 h-4" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-20"
            />
          </label>
          <button
            onClick={() => setRepeat(!repeat)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg ${
              repeat ? 'bg-[#28665B] text-white' : 'bg-[#FFF8E7]'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" /> Repeat
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((item) => {
          const playing = activeId === item.id;
          return (
            <div
              key={item.id}
              className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 flex items-center justify-between gap-4"
            >
              <div>
                <span className="text-[11px] font-semibold uppercase text-[#28665B]">
                  {item.category}
                </span>
                <h3 className="font-semibold text-[#803D45]">{item.title}</h3>
                <p className="text-xs text-[#392B25]/70">{item.artistOrSource}</p>
              </div>
              <button
                onClick={() => playItem(item)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#803D45] text-white text-sm font-medium shrink-0"
              >
                {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {playing ? 'Stop' : 'Play'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
