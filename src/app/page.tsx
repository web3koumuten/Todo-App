"use client";

import { useState, useMemo } from "react";
import { useSession } from "next-auth/react";
import { Header } from "@/components/Header";
import { TodoForm } from "@/components/TodoForm";
import { TodoItem } from "@/components/TodoItem";
import { useTodos } from "@/hooks/useTodos";
import { useGoogleServices } from "@/hooks/useGoogleServices";
import { Todo, Priority } from "@/types/todo";
import styles from "./page.module.css";

type FilterType = "all" | "active" | "completed";
type SortType = "createdAt" | "dueDate" | "priority";

const PRIORITY_ORDER: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

export default function Home() {
  const { data: session } = useSession();
  const { todos, loaded, addTodo, updateTodo, deleteTodo, toggleTodo } = useTodos();
  const { addToCalendar, deleteFromCalendar, notifyChat } = useGoogleServices();

  const [filter, setFilter] = useState<FilterType>("all");
  const [sort, setSort] = useState<SortType>("createdAt");
  const [search, setSearch] = useState("");
  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" } | null>(null);

  function showNotification(message: string, type: "success" | "error" = "success") {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  }

  // フィルタ・ソート・検索を適用したTodoリスト
  const filteredTodos = useMemo(() => {
    let list = todos;
    if (filter === "active") list = list.filter((t) => !t.completed);
    if (filter === "completed") list = list.filter((t) => t.completed);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description?.toLowerCase().includes(q) ||
          t.label?.toLowerCase().includes(q)
      );
    }
    return [...list].sort((a, b) => {
      if (sort === "priority") return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      if (sort === "dueDate") {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [todos, filter, sort, search]);

  async function handleAddTodo(
    title: string,
    options: { description?: string; priority: Priority; dueDate?: string; label?: string }
  ) {
    const todo = addTodo(title, options);
    return todo;
  }

  async function handleDelete(todo: Todo) {
    if (todo.calendarEventId) {
      await deleteFromCalendar(todo.calendarEventId);
    }
    deleteTodo(todo.id);
  }

  async function handleAddToCalendar(todo: Todo) {
    if (!todo.dueDate) {
      showNotification("期限を設定してください", "error");
      return;
    }
    const eventId = await addToCalendar(todo);
    if (eventId) {
      updateTodo(todo.id, { calendarEventId: eventId });
      showNotification("Google Calendarにイベントを追加しました 📅");
    } else {
      showNotification("Calendarへの追加に失敗しました", "error");
    }
  }

  async function handleNotifyChat(todo: Todo) {
    const dueText = todo.dueDate
      ? `期限: ${new Date(todo.dueDate).toLocaleString("ja-JP")}`
      : "";
    const text = `📋 *${todo.title}*\n優先度: ${todo.priority}　${dueText}`.trim();
    await notifyChat(text);
    showNotification("Google Chatに通知しました 💬");
  }

  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <div className={styles.page}>
      <Header session={session} />

      {notification && (
        <div className={`${styles.notification} ${styles[notification.type]}`}>
          {notification.message}
        </div>
      )}

      <main className={styles.main}>
        {/* サイドバー */}
        <aside className={styles.sidebar}>
          <div className={styles.stat}>
            <span className={styles.statNum}>{activeCount}</span>
            <span className={styles.statLabel}>残りタスク</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statNum}>{completedCount}</span>
            <span className={styles.statLabel}>完了</span>
          </div>

          <div className={styles.divider} />

          <nav className={styles.filterNav}>
            {(["all", "active", "completed"] as FilterType[]).map((f) => (
              <button
                key={f}
                className={`${styles.filterBtn} ${filter === f ? styles.activeFilter : ""}`}
                onClick={() => setFilter(f)}
              >
                {f === "all" ? "すべて" : f === "active" ? "未完了" : "完了済み"}
              </button>
            ))}
          </nav>

          <div className={styles.divider} />

          <div className={styles.sortSection}>
            <p className={styles.sortLabel}>並び順</p>
            {(["createdAt", "dueDate", "priority"] as SortType[]).map((s) => (
              <button
                key={s}
                className={`${styles.filterBtn} ${sort === s ? styles.activeFilter : ""}`}
                onClick={() => setSort(s)}
              >
                {s === "createdAt" ? "作成日" : s === "dueDate" ? "期限" : "優先度"}
              </button>
            ))}
          </div>

          {!session && (
            <>
              <div className={styles.divider} />
              <p className={styles.gwsHint}>
                Googleでログインすると<br />
                CalendarやChatと連携できます
              </p>
            </>
          )}
        </aside>

        {/* メインコンテンツ */}
        <div className={styles.content}>
          <div className={styles.addSection}>
            <TodoForm onSubmit={handleAddTodo} />
          </div>

          {/* 検索バー */}
          <div className={styles.searchBar}>
            <input
              className={styles.searchInput}
              type="text"
              placeholder="タスクを検索..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button className={styles.clearSearch} onClick={() => setSearch("")}>
                ✕
              </button>
            )}
          </div>

          {!loaded ? (
            <div className={styles.empty}>読み込み中...</div>
          ) : filteredTodos.length === 0 ? (
            <div className={styles.empty}>
              {search ? "検索結果なし" : filter === "completed" ? "完了済みタスクなし" : "タスクを追加しましょう 🎯"}
            </div>
          ) : (
            <ul className={styles.list}>
              {filteredTodos.map((todo) => (
                <li key={todo.id}>
                  <TodoItem
                    todo={todo}
                    onToggle={toggleTodo}
                    onDelete={() => handleDelete(todo)}
                    onUpdate={updateTodo}
                    onAddToCalendar={handleAddToCalendar}
                    onNotifyChat={handleNotifyChat}
                    isLoggedIn={!!session}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
