import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  RotateCcw,
  Undo2,
  Volume2,
  VolumeX,
  Vibrate,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { VirtualMala } from '../components/VirtualMala';
import { hardwareBridge } from '../services/hardwareAbstraction';
import { useAppStore } from '../stores/useAppStore';

function playGentleTick() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

export function NaamJapPage() {
  const {
    mantras,
    selectedMantraId,
    sessionCounts,
    lifetimeCounts,
    soundEnabled,
    vibrationEnabled,
    malaAnimationEnabled,
    selectMantra,
    addCustomMantra,
    incrementJap,
    undoJap,
    resetSession,
    toggleSetting,
  } = useAppStore();

  const [customInput, setCustomInput] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const selectedMantra = mantras.find((m) => m.id === selectedMantraId) || mantras[0];
  const sessionCount = sessionCounts[selectedMantraId] || 0;
  const lifetimeCount = lifetimeCounts[selectedMantraId] || 0;
  const currentBead = sessionCount % 108;
  const completedMalas = Math.floor(sessionCount / 108);

  const handleTap = () => {
    incrementJap(1);
    if (soundEnabled) playGentleTick();
    if (vibrationEnabled && navigator.vibrate) {
      navigator.vibrate(25);
    }
  };

  useEffect(() => {
    return hardwareBridge.subscribe(() => {
      handleTap();
    });
  });

  const handleAddMantra = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    addCustomMantra(customInput);
    setCustomInput('');
  };

  return (
    <div className="space-y-6">
      {/* Mantra Selector (Feature 05) */}
      <div className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h2 className="font-semibold text-[#803D45]">Select Mantra</h2>
          <form onSubmit={handleAddMantra} className="flex gap-2">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Add custom mantra..."
              className="px-3 py-1.5 text-sm rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] focus:outline-none focus:border-[#803D45]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#28665B] text-[#FFF8E7] text-sm font-medium hover:opacity-90"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </form>
        </div>
        <div className="flex flex-wrap gap-2">
          {mantras.map((m) => {
            const active = m.id === selectedMantraId;
            return (
              <button
                key={m.id}
                onClick={() => selectMantra(m.id)}
                className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#803D45] text-[#FFF8E7]'
                    : 'bg-[#FFF8E7] text-[#392B25] border border-[#E8A34B]/30 hover:bg-[#D98BA0]/15'
                }`}
              >
                {m.label}
                {m.sanskritOrHindi ? ` (${m.sanskritOrHindi})` : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Counter + Virtual Mala */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
        <div className="bg-[#FFFDF7] rounded-2xl p-6 border border-[#E8A34B]/30 shadow-sm flex flex-col items-center text-center">
          <p className="text-sm text-[#392B25]/70 mb-1">Active Mantra</p>
          <h3 className="text-2xl font-bold text-[#803D45] mb-4">
            {selectedMantra.label}
            {selectedMantra.sanskritOrHindi ? ` • ${selectedMantra.sanskritOrHindi}` : ''}
          </h3>

          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={handleTap}
            className="w-52 h-52 rounded-full bg-gradient-to-b from-[#D98BA0]/25 to-[#E8A34B]/20 border-4 border-[#803D45] flex flex-col items-center justify-center shadow-md hover:shadow-lg transition-shadow select-none cursor-pointer"
          >
            <span className="text-5xl font-bold text-[#803D45]">{sessionCount}</span>
            <span className="text-xs uppercase tracking-wider text-[#392B25]/75 mt-2">
              Tap to Count
            </span>
          </motion.button>

          <div className="grid grid-cols-2 gap-4 w-full max-w-xs mt-5 text-sm">
            <div className="bg-[#FFF8E7] rounded-xl p-3 border border-[#E8A34B]/25">
              <p className="text-xs text-[#392B25]/70">Session Count</p>
              <p className="text-lg font-bold text-[#803D45]">{sessionCount}</p>
            </div>
            <div className="bg-[#FFF8E7] rounded-xl p-3 border border-[#E8A34B]/25">
              <p className="text-xs text-[#392B25]/70">Lifetime ({selectedMantra.label})</p>
              <p className="text-lg font-bold text-[#28665B]">{lifetimeCount}</p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap justify-center gap-2 mt-5">
            <button
              onClick={undoJap}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFF8E7] border border-[#E8A34B]/40 text-sm hover:bg-[#E8A34B]/15"
            >
              <Undo2 className="w-4 h-4" /> Undo
            </button>
            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFF8E7] border border-[#803D45]/30 text-sm text-[#803D45] hover:bg-[#803D45]/10"
              >
                <RotateCcw className="w-4 h-4" /> Reset Session
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-[#803D45]/10 px-3 py-1.5 rounded-xl">
                <span className="text-xs font-medium text-[#803D45]">Confirm reset?</span>
                <button
                  onClick={() => {
                    resetSession();
                    setConfirmReset(false);
                  }}
                  className="text-xs px-2 py-1 rounded bg-[#803D45] text-white"
                >
                  Yes
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="text-xs px-2 py-1 rounded bg-white border"
                >
                  No
                </button>
              </div>
            )}
          </div>

          {/* Sound, Vibration & Mala Animation Toggles */}
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            <button
              onClick={() => toggleSetting('soundEnabled')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                soundEnabled ? 'bg-[#28665B] text-white' : 'bg-[#FFF8E7] border border-[#E8A34B]/40'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              Sound
            </button>
            <button
              onClick={() => toggleSetting('vibrationEnabled')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                vibrationEnabled ? 'bg-[#28665B] text-white' : 'bg-[#FFF8E7] border border-[#E8A34B]/40'
              }`}
            >
              <Vibrate className="w-3.5 h-3.5" />
              Vibration
            </button>
            <button
              onClick={() => toggleSetting('malaAnimationEnabled')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                malaAnimationEnabled
                  ? 'bg-[#28665B] text-white'
                  : 'bg-[#FFF8E7] border border-[#E8A34B]/40'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Mala Animation
            </button>
          </div>
        </div>

        {/* Virtual 108-Bead Mala + Simulated Volume Button (Features 02 & 03) */}
        <div className="space-y-4">
          <div className="bg-[#FFFDF7] rounded-2xl p-6 border border-[#E8A34B]/30 shadow-sm flex flex-col items-center">
            <VirtualMala
              currentBead={currentBead}
              completedMalas={completedMalas}
              animateOnComplete={malaAnimationEnabled}
            />
          </div>

          <div className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="font-semibold text-sm text-[#803D45] flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4" /> Volume Up Button (Browser Simulation)
                </h4>
                <p className="text-xs text-[#392B25]/70 mt-0.5">
                  Simulates 1 hardware Volume Up press via <code>hardwareBridge</code>. Native Android
                  hardware key interception requires Capacitor in a later phase.
                </p>
              </div>
              <button
                onClick={() => hardwareBridge.emitSimulatedVolumeUp()}
                className="shrink-0 px-4 py-2 rounded-xl bg-[#E8A34B] text-[#392B25] font-semibold text-sm hover:opacity-90"
              >
                Vol +1
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
