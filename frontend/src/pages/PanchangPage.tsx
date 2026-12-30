import { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import { apiFetch } from '../services/api';
import type { PanchangDay } from '../types';

export function PanchangPage() {
  const [days, setDays] = useState<PanchangDay[]>([]);
  const [selectedDate, setSelectedDate] = useState('2026-12-19');

  useEffect(() => {
    apiFetch<{ allSampleDates: PanchangDay[] }>('/content/panchang')
      .then((res) => {
        setDays(res.allSampleDates);
        if (res.allSampleDates[0]) setSelectedDate(res.allSampleDates[0].date);
      })
      .catch(() => {});
  }, []);

  const current = days.find((d) => d.date === selectedDate);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#803D45]">Panchang & Festival Calendar</h2>
        <p className="text-xs text-[#803D45] font-medium mt-0.5">
          Demo Notice: Clearly labeled sample Panchang data for demonstration only—not live
          astronomical calculations.
        </p>
      </div>

      <div className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30 flex flex-wrap items-center gap-3">
        <Calendar className="w-5 h-5 text-[#803D45]" />
        <label className="text-sm font-medium">Select Sample Date:</label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
        />
        <div className="flex flex-wrap gap-2 ml-auto">
          {days.map((d) => (
            <button
              key={d.date}
              onClick={() => setSelectedDate(d.date)}
              className={`px-3 py-1 rounded-lg text-xs font-medium ${
                selectedDate === d.date ? 'bg-[#803D45] text-white' : 'bg-[#FFF8E7]'
              }`}
            >
              {d.date}
            </button>
          ))}
        </div>
      </div>

      {current ? (
        <div className="bg-[#FFFDF7] rounded-2xl p-6 border border-[#E8A34B]/30 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-sm">
            <div className="bg-[#FFF8E7] p-3 rounded-xl">
              <p className="text-xs text-[#392B25]/70">Tithi</p>
              <p className="font-semibold text-[#803D45]">{current.tithi}</p>
            </div>
            <div className="bg-[#FFF8E7] p-3 rounded-xl">
              <p className="text-xs text-[#392B25]/70">Nakshatra</p>
              <p className="font-semibold text-[#803D45]">{current.nakshatra}</p>
            </div>
            <div className="bg-[#FFF8E7] p-3 rounded-xl">
              <p className="text-xs text-[#392B25]/70">Paksha</p>
              <p className="font-semibold text-[#803D45]">{current.paksha}</p>
            </div>
            <div className="bg-[#FFF8E7] p-3 rounded-xl">
              <p className="text-xs text-[#392B25]/70">Yoga</p>
              <p className="font-semibold text-[#803D45]">{current.yoga}</p>
            </div>
            <div className="bg-[#FFF8E7] p-3 rounded-xl">
              <p className="text-xs text-[#392B25]/70">Karana</p>
              <p className="font-semibold text-[#803D45]">{current.karana}</p>
            </div>
          </div>

          {current.festival && (
            <div className="p-4 rounded-xl bg-[#D98BA0]/15 border border-[#D98BA0]/40">
              <h3 className="font-semibold text-[#803D45]">{current.festival}</h3>
              <p className="text-xs text-[#392B25]/80 mt-1">{current.festivalDescription}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-[#FFFDF7] rounded-2xl p-6 border border-[#E8A34B]/30 text-sm text-[#392B25]/70">
          No sample Panchang entry for {selectedDate}. Try one of the sample dates above.
        </div>
      )}
    </div>
  );
}
