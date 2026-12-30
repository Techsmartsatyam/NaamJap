import { useState } from 'react';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';

export function SankalpPage() {
  const { sankalps, addSankalp, updateSankalp, deleteSankalp } = useAppStore();
  const [title, setTitle] = useState('');
  const [targetCount, setTargetCount] = useState(108);
  const [targetDate, setTargetDate] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addSankalp({
      title: title.trim(),
      targetCount: Math.max(1, targetCount),
      currentCount: 0,
      targetDate: targetDate || undefined,
    });
    setTitle('');
    setTargetCount(108);
    setTargetDate('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#803D45]">Sankalp System</h2>
        <p className="text-xs text-[#392B25]/70">
          Set gentle personal spiritual intentions at your own pace—no compulsory targets or pressure.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
      >
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium mb-1">Sankalp Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., 11 Malas of Radha Naam"
            className="w-full px-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Target Count</label>
          <input
            type="number"
            min={1}
            value={targetCount}
            onChange={(e) => setTargetCount(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Optional Date</label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
          />
        </div>
        <button
          type="submit"
          className="sm:col-span-4 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#803D45] text-white text-sm font-medium hover:opacity-95"
        >
          <Plus className="w-4 h-4" /> Create Sankalp
        </button>
      </form>

      <div className="space-y-3">
        {sankalps.length === 0 ? (
          <div className="bg-[#FFFDF7] rounded-2xl p-8 text-center border border-[#E8A34B]/25 text-sm text-[#392B25]/70">
            No Sankalps yet. Create one above whenever you feel inspired.
          </div>
        ) : (
          sankalps.map((s) => {
            const pct = Math.min(100, Math.round((s.currentCount / s.targetCount) * 100));
            return (
              <div
                key={s.id}
                className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-[#803D45] flex items-center gap-1.5">
                      {s.completed && <CheckCircle2 className="w-4 h-4 text-[#28665B]" />}
                      {s.title}
                    </h3>
                    {s.targetDate && (
                      <p className="text-xs text-[#392B25]/65">Target Date: {s.targetDate}</p>
                    )}
                  </div>
                  <button
                    onClick={() => deleteSankalp(s.id)}
                    className="p-1.5 text-[#803D45]/70 hover:text-[#803D45]"
                    title="Delete Sankalp"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="w-full h-2.5 bg-[#FFF8E7] rounded-full overflow-hidden border border-[#E8A34B]/25">
                  <div
                    className="h-full bg-[#28665B] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span>
                    {s.currentCount} / {s.targetCount} ({pct}%)
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateSankalp(s.id, { currentCount: s.currentCount + 108 })}
                      className="px-2.5 py-1 rounded-lg bg-[#E8A34B]/20 text-[#392B25] font-medium"
                    >
                      +108
                    </button>
                    <button
                      onClick={() =>
                        updateSankalp(s.id, { completed: !s.completed })
                      }
                      className="px-2.5 py-1 rounded-lg bg-[#28665B]/15 text-[#28665B] font-medium"
                    >
                      {s.completed ? 'Reopen' : 'Mark Complete'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
