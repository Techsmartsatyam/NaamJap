import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { useAppStore } from '../stores/useAppStore';

export function AnalyticsPage() {
  const { events, lifetimeCounts, mantras } = useAppStore();
  const [range, setRange] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const totalLifetime = Object.values(lifetimeCounts).reduce((a, b) => a + b, 0);
  const completedMalas = Math.floor(totalLifetime / 108);

  const chartData = useMemo(() => {
    const map = new Map<string, number>();
    for (const ev of events) {
      const date = ev.timestamp.slice(0, 10);
      const key =
        range === 'daily'
          ? date
          : range === 'weekly'
            ? `W-${date.slice(0, 7)}-${Math.ceil(Number(date.slice(8, 10)) / 7)}`
            : date.slice(0, 7);
      map.set(key, (map.get(key) || 0) + ev.delta);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([label, count]) => ({ label, count }));
  }, [events, range]);

  const calendarDays = useMemo(() => {
    const map = new Map<string, number>();
    for (const ev of events) {
      const d = ev.timestamp.slice(0, 10);
      map.set(d, (map.get(d) || 0) + ev.delta);
    }
    return Array.from(map.entries()).sort(([a], [b]) => b.localeCompare(a));
  }, [events]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#803D45]">Personal Analytics</h2>
          <p className="text-xs text-[#392B25]/70">
            Calculated from your actual locally recorded Naam Jap events.
          </p>
        </div>
        <div className="flex gap-1 bg-[#FFFDF7] p-1 rounded-xl border border-[#E8A34B]/30">
          {(['daily', 'weekly', 'monthly'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize ${
                range === r ? 'bg-[#803D45] text-white' : 'text-[#392B25]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30">
          <p className="text-xs text-[#392B25]/70">Lifetime Jap Count</p>
          <p className="text-3xl font-bold text-[#803D45]">{totalLifetime}</p>
        </div>
        <div className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30">
          <p className="text-xs text-[#392B25]/70">Completed Malas (108)</p>
          <p className="text-3xl font-bold text-[#28665B]">{completedMalas}</p>
        </div>
        <div className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30">
          <p className="text-xs text-[#392B25]/70">Recorded Events</p>
          <p className="text-3xl font-bold text-[#E8A34B]">{events.length}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30">
        <h3 className="font-semibold text-[#803D45] mb-4 capitalize">{range} Jap Activity</h3>
        {chartData.length === 0 ? (
          <p className="text-sm text-[#392B25]/70 py-10 text-center">
            No Naam Jap activity recorded yet. Visit Naam Jap to start counting.
          </p>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8A34B" strokeOpacity={0.2} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#803D45" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Mantra Breakdown + Calendar History */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30">
          <h3 className="font-semibold text-[#803D45] mb-3">Mantra-wise Lifetime Counts</h3>
          <div className="space-y-2">
            {mantras.map((m) => (
              <div
                key={m.id}
                className="flex justify-between items-center text-sm bg-[#FFF8E7] px-3 py-2 rounded-xl"
              >
                <span>{m.label}</span>
                <span className="font-bold text-[#28665B]">{lifetimeCounts[m.id] || 0}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30">
          <h3 className="font-semibold text-[#803D45] mb-3">Calendar History</h3>
          {calendarDays.length === 0 ? (
            <p className="text-sm text-[#392B25]/70">No dates recorded yet.</p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {calendarDays.map(([date, count]) => (
                <div
                  key={date}
                  className="flex justify-between items-center text-sm bg-[#FFF8E7] px-3 py-2 rounded-xl"
                >
                  <span>{date}</span>
                  <span className="font-semibold text-[#803D45]">{count} japs</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
