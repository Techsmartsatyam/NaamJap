import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import type { Granth } from '../types';

interface AdminOverview {
  granthCount: number;
  verseCount: number;
  audioCount: number;
  quizCount: number;
  panchangCount: number;
  aiFeedbackCount: number;
  auditLogs: Array<{
    id: string;
    actorId: string;
    actorRole: string;
    action: string;
    target: string;
    timestamp: string;
  }>;
}

export function AdminDashboardPage() {
  const { user, token } = useAppStore();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [granths, setGranths] = useState<Granth[]>([]);
  const [error, setError] = useState('');

  const loadAdminData = async () => {
    if (!token) return;
    setError('');
    try {
      const [ov, gr] = await Promise.all([
        apiFetch<AdminOverview>('/admin/overview', { token }),
        apiFetch<Granth[]>('/admin/granths', { token }),
      ]);
      setOverview(ov);
      setGranths(gr);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin access denied');
    }
  };

  useEffect(() => {
    if (token && user?.role === 'admin') {
      void loadAdminData();
    }
  }, [token, user?.role]);

  const toggleGranthStatus = async (g: Granth) => {
    if (!token) return;
    const nextStatus = g.status === 'published' ? 'draft' : 'published';
    await apiFetch(`/admin/granths/${g.id}/status`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ status: nextStatus }),
    });
    void loadAdminData();
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="bg-[#FFFDF7] rounded-2xl p-6 border border-[#803D45]/30 space-y-3">
        <div className="flex items-center gap-2 text-[#803D45] font-bold text-lg">
          <ShieldAlert className="w-5 h-5" /> Administrative Access Restricted
        </div>
        <p className="text-sm text-[#392B25]/80">
          This dashboard is protected by server-side role checks. Please sign in as{' '}
          <strong>Admin (Demo)</strong> on the Profile page using demo passcode{' '}
          <code>RADHA-ADMIN-DEMO</code>.
        </p>
        <Link
          to="/profile"
          className="inline-block px-4 py-2 rounded-xl bg-[#803D45] text-white text-sm font-medium"
        >
          Go to Profile Sign-In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-6 h-6 text-[#28665B]" />
        <h2 className="text-2xl font-bold text-[#803D45]">Admin Dashboard (Demo)</h2>
      </div>

      {error && <p className="text-sm text-[#803D45]">{error}</p>}

      {overview && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-[#FFFDF7] p-3 rounded-xl border border-[#E8A34B]/30">
              <p className="text-xs text-[#392B25]/70">Granths</p>
              <p className="text-2xl font-bold text-[#803D45]">{overview.granthCount}</p>
            </div>
            <div className="bg-[#FFFDF7] p-3 rounded-xl border border-[#E8A34B]/30">
              <p className="text-xs text-[#392B25]/70">Verses</p>
              <p className="text-2xl font-bold text-[#803D45]">{overview.verseCount}</p>
            </div>
            <div className="bg-[#FFFDF7] p-3 rounded-xl border border-[#E8A34B]/30">
              <p className="text-xs text-[#392B25]/70">Audio</p>
              <p className="text-2xl font-bold text-[#28665B]">{overview.audioCount}</p>
            </div>
            <div className="bg-[#FFFDF7] p-3 rounded-xl border border-[#E8A34B]/30">
              <p className="text-xs text-[#392B25]/70">Quizzes</p>
              <p className="text-2xl font-bold text-[#28665B]">{overview.quizCount}</p>
            </div>
            <div className="bg-[#FFFDF7] p-3 rounded-xl border border-[#E8A34B]/30">
              <p className="text-xs text-[#392B25]/70">Panchang</p>
              <p className="text-2xl font-bold text-[#E8A34B]">{overview.panchangCount}</p>
            </div>
            <div className="bg-[#FFFDF7] p-3 rounded-xl border border-[#E8A34B]/30">
              <p className="text-xs text-[#392B25]/70">AI Feedback</p>
              <p className="text-2xl font-bold text-[#E8A34B]">{overview.aiFeedbackCount}</p>
            </div>
          </div>

          {/* Granth Draft/Publish Workflow */}
          <div className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30 space-y-3">
            <h3 className="font-semibold text-[#803D45]">Granth Draft & Publish Workflow</h3>
            <div className="space-y-2">
              {granths.map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between text-sm bg-[#FFF8E7] px-3 py-2 rounded-xl"
                >
                  <div>
                    <span className="font-medium">{g.title}</span>{' '}
                    <span className="text-xs text-[#392B25]/65">({g.category})</span>
                  </div>
                  <button
                    onClick={() => toggleGranthStatus(g)}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      g.status === 'published'
                        ? 'bg-[#28665B] text-white'
                        : 'bg-[#E8A34B]/30 text-[#392B25]'
                    }`}
                  >
                    {g.status}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Audit Logs */}
          <div className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30 space-y-2">
            <h3 className="font-semibold text-[#803D45]">Recent Audit Logs</h3>
            <div className="space-y-1.5 text-xs max-h-52 overflow-y-auto">
              {overview.auditLogs.map((log) => (
                <div key={log.id} className="flex justify-between bg-[#FFF8E7] px-3 py-1.5 rounded-lg">
                  <span className="font-medium">
                    {log.action} → {log.target}
                  </span>
                  <span className="text-[#392B25]/65">{log.timestamp.slice(0, 19)}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
