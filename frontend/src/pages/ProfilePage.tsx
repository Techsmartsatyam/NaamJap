import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CloudUpload, CloudDownload, Download, Upload, LogOut, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import type { DemoUser } from '../types';

export function ProfilePage() {
  const {
    user,
    token,
    events,
    setAuth,
    markEventsSynced,
    exportAllData,
    importAllData,
  } = useAppStore();

  const [name, setName] = useState('Radha Devotee');
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    try {
      const res = await apiFetch<{ user: DemoUser; token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ name, role, adminPasscode: adminPasscode || undefined }),
      });
      setAuth(res.user, res.token);
      setStatusMsg(`Signed in as ${res.user.name} (${res.user.role})`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign-in failed');
    }
  };

  const handleSyncJap = async () => {
    if (!token) {
      setErrorMsg('Please sign in first to sync with backend.');
      return;
    }
    setErrorMsg('');
    const unsynced = events.filter((e) => !e.synced);
    try {
      const res = await apiFetch<{ addedCount: number; duplicateCount: number }>('/jap/sync', {
        method: 'POST',
        token,
        body: JSON.stringify({
          events: unsynced.map((e) => ({
            eventId: e.eventId,
            mantraId: e.mantraId,
            delta: e.delta,
            timestamp: e.timestamp,
          })),
        }),
      });
      markEventsSynced(unsynced.map((e) => e.eventId));
      setStatusMsg(
        `Synced ${res.addedCount} new events (${res.duplicateCount} duplicates prevented).`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sync failed');
    }
  };

  const handleBackendBackup = async () => {
    if (!token) {
      setErrorMsg('Please sign in first to save a private backend backup.');
      return;
    }
    setErrorMsg('');
    try {
      const payload = JSON.parse(exportAllData()) as Record<string, unknown>;
      const res = await apiFetch<{ updatedAt: string }>('/user/backup', {
        method: 'POST',
        token,
        body: JSON.stringify({ payload }),
      });
      setStatusMsg(`Private backup saved to backend at ${res.updatedAt}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Backup failed');
    }
  };

  const handleBackendRestore = async () => {
    if (!token) {
      setErrorMsg('Please sign in first to restore your private backup.');
      return;
    }
    setErrorMsg('');
    try {
      const res = await apiFetch<{ payload: Record<string, unknown> } | null>('/user/backup', {
        token,
      });
      if (!res?.payload) {
        setStatusMsg('No backend backup found for this account.');
        return;
      }
      importAllData(JSON.stringify(res.payload));
      setStatusMsg('Backup restored from backend successfully!');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Restore failed');
    }
  };

  const handleLocalExport = () => {
    const blob = new Blob([exportAllData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `radha-naam-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLocalImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importAllData(text);
      setStatusMsg('Local JSON backup imported successfully.');
    } catch {
      setErrorMsg('Invalid backup JSON file.');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#803D45]">Profile, Backup & Sync</h2>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-[#28665B]/15 text-[#28665B] text-sm font-medium">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-[#803D45]/15 text-[#803D45] text-sm font-medium">
          {errorMsg}
        </div>
      )}

      {/* Demo Auth */}
      <div className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30">
        <h3 className="font-semibold text-[#803D45] mb-2">Demo Account Sign-In</h3>
        {user ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">
                {user.name}{' '}
                <span className="px-2 py-0.5 rounded-full text-xs bg-[#28665B]/15 text-[#28665B]">
                  {user.role}
                </span>
              </p>
              <p className="text-xs text-[#392B25]/70">Demo ID: {user.id}</p>
            </div>
            <button
              onClick={() => setAuth(null, null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#803D45]/30 text-xs font-medium text-[#803D45]"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-xs font-medium mb-1">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as 'user' | 'admin')}
                className="w-full px-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
              >
                <option value="user">Devotee (User)</option>
                <option value="admin">Admin (Demo)</option>
              </select>
            </div>
            {role === 'admin' && (
              <div>
                <label className="block text-xs font-medium mb-1">
                  Demo Passcode (RADHA-ADMIN-DEMO)
                </label>
                <input
                  type="password"
                  value={adminPasscode}
                  onChange={(e) => setAdminPasscode(e.target.value)}
                  placeholder="RADHA-ADMIN-DEMO"
                  className="w-full px-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
                />
              </div>
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#803D45] text-white text-sm font-medium"
            >
              Sign In (Demo)
            </button>
          </form>
        )}
      </div>

      {/* Backup & Sync (Feature 09) */}
      <div className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30 space-y-4">
        <h3 className="font-semibold text-[#803D45]">Backup & Synchronization</h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleSyncJap}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#28665B] text-white text-sm font-medium"
          >
            <CloudUpload className="w-4 h-4" /> Sync Jap Events
          </button>
          <button
            onClick={handleBackendBackup}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#803D45] text-white text-sm font-medium"
          >
            <CloudUpload className="w-4 h-4" /> Save Backend Backup
          </button>
          <button
            onClick={handleBackendRestore}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFF8E7] border border-[#803D45]/40 text-sm font-medium"
          >
            <CloudDownload className="w-4 h-4" /> Restore Backend Backup
          </button>
          <button
            onClick={handleLocalExport}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8A34B]/25 text-sm font-medium"
          >
            <Download className="w-4 h-4" /> Export JSON
          </button>
          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFF8E7] border border-[#E8A34B]/40 text-sm font-medium cursor-pointer">
            <Upload className="w-4 h-4" /> Import JSON
            <input type="file" accept="application/json" onChange={handleLocalImport} className="hidden" />
          </label>
        </div>
      </div>

      {/* Mobile More Links */}
      <div className="md:hidden bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30">
        <h3 className="font-semibold text-[#803D45] mb-3">All Features</h3>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <Link to="/analytics" className="p-2.5 rounded-xl bg-[#FFF8E7]">Analytics</Link>
          <Link to="/sankalp" className="p-2.5 rounded-xl bg-[#FFF8E7]">Sankalp</Link>
          <Link to="/journal" className="p-2.5 rounded-xl bg-[#FFF8E7]">Journal</Link>
          <Link to="/reminders" className="p-2.5 rounded-xl bg-[#FFF8E7]">Reminders</Link>
          <Link to="/audio" className="p-2.5 rounded-xl bg-[#FFF8E7]">Audio Library</Link>
          <Link to="/panchang" className="p-2.5 rounded-xl bg-[#FFF8E7]">Panchang</Link>
          <Link to="/groups" className="p-2.5 rounded-xl bg-[#FFF8E7]">Collective Jap</Link>
          <Link to="/quiz" className="p-2.5 rounded-xl bg-[#FFF8E7]">Spiritual Quiz</Link>
          <Link to="/search" className="p-2.5 rounded-xl bg-[#FFF8E7]">Granth Search</Link>
          <Link to="/admin" className="p-2.5 rounded-xl bg-[#FFF8E7] flex items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-[#803D45]" /> Admin
          </Link>
        </div>
      </div>
    </div>
  );
}
