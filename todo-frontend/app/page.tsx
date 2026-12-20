"use client";

import { useEffect, useMemo, useState } from "react";

type Priority = "low" | "medium" | "high";

type Todo = {
  id: number;
  task: string;
  description: string | null;
  priority: Priority;
  due_date: string | null;
  is_done: boolean;
};

type ViewTab = "all" | "active" | "high" | "done";

const API_URL = "http://127.0.0.1:8000/api/todos";

const PRIORITY_RANK: Record<Priority, number> = {
  high: 1,
  medium: 2,
  low: 3,
};

const PRIORITY_STYLE: Record<
  Priority,
  { badge: string; bar: string; label: string }
> = {
  high: {
    badge: "bg-rose-100 text-rose-700 border-rose-200",
    bar: "bg-rose-400",
    label: "High",
  },
  medium: {
    badge: "bg-amber-100 text-amber-700 border-amber-200",
    bar: "bg-amber-400",
    label: "Medium",
  },
  low: {
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    bar: "bg-emerald-400",
    label: "Low",
  },
};

function toDateKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function HomePage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<ViewTab>("all");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Filters & search
  const [search, setSearch] = useState("");
  const [filterPriority, setFilterPriority] = useState<"all" | Priority>("all");

  // Drag-and-drop between To-do & Done columns
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dragOverCol, setDragOverCol] = useState<"todo" | "done" | null>(null);

  // Interactive Calendar state (aman untuk Next.js 16 / SSR)
  const [today, setToday] = useState<Date | null>(null);
  const [calYear, setCalYear] = useState<number>(2026);
  const [calMonth, setCalMonth] = useState<number>(11); // 0 = Jan, 11 = Dec
  const [selectedDateKey, setSelectedDateKey] = useState<string>("");

  useEffect(() => {
    const now = new Date();
    setToday(now);
    setCalYear(now.getFullYear());
    setCalMonth(now.getMonth());
    setSelectedDateKey(toDateKey(now));
  }, []);

  const todayKey = today ? toDateKey(today) : "";

  // Toast notification
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [task, setTask] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [isDone, setIsDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Custom Delete Confirmation Modal
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  function showToast(type: "success" | "error", text: string) {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3000);
  }

  async function fetchTodos() {
    try {
      setLoading(true);
      const res = await fetch(API_URL, { cache: "no-store" });
      const json = await res.json();
      const list = Array.isArray(json) ? json : json.data || [];
      setTodos(list);
    } catch {
      showToast("error", "Failed to load tasks from the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTodos();
  }, []);

  function openAddModal(presetDate?: string) {
    setEditingTodo(null);
    setTask("");
    setDescription("");
    setPriority("medium");
    setDueDate(presetDate || "");
    setIsDone(false);
    setFormError(null);
    setIsModalOpen(true);
  }

  function openEditModal(item: Todo) {
    setEditingTodo(item);
    setTask(item.task);
    setDescription(item.description || "");
    setPriority(item.priority);
    setDueDate(item.due_date ? item.due_date.slice(0, 10) : "");
    setIsDone(Boolean(item.is_done));
    setFormError(null);
    setIsModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      const isEdit = editingTodo !== null;
      const url = isEdit ? `${API_URL}/${editingTodo.id}` : API_URL;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          task,
          description: description || null,
          priority,
          due_date: dueDate || null,
          ...(isEdit ? { is_done: isDone } : {}),
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        if (json.errors?.task) {
          setFormError(json.errors.task[0]);
        } else {
          setFormError(json.message || "Failed to save task.");
        }
        return;
      }

      if (dueDate) {
        setSelectedDateKey(dueDate);
        setCalYear(Number(dueDate.slice(0, 4)));
        setCalMonth(Number(dueDate.slice(5, 7)) - 1);
      }

      setIsModalOpen(false);
      showToast(
        "success",
        isEdit ? "Task updated successfully!" : "New task added!"
      );
      await fetchTodos();
    } catch {
      setFormError("Could not connect to the API server.");
    } finally {
      setSubmitting(false);
    }
  }

  async function updateTaskStatus(item: Todo, nextDone: boolean) {
    if (Boolean(item.is_done) === nextDone) return;
    try {
      const res = await fetch(`${API_URL}/${item.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          task: item.task,
          description: item.description,
          priority: item.priority,
          due_date: item.due_date ? item.due_date.slice(0, 10) : null,
          is_done: nextDone,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        showToast("error", json.message || "Failed to update task status.");
        return;
      }

      setTodos((prev) =>
        prev.map((t) =>
          t.id === item.id ? { ...t, is_done: nextDone } : t
        )
      );
      showToast(
        "success",
        nextDone ? "Moved to Done!" : "Moved back to To-do."
      );
    } catch {
      showToast("error", "Could not connect to the API server.");
    }
  }

  function handleDelete(id: number) {
    setDeleteTargetId(id);
  }

  async function confirmDelete() {
    if (deleteTargetId === null) return;
    try {
      const res = await fetch(`${API_URL}/${deleteTargetId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("error", "Failed to delete task.");
        return;
      }
      showToast("success", "Task deleted.");
      setTodos((prev) => prev.filter((t) => t.id !== deleteTargetId));
    } catch {
      showToast("error", "Could not connect to the API server.");
    } finally {
      setDeleteTargetId(null);
    }
  }

  function handleDropToColumn(targetDone: boolean) {
    setDragOverCol(null);
    if (draggedId === null) return;
    const item = todos.find((t) => t.id === draggedId);
    setDraggedId(null);
    if (item) {
      updateTaskStatus(item, targetDone);
    }
  }

  // Filter & Auto-Sorting
  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();

    return todos
      .filter((item) => {
        const matchSearch =
          !q ||
          item.task.toLowerCase().includes(q) ||
          (item.description || "").toLowerCase().includes(q);
        if (!matchSearch) return false;

        if (filterPriority !== "all" && item.priority !== filterPriority) {
          return false;
        }

        if (activeTab === "high") return item.priority === "high";
        return true;
      })
      .sort((a, b) => {
        if (PRIORITY_RANK[a.priority] !== PRIORITY_RANK[b.priority]) {
          return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        }
        if (a.due_date && b.due_date) {
          return (
            new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
          );
        }
        return a.due_date ? -1 : 1;
      });
  }, [todos, activeTab, search, filterPriority]);

  const todoColumn =
    activeTab === "done" ? [] : filteredTasks.filter((t) => !t.is_done);
  const doneColumn =
    activeTab === "active" ? [] : filteredTasks.filter((t) => t.is_done);

  // Stats
  const totalCount = todos.length;
  const doneCount = todos.filter((t) => t.is_done).length;
  const activeCount = totalCount - doneCount;
  const progressPercent =
    totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  // Calendar calculation
  const monthLabel = new Date(calYear, calMonth, 1).toLocaleDateString(
    "en-US",
    { month: "long", year: "numeric" }
  );
  const firstDayOffset = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const calendarCells = [
    ...Array.from({ length: firstDayOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const dueDateSet = useMemo(() => {
    const s = new Set<string>();
    todos.forEach((t) => {
      if (t.due_date && !t.is_done) {
        s.add(t.due_date.slice(0, 10));
      }
    });
    return s;
  }, [todos]);

  const selectedDayTasks = useMemo(
    () =>
      todos.filter(
        (t) => t.due_date && t.due_date.slice(0, 10) === selectedDateKey
      ),
    [todos, selectedDateKey]
  );

  const greetingText = (() => {
    if (!today) return "Welcome, Marcia";
    const h = today.getHours();
    if (h < 12) return "Good morning, Marcia";
    if (h < 18) return "Good afternoon, Marcia";
    return "Good evening, Marcia";
  })();

  const navItems: {
    id: ViewTab;
    label: string;
    badge?: number;
    icon: string;
  }[] = [
    { id: "all", label: "Overview", badge: totalCount, icon: "⊞" },
    { id: "active", label: "To-do", badge: activeCount, icon: "◷" },
    {
      id: "high",
      label: "High Priority",
      badge: todos.filter((t) => t.priority === "high").length,
      icon: "★",
    },
    { id: "done", label: "Done", badge: doneCount, icon: "✓" },
  ];

  function renderTaskCard(item: Todo) {
    const style = PRIORITY_STYLE[item.priority] || PRIORITY_STYLE.medium;
    const isOverdue =
      Boolean(todayKey) &&
      !item.is_done &&
      Boolean(item.due_date) &&
      item.due_date!.slice(0, 10) < todayKey;

    return (
      <div
        key={item.id}
        draggable
        onDragStart={() => setDraggedId(item.id)}
        className={`group relative bg-white rounded-2xl p-3.5 pl-4 shadow-sm border border-stone-200/70 transition hover:shadow-md cursor-grab active:cursor-grabbing overflow-hidden ${
          item.is_done ? "opacity-75" : ""
        } ${draggedId === item.id ? "ring-2 ring-amber-300 opacity-50" : ""}`}
      >
        <span
          className={`absolute left-0 top-0 bottom-0 w-1.5 ${style.bar}`}
        />

        <div className="flex items-start gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => updateTaskStatus(item, !item.is_done)}
            title={item.is_done ? "Move to To-do" : "Mark as Done"}
            className={`mt-0.5 w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0 transition cursor-pointer ${
              item.is_done
                ? "bg-stone-900 border-stone-900 text-white"
                : "border-stone-300 hover:border-stone-900"
            }`}
          >
            <span className="text-[10px] font-bold">
              {item.is_done ? "✓" : ""}
            </span>
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3
                className={`text-sm font-semibold ${
                  item.is_done
                    ? "line-through text-stone-400"
                    : "text-stone-900"
                }`}
              >
                {item.task}
              </h3>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${style.badge}`}
              >
                {style.label}
              </span>
            </div>

            {item.description && (
              <p className="text-xs text-stone-500 mt-1 line-clamp-2">
                {item.description}
              </p>
            )}

            <div className="flex items-center justify-between gap-2 mt-3">
              <span
                className={`text-[11px] font-medium ${
                  isOverdue ? "text-rose-600" : "text-stone-400"
                }`}
              >
                {item.due_date
                  ? `${isOverdue ? "Overdue: " : "Due: "}${new Date(
                      item.due_date
                    ).toLocaleDateString("en-US", {
                      day: "numeric",
                      month: "short",
                    })}`
                  : "No deadline"}
              </span>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-stone-100 text-stone-700 hover:bg-stone-200 transition cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-rose-50 text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5F2] text-stone-800 p-4 md:p-6">
      <div className="max-w-[1380px] mx-auto flex flex-col lg:flex-row gap-5 items-start">
        {/* ==================== 1. LEFT SIDEBAR (Desktop) / TOP NAVBAR (Mobile) ==================== */}
        <aside
          className={`bg-white/90 backdrop-blur rounded-3xl p-4 lg:p-5 shadow-sm border border-stone-200/70 flex flex-col gap-3.5 lg:gap-6 w-full shrink-0 transition-all duration-300 lg:sticky lg:top-6 ${
            sidebarCollapsed ? "lg:w-[82px]" : "lg:w-[230px]"
          }`}
        >
          {/* Baris Logo + Tombol Collapse (Desktop) / + New Task (HP) */}
          <div className="flex items-center justify-between gap-2 lg:mb-0">
            {!sidebarCollapsed && (
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 lg:w-9 lg:h-9 rounded-2xl bg-stone-900 text-white flex items-center justify-center font-bold shadow-sm text-sm lg:text-base">
                  ✓
                </div>
                <span className="text-lg lg:text-xl font-bold tracking-tight">
                  Taskly<span className="text-amber-500">.</span>
                </span>
              </div>
            )}

            {/* Tombol + New Task khusus tampilan HP (biar di atas sejajar logo) */}
            <button
              type="button"
              onClick={() => openAddModal()}
              className="lg:hidden px-3.5 py-2 rounded-2xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 transition shadow-sm cursor-pointer shrink-0"
            >
              + New Task
            </button>

            {/* Tombol Collapse khusus Desktop */}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              title="Collapse / expand menu"
              className="hidden lg:flex w-8 h-8 rounded-xl border border-stone-200 text-stone-500 hover:bg-stone-100 items-center justify-center transition cursor-pointer mx-auto lg:mx-0"
            >
              {sidebarCollapsed ? "›" : "‹"}
            </button>
          </div>

          {/* Tombol + New Task khusus Desktop */}
          <button
            type="button"
            onClick={() => openAddModal()}
            className="hidden lg:block w-full py-3 rounded-2xl bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800 transition shadow-sm cursor-pointer"
            title="New Task"
          >
            {sidebarCollapsed ? "+" : "+ New Task"}
          </button>

          <div>
            {!sidebarCollapsed && (
              <p className="hidden lg:block text-[11px] font-semibold uppercase tracking-wider text-stone-400 px-2 mb-2">
                Workspace
              </p>
            )}

            {/* Menu: berjejer ke samping di HP, vertikal di Desktop */}
            <nav className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-0.5 lg:pb-0">
              {navItems.map((nav) => {
                const isActive = activeTab === nav.id;
                return (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => setActiveTab(nav.id)}
                    title={nav.label}
                    className={`shrink-0 lg:w-full flex items-center gap-2 rounded-2xl text-xs lg:text-sm font-medium transition cursor-pointer whitespace-nowrap ${
                      sidebarCollapsed
                        ? "justify-center px-3 lg:px-2 py-2 lg:py-2.5"
                        : "justify-between px-3 lg:px-3.5 py-2 lg:py-2.5"
                    } ${
                      isActive
                        ? "bg-amber-100 text-stone-900 shadow-xs"
                        : "text-stone-600 hover:bg-stone-100"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 lg:gap-2.5">
                      <span className="text-sm lg:text-base leading-none">
                        {nav.icon}
                      </span>
                      {!sidebarCollapsed && nav.label}
                    </span>
                    {!sidebarCollapsed && (
                      <span
                        className={`text-[11px] lg:text-xs px-1.5 lg:px-2 py-0.5 rounded-full ${
                          isActive
                            ? "bg-white text-stone-800"
                            : "bg-stone-100 text-stone-500"
                        }`}
                      >
                        {nav.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* ==================== 2. MAIN WORKSPACE ==================== */}
        <main className="flex-1 min-w-0 w-full flex flex-col gap-5">
          {/* Greeting Header */}
          <header className="bg-white/90 backdrop-blur rounded-3xl p-6 shadow-sm border border-stone-200/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-stone-400">
                {today
                  ? today.toLocaleDateString("en-US", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "Loading date..."}
              </p>
              <h1 className="text-2xl font-bold tracking-tight mt-0.5">
                {greetingText} ✨
              </h1>
            </div>

            <div className="w-full sm:w-52">
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-stone-500">Progress</span>
                <span className="text-stone-900">{progressPercent}%</span>
              </div>
              <div className="h-2.5 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-300 via-violet-300 to-emerald-300 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </header>

          {/* Bento Mini Stats */}
          <section className="grid grid-cols-3 gap-4">
            <div className="bg-sky-50 border border-sky-100 rounded-3xl p-4">
              <p className="text-xs font-semibold text-sky-700">Total Tasks</p>
              <p className="text-2xl font-bold text-sky-950 mt-1">
                {totalCount}
              </p>
            </div>
            <div className="bg-amber-50 border border-amber-100 rounded-3xl p-4">
              <p className="text-xs font-semibold text-amber-700">To-do</p>
              <p className="text-2xl font-bold text-amber-950 mt-1">
                {activeCount}
              </p>
            </div>
            <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-4">
              <p className="text-xs font-semibold text-emerald-700">Done</p>
              <p className="text-2xl font-bold text-emerald-950 mt-1">
                {doneCount}
              </p>
            </div>
          </section>

          {/* Search Bar + Priority Filter */}
          <div className="bg-white/90 rounded-2xl p-2.5 shadow-sm border border-stone-200/70 flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks by title or description..."
              className="flex-1 min-w-[160px] bg-transparent px-3 py-1.5 text-sm outline-none placeholder:text-stone-400"
            />
            <select
              value={filterPriority}
              onChange={(e) =>
                setFilterPriority(e.target.value as "all" | Priority)
              }
              className="text-xs font-medium rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 outline-none text-stone-700 cursor-pointer"
            >
              <option value="all">All priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            {(search || filterPriority !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setFilterPriority("all");
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-medium text-stone-500 hover:bg-stone-100 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Drag & Drop 2-Column Board (To-do <-> Done) */}
          {loading ? (
            <div className="bg-white rounded-3xl p-10 text-center text-sm text-stone-400 border border-stone-200/70">
              Loading tasks...
            </div>
          ) : (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* TO-DO COLUMN */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCol("todo");
                }}
                onDragLeave={() => setDragOverCol(null)}
                onDrop={() => handleDropToColumn(false)}
                className={`rounded-3xl p-4 border min-h-[240px] transition ${
                  dragOverCol === "todo"
                    ? "border-amber-400 bg-amber-50/70"
                    : "border-stone-200/70 bg-white/70"
                }`}
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <span className="text-sm font-bold text-stone-800">
                    To-do
                  </span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    {todoColumn.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {todoColumn.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-stone-200 p-6 text-center flex flex-col items-center">
                      <img
                        src="/empty-task.png"
                        alt="No pending tasks"
                        className="w-24 h-24 object-contain mb-2"
                      />
                      <p className="text-xs font-semibold text-stone-600">
                        No pending tasks
                      </p>
                      <p className="text-[11px] text-stone-400 mt-0.5">
                        Drag a task here or click + New Task
                      </p>
                    </div>
                  ) : (
                    todoColumn.map((item) => renderTaskCard(item))
                  )}
                </div>
              </div>

              {/* DONE COLUMN */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCol("done");
                }}
                onDragLeave={() => setDragOverCol(null)}
                onDrop={() => handleDropToColumn(true)}
                className={`rounded-3xl p-4 border min-h-[240px] transition ${
                  dragOverCol === "done"
                    ? "border-emerald-400 bg-emerald-50/70"
                    : "border-stone-200/70 bg-white/70"
                }`}
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <span className="text-sm font-bold text-stone-800">Done</span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {doneColumn.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {doneColumn.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-stone-200 p-6 text-center">
                      <p className="text-xs font-semibold text-stone-600">
                        Drag completed tasks here
                      </p>
                      <p className="text-[11px] text-stone-400 mt-0.5">
                        Drop any card to mark it done
                      </p>
                    </div>
                  ) : (
                    doneColumn.map((item) => renderTaskCard(item))
                  )}
                </div>
              </div>
            </section>
          )}
        </main>

        {/* ==================== 3. RIGHT PANEL (Interactive Calendar) ==================== */}
        <aside className="w-full lg:w-[280px] shrink-0 flex flex-col gap-5 lg:sticky lg:top-6">
          <div className="bg-white/90 backdrop-blur rounded-3xl p-5 shadow-sm border border-stone-200/70">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-stone-900">{monthLabel}</h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    if (calMonth === 0) {
                      setCalMonth(11);
                      setCalYear((y) => y - 1);
                    } else {
                      setCalMonth((m) => m - 1);
                    }
                  }}
                  title="Previous month"
                  className="w-6 h-6 rounded-lg text-xs text-stone-500 hover:bg-stone-100 cursor-pointer"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!today) return;
                    setCalYear(today.getFullYear());
                    setCalMonth(today.getMonth());
                    setSelectedDateKey(todayKey);
                  }}
                  title="Back to today"
                  className="w-6 h-6 rounded-lg text-[10px] text-stone-500 hover:bg-stone-100 cursor-pointer"
                >
                  ●
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (calMonth === 11) {
                      setCalMonth(0);
                      setCalYear((y) => y + 1);
                    } else {
                      setCalMonth((m) => m + 1);
                    }
                  }}
                  title="Next month"
                  className="w-6 h-6 rounded-lg text-xs text-stone-500 hover:bg-stone-100 cursor-pointer"
                >
                  ›
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-stone-400 mb-2">
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                <span key={i}>{d}</span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-1.5 text-center text-xs">
              {calendarCells.map((day, idx) => {
                if (day === null) return <span key={idx} />;
                const dateStr = `${calYear}-${String(calMonth + 1).padStart(
                  2,
                  "0"
                )}-${String(day).padStart(2, "0")}`;
                const isToday = Boolean(todayKey) && dateStr === todayKey;
                const isSelected =
                  Boolean(selectedDateKey) && dateStr === selectedDateKey;
                const hasDue = dueDateSet.has(dateStr);

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedDateKey(dateStr)}
                    className="flex flex-col items-center cursor-pointer"
                  >
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center font-medium transition ${
                        isSelected
                          ? "bg-stone-900 text-white"
                          : isToday
                          ? "bg-amber-100 text-amber-900 font-bold"
                          : hasDue
                          ? "bg-rose-50 text-rose-700 font-semibold hover:bg-rose-100"
                          : "text-stone-700 hover:bg-stone-100"
                      }`}
                    >
                      {day}
                    </span>
                    {hasDue && (
                      <span
                        className={`w-1 h-1 rounded-full mt-0.5 ${
                          isSelected ? "bg-amber-400" : "bg-rose-400"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-100 via-orange-50 to-rose-100 rounded-3xl p-5 border border-amber-200/70 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-900">
                📅{" "}
                {selectedDateKey
                  ? new Date(selectedDateKey + "T00:00:00").toLocaleDateString(
                      "en-US",
                      { day: "numeric", month: "short" }
                    )
                  : "Today"}
              </p>
              <button
                type="button"
                onClick={() => openAddModal(selectedDateKey)}
                className="text-[11px] font-bold bg-stone-900 text-white px-2.5 py-1 rounded-xl hover:bg-stone-800 transition cursor-pointer"
              >
                + Add
              </button>
            </div>

            {selectedDayTasks.length === 0 ? (
              <p className="text-xs text-stone-600">
                No tasks due on this day.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedDayTasks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => openEditModal(t)}
                    className="w-full text-left rounded-2xl bg-white/80 hover:bg-white px-3 py-2 border border-white transition cursor-pointer"
                  >
                    <p
                      className={`text-xs font-semibold truncate ${
                        t.is_done
                          ? "line-through text-stone-400"
                          : "text-stone-900"
                      }`}
                    >
                      {t.task}
                    </p>
                    <p className="text-[10px] text-stone-500 capitalize">
                      {t.priority} priority • {t.is_done ? "Done" : "To-do"}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* ==================== ADD / EDIT MODAL ==================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-xl border border-stone-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-stone-900">
                {editingTodo ? "Edit Task" : "Add New Task"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="mb-4 rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  value={task}
                  onChange={(e) => setTask(e.target.value)}
                  placeholder="e.g., Finish ERP assignment"
                  className="w-full rounded-2xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-stone-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write a short note..."
                  className="w-full rounded-2xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-stone-900 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full rounded-2xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-stone-900 bg-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-2xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-stone-900"
                  />
                </div>
              </div>

              {editingTodo && (
                <label className="flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isDone}
                    onChange={(e) => setIsDone(e.target.checked)}
                    className="rounded"
                  />
                  Mark as completed
                </label>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-2xl bg-stone-100 text-sm font-semibold text-stone-700 hover:bg-stone-200 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-2xl bg-stone-900 text-sm font-semibold text-white hover:bg-stone-800 transition disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? "Saving..."
                    : editingTodo
                    ? "Save Changes"
                    : "Add Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== DELETE CONFIRM MODAL ==================== */}
      {deleteTargetId !== null && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-xl border border-stone-200 text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-3 text-xl">
              🗑
            </div>
            <h3 className="text-base font-bold text-stone-900">
              Delete this task?
            </h3>
            <p className="text-xs text-stone-500 mt-1 mb-5">
              This action cannot be undone.
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="flex-1 py-2.5 rounded-2xl bg-stone-100 text-sm font-semibold text-stone-700 hover:bg-stone-200 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="flex-1 py-2.5 rounded-2xl bg-rose-600 text-sm font-semibold text-white hover:bg-rose-700 transition cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TOAST NOTIFICATION ==================== */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-lg text-xs font-semibold border transition ${
            toast.type === "success"
              ? "bg-stone-900 text-white border-stone-800"
              : "bg-rose-600 text-white border-rose-500"
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}