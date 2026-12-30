import { useEffect, useState } from 'react';
import { Plus, Users } from 'lucide-react';
import { apiFetch } from '../services/api';
import type { CollectiveGroup } from '../types';

export function CollectiveJapPage() {
  const [groups, setGroups] = useState<CollectiveGroup[]>([]);
  const [name, setName] = useState('');
  const [mantra, setMantra] = useState('Radha Radha');
  const [joinedIds, setJoinedIds] = useState<string[]>([]);

  const loadGroups = () => {
    apiFetch<CollectiveGroup[]>('/groups').then(setGroups).catch(() => {});
  };

  useEffect(() => {
    loadGroups();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await apiFetch('/groups', {
      method: 'POST',
      body: JSON.stringify({ name: name.trim(), mantra, description: 'Shared devotional jap.' }),
    });
    setName('');
    loadGroups();
  };

  const handleJoinLeave = async (id: string, isJoined: boolean) => {
    await apiFetch(`/groups/${id}/${isJoined ? 'leave' : 'join'}`, {
      method: 'POST',
      body: JSON.stringify({ memberId: 'demo-browser-user' }),
    });
    setJoinedIds((prev) => (isJoined ? prev.filter((x) => x !== id) : [...prev, id]));
    loadGroups();
  };

  const handleContribute = async (id: string, amount: number) => {
    await apiFetch(`/groups/${id}/increment`, {
      method: 'POST',
      body: JSON.stringify({ amount }),
    });
    loadGroups();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#803D45]">Collective Naam Jap</h2>
        <p className="text-xs text-[#392B25]/70">
          Shared devotional groups. Personal devotional records remain private—no public personal
          rankings.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 flex flex-wrap gap-3 items-end"
      >
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs font-medium mb-1">Group Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Morning Radha Sangha"
            className="w-full px-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Mantra</label>
          <input
            type="text"
            value={mantra}
            onChange={(e) => setMantra(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#803D45] text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Create Group
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {groups.map((g) => {
          const isJoined = joinedIds.includes(g.id);
          return (
            <div
              key={g.id}
              className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30 space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-[#803D45]">{g.name}</h3>
                  <p className="text-xs text-[#28665B] font-medium">
                    {g.mantra} • {g.memberCount} members
                  </p>
                </div>
                <Users className="w-5 h-5 text-[#D98BA0]" />
              </div>
              <p className="text-xs text-[#392B25]/75">{g.description}</p>
              <div className="bg-[#FFF8E7] rounded-xl p-3 flex items-center justify-between">
                <span className="text-xs text-[#392B25]/70">Combined Group Count</span>
                <span className="text-xl font-bold text-[#803D45]">{g.totalCount}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleJoinLeave(g.id, isJoined)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium ${
                    isJoined ? 'bg-[#FFF8E7] border border-[#803D45]/30' : 'bg-[#28665B] text-white'
                  }`}
                >
                  {isJoined ? 'Leave Group' : 'Join Group'}
                </button>
                <button
                  onClick={() => handleContribute(g.id, 1)}
                  className="px-3 py-1.5 rounded-xl bg-[#E8A34B]/25 text-xs font-semibold"
                >
                  +1 Jap
                </button>
                <button
                  onClick={() => handleContribute(g.id, 108)}
                  className="px-3 py-1.5 rounded-xl bg-[#E8A34B]/25 text-xs font-semibold"
                >
                  +1 Mala (108)
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
