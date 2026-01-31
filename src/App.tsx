import { useState, useEffect, useCallback, useMemo } from "react";
import { Plus, Trash2, Edit2, Bell, BellOff } from "lucide-react";

interface Reminder {
  id: string;
  time: string; // HH:mm format
  label: string;
  lastNotifiedDate: string | null;
}

const formatTime12h = (time24: string) => {
  if (!time24) return "";
  const [hours, minutes] = time24.split(":").map(Number);
  const period = hours >= 12 ? "pm" : "am";
  const h12 = hours % 12 || 12;
  return `${h12}:${String(minutes).padStart(2, "0")}${period}`;
};

export function App() {
  const [reminders, setReminders] = useState<Reminder[]>(() => {
    const saved = localStorage.getItem("insta-reminders-v6");
    if (saved) return JSON.parse(saved);

    // Default "hardcoded" schedule requested by user
    // This solves the "sync" issue by making sure these always exist on a fresh load if no local data exists yet.
    return [
      // bs
      { id: "bs-1", time: "12:30", label: "bs", lastNotifiedDate: null },
      { id: "bs-2", time: "17:30", label: "bs", lastNotifiedDate: null },
      // dt and tas
      { id: "dt-1", time: "10:00", label: "dt and tas", lastNotifiedDate: null },
      { id: "dt-2", time: "12:30", label: "dt and tas", lastNotifiedDate: null },
      { id: "dt-3", time: "16:30", label: "dt and tas", lastNotifiedDate: null },
      { id: "dt-4", time: "19:30", label: "dt and tas", lastNotifiedDate: null },
      { id: "dt-5", time: "21:00", label: "dt and tas", lastNotifiedDate: null },
      // gt and mms x3
      { id: "gt-1", time: "10:30", label: "gt and mms x3", lastNotifiedDate: null },
      { id: "gt-2", time: "13:30", label: "gt and mms x3", lastNotifiedDate: null },
      { id: "gt-3", time: "16:30", label: "gt and mms x3", lastNotifiedDate: null },
      { id: "gt-4", time: "20:00", label: "gt and mms x3", lastNotifiedDate: null },
      // mic
      { id: "mic-1", time: "11:30", label: "mic", lastNotifiedDate: null },
      { id: "mic-2", time: "13:30", label: "mic", lastNotifiedDate: null },
      { id: "mic-3", time: "16:30", label: "mic", lastNotifiedDate: null },
    ];
  });

  const [isMuted, setIsMuted] = useState(
    () => localStorage.getItem("insta-muted") === "true",
  );
  const [newTime, setNewTime] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [permission, setPermission] = useState<NotificationPermission>(
    Notification.permission,
  );
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    localStorage.setItem("insta-reminders-v6", JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem("insta-muted", isMuted.toString());
  }, [isMuted]);

  const sendNotification = useCallback(
    (reminder: Reminder) => {
      if (Notification.permission === "granted" && !isMuted) {
        new Notification("Reminder", {
          body: reminder.label || "Time reached",
          requireInteraction: true,
          tag: reminder.id,
        });
      }
    },
    [isMuted],
  );

  useEffect(() => {
    const check = setInterval(() => {
      const now = new Date();
      const current = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const today = now.toISOString().split("T")[0];

      setReminders((prev) => {
        let changed = false;
        const next = prev.map((r) => {
          if (r.time === current && r.lastNotifiedDate !== today) {
            sendNotification(r);
            changed = true;
            return { ...r, lastNotifiedDate: today };
          }
          return r;
        });
        return changed ? next : prev;
      });
    }, 10000);
    return () => clearInterval(check);
  }, [sendNotification]);

  const requestPermission = async () => {
    const res = await Notification.requestPermission();
    setPermission(res);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTime) return;

    if (editingId) {
      setReminders((prev) =>
        prev.map((r) =>
          r.id === editingId ? { ...r, time: newTime, label: newLabel } : r,
        ),
      );
      setEditingId(null);
    } else {
      const r: Reminder = {
        id: crypto.randomUUID(),
        time: newTime,
        label: newLabel,
        lastNotifiedDate: null,
      };
      setReminders((prev) => [...prev, r]);
    }
    setNewTime("");
    setNewLabel("");
    setShowAdd(false);
  };

  const startEdit = (r: Reminder) => {
    setEditingId(r.id);
    setNewTime(r.time);
    setNewLabel(r.label);
    setShowAdd(true);
  };

  const grouped = useMemo(() => {
    const res = reminders.reduce(
      (acc, r) => {
        const key = (r.label || "Task").trim();
        if (!acc[key]) acc[key] = [];
        acc[key].push(r);
        return acc;
      },
      {} as Record<string, Reminder[]>,
    );

    return Object.entries(res)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([label, items]) => ({
        label,
        items: items.sort((a, b) => a.time.localeCompare(b.time)),
      }));
  }, [reminders]);

  return (
    <div className="min-h-screen bg-[#050505] text-neutral-400 font-sans selection:bg-neutral-800 flex flex-col items-center p-8 md:p-32">
      <div className="w-full max-w-sm">
        {/* Header */}
        <header className="mb-32 flex items-center justify-between w-full">
          <div className="flex flex-col gap-1">
            <h1 className="text-[11px] uppercase tracking-[0.5em] text-neutral-200 font-black font-display">
              reminder
            </h1>
            {permission !== "granted" && (
              <button
                onClick={requestPermission}
                className="text-[9px] text-blue-500/80 uppercase tracking-widest font-bold hover:text-blue-400 transition-colors text-left"
              >
                Enable
              </button>
            )}
          </div>
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="text-neutral-700 hover:text-neutral-300 transition-colors p-2 -mr-2"
          >
            {isMuted ? (
              <BellOff size={13} strokeWidth={2.5} />
            ) : (
              <Bell size={13} strokeWidth={2.5} />
            )}
          </button>
        </header>

        {/* Add Section */}
        <section className="mb-24">
          {!showAdd ? (
            <button
              onClick={() => setShowAdd(true)}
              className="group flex items-center gap-3 text-neutral-600 hover:text-neutral-200 transition-all"
            >
              <Plus size={14} strokeWidth={3} />
              <span className="text-[10px] uppercase tracking-[0.3em] font-black">
                New
              </span>
            </button>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-500"
            >
              <div className="space-y-6">
                <input
                  type="time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="block text-5xl font-black outline-none bg-transparent w-full text-neutral-100 tracking-tighter font-display"
                  required
                  autoFocus
                />
                <input
                  type="text"
                  placeholder="What is this for?"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  className="block text-xs outline-none bg-transparent w-full placeholder:text-neutral-800 text-neutral-400 border-b border-neutral-900 pb-2 focus:border-neutral-700 transition-colors"
                />
              </div>
              <div className="flex gap-6">
                <button
                  type="submit"
                  className="text-[9px] uppercase tracking-[0.3em] font-black text-neutral-200 hover:text-white"
                >
                  {editingId ? "Update" : "Commit"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAdd(false);
                    setEditingId(null);
                  }}
                  className="text-[9px] uppercase tracking-[0.3em] font-black text-neutral-700 hover:text-red-500/80"
                >
                  Void
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Grouped List */}
        <main className="space-y-20">
          {grouped.length === 0 ? (
            <p className="text-[9px] text-neutral-800 uppercase tracking-[0.4em] font-black">
              Void
            </p>
          ) : (
            <div className="space-y-16">
              {grouped.map((group) => (
                <div key={group.label} className="space-y-6">
                  <h2 className="text-[9px] uppercase tracking-[0.4em] text-neutral-700 font-black border-l border-neutral-800 pl-4 py-1 font-display">
                    {group.label}
                  </h2>
                  <div className="space-y-6 pl-4">
                    {group.items.map((r) => (
                      <div
                        key={r.id}
                        className="group flex items-center justify-between py-1 transition-all"
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="text-xl font-medium tabular-nums tracking-tight text-neutral-300 group-hover:text-neutral-100 transition-colors font-display">
                            {formatTime12h(r.time)}
                          </span>
                        </div>

                        <div className="flex gap-4 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                          <button
                            onClick={() => startEdit(r)}
                            className="text-neutral-700 hover:text-neutral-300 transition-colors"
                          >
                            <Edit2 size={11} strokeWidth={2.5} />
                          </button>
                          <button
                            onClick={() =>
                              setReminders((prev) =>
                                prev.filter((x) => x.id !== r.id),
                              )
                            }
                            className="text-neutral-700 hover:text-red-500/80 transition-colors"
                          >
                            <Trash2 size={11} strokeWidth={2.5} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        <footer className="mt-40">
          <div className="h-[1px] w-4 bg-neutral-900 mb-6" />
          <p className="text-[8px] uppercase tracking-[0.8em] font-black text-neutral-800 select-none font-display">
            Minimal
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
