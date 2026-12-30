import { useState } from 'react';
import { Bell, Plus, Trash2 } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';

export function RemindersPage() {
  const { reminders, addReminder, toggleReminder, deleteReminder } = useAppStore();
  const [title, setTitle] = useState('Morning Naam Jap');
  const [time, setTime] = useState('06:30');
  const [frequency, setFrequency] = useState<'daily' | 'weekdays' | 'weekends' | 'custom'>('daily');
  const [permStatus, setPermStatus] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const requestPermission = async () => {
    if (typeof Notification === 'undefined') {
      setPermStatus('unsupported');
      return;
    }
    const res = await Notification.requestPermission();
    setPermStatus(res);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addReminder({ title: title.trim(), time, frequency, enabled: true });
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#803D45]">Jap Reminders</h2>
          <p className="text-xs text-[#392B25]/70">
            Browser limitation: Web apps cannot reliably fire background alarms when closed. Native
            push/local alarms require Capacitor Android/iOS in a later phase.
          </p>
        </div>
        <button
          onClick={requestPermission}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#28665B] text-white text-xs font-medium"
        >
          <Bell className="w-4 h-4" />
          Notification Permission: {permStatus}
        </button>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
      >
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium mb-1">Reminder Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Time</label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Frequency</label>
          <select
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as typeof frequency)}
            className="w-full px-3 py-2 rounded-xl border border-[#E8A34B]/40 bg-[#FFF8E7] text-sm"
          >
            <option value="daily">Daily</option>
            <option value="weekdays">Weekdays</option>
            <option value="weekends">Weekends</option>
            <option value="custom">Custom</option>
          </select>
        </div>
        <button
          type="submit"
          className="sm:col-span-4 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#803D45] text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Add Reminder
        </button>
      </form>

      <div className="space-y-3">
        {reminders.length === 0 ? (
          <div className="bg-[#FFFDF7] rounded-2xl p-8 text-center border border-[#E8A34B]/25 text-sm text-[#392B25]/70">
            No reminders configured yet.
          </div>
        ) : (
          reminders.map((r) => (
            <div
              key={r.id}
              className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 flex items-center justify-between"
            >
              <div>
                <h3 className="font-semibold text-[#803D45]">{r.title}</h3>
                <p className="text-xs text-[#392B25]/70">
                  {r.time} • {r.frequency}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleReminder(r.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    r.enabled ? 'bg-[#28665B] text-white' : 'bg-[#FFF8E7] border'
                  }`}
                >
                  {r.enabled ? 'Enabled' : 'Disabled'}
                </button>
                <button
                  onClick={() => deleteReminder(r.id)}
                  className="p-1.5 text-[#803D45]/70 hover:text-[#803D45]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
