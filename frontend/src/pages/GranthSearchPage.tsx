import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { apiFetch } from '../services/api';
import type { Granth, Verse } from '../types';

export function GranthSearchPage() {
  const [query, setQuery] = useState('');
  const [granthId, setGranthId] = useState('');
  const [granths, setGranths] = useState<Granth[]>([]);
  const [results, setResults] = useState<Verse[]>([]);
  const [note, setNote] = useState('');

  useEffect(() => {
    apiFetch<Granth[]>('/content/granths').then(setGranths).catch(() => {});
    handleSearch('');
  }, []);

  const handleSearch = async (q: string, gId = granthId) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (gId) params.set('granthId', gId);
    const res = await apiFetch<{ results: Verse[]; note: string }>(
      `/content/search?${params.toString()}`
    ).catch(() => null);
    if (res) {
      setResults(res.results);
      setNote(res.note);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#803D45]">Granth Search</h2>
        <p className="text-xs text-[#392B25]/70">
          {note || 'Keyword search across Hindi, English, and Sanskrit sample verses.'}
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSearch(query, granthId);
        }}
        className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 flex flex-wrap gap-3"
      >
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#392B25]/50" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Hindi or English keywords (e.g. कर्म, duty, shanti)..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
          />
        </div>
        <select
          value={granthId}
          onChange={(e) => {
            setGranthId(e.target.value);
            handleSearch(query, e.target.value);
          }}
          className="px-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
        >
          <option value="">All Granths</option>
          {granths
            .filter((g) => g.availability === 'sample_available')
            .map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
        </select>
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-[#803D45] text-white text-sm font-medium"
        >
          Search
        </button>
      </form>

      <div className="space-y-3">
        {results.length === 0 ? (
          <p className="text-sm text-[#392B25]/70">No matching verses found.</p>
        ) : (
          results.map((v) => (
            <div
              key={v.id}
              className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 space-y-1.5"
            >
              <p className="text-xs font-semibold text-[#28665B]">{v.sourceEdition}</p>
              {v.sanskrit && (
                <p className="text-sm font-semibold text-[#803D45] whitespace-pre-line">
                  {v.sanskrit}
                </p>
              )}
              <p className="text-sm text-[#392B25]/90">{v.hindiMeaning}</p>
              <p className="text-sm text-[#392B25]/75">{v.englishMeaning}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
