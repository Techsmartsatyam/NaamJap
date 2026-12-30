import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search } from 'lucide-react';
import { apiFetch } from '../services/api';
import type { Granth } from '../types';

export function GranthLibraryPage() {
  const [granths, setGranths] = useState<Granth[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<Granth[]>('/content/granths')
      .then(setGranths)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load library'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#803D45]">Digital Dharmik Granth Library</h2>
          <p className="text-xs text-[#392B25]/70">
            10 traditional categories. Verified sample verses are available for selected granths;
            unavailable texts are honestly labeled.
          </p>
        </div>
        <Link
          to="/search"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#28665B] text-white text-xs font-medium"
        >
          <Search className="w-4 h-4" /> Search Granths
        </Link>
      </div>

      {loading && <p className="text-sm text-[#392B25]/70">Loading granth catalog...</p>}
      {error && <p className="text-sm text-[#803D45]">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {granths.map((g) => (
          <Link
            key={g.id}
            to={`/granth/${g.id}`}
            className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30 hover:border-[#803D45]/50 transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#28665B]">
                  {g.category}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                    g.availability === 'sample_available'
                      ? 'bg-[#28665B]/15 text-[#28665B]'
                      : 'bg-[#E8A34B]/20 text-[#392B25]'
                  }`}
                >
                  {g.availability === 'sample_available' ? 'Sample Available' : 'Catalog Only'}
                </span>
              </div>
              <h3 className="font-bold text-lg text-[#803D45] flex items-center gap-2">
                <BookOpen className="w-4 h-4 shrink-0" />
                {g.title}
              </h3>
              <p className="text-sm text-[#392B25]/80 mt-0.5">{g.titleHindi}</p>
              <p className="text-xs text-[#392B25]/70 mt-2">{g.description}</p>
            </div>
            <p className="text-[11px] text-[#392B25]/60 mt-3 pt-2 border-t border-[#E8A34B]/20">
              Edition: {g.sourceEdition}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
