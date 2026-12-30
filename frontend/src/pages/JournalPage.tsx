import { useState } from 'react';
import { Plus, Search, Trash2, Lock } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';

export function JournalPage() {
  const { journal, addJournalEntry, deleteJournalEntry } = useAppStore();
  const [search, setSearch] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const filtered = journal.filter(
    (j) =>
      j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.content.toLowerCase().includes(search.toLowerCase()) ||
      j.date.includes(search)
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    addJournalEntry({ date, title: title.trim(), content: content.trim() });
    setTitle('');
    setContent('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#803D45]">Spiritual Journal</h2>
          <p className="text-xs text-[#392B25]/70 flex items-center gap-1 mt-0.5">
            <Lock className="w-3.5 h-3.5 text-[#28665B]" /> Stored privately in your local browser
            (IndexedDB). Never shared publicly.
          </p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#392B25]/50" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search entries..."
            className="pl-9 pr-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFFDF7] text-sm"
          />
        </div>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Entry title..."
            className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
            required
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
          />
        </div>
        <textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your spiritual reflections, gratitude, or meditation notes..."
          className="w-full px-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
          required
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#803D45] text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Save Private Entry
        </button>
      </form>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-[#FFFDF7] rounded-2xl p-8 text-center border border-[#E8A34B]/25 text-sm text-[#392B25]/70">
            No journal entries found.
          </div>
        ) : (
          filtered.map((entry) => (
            <div
              key={entry.id}
              className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 space-y-1.5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-medium text-[#28665B]">{entry.date}</span>
                  <h3 className="font-semibold text-[#803D45]">{entry.title}</h3>
                </div>
                <button
                  onClick={() => deleteJournalEntry(entry.id)}
                  className="p-1.5 text-[#803D45]/70 hover:text-[#803D45]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#392B25]/85 whitespace-pre-line">{entry.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
