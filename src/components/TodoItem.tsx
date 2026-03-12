"use client";

import { useState } from "react";
import { Todo } from "@/types/todo";
import { TodoForm } from "./TodoForm";
import styles from "./TodoItem.module.css";

interface Props {
    todo: Todo;
    onToggle: (id: string) => void;
    onDelete: (id: string) => void;
    onUpdate: (
        id: string,
        patch: Partial<Omit<Todo, "id" | "createdAt">>
    ) => void;
    onAddToCalendar: (todo: Todo) => Promise<void>;
    onNotifyChat: (todo: Todo) => Promise<void>;
    isLoggedIn: boolean;
}

const PRIORITY_LABEL: Record<Todo["priority"], string> = {
    low: "低",
    medium: "中",
    high: "高",
};

function formatDate(iso: string): string {
    const d = new Date(iso);
    return d.toLocaleString("ja-JP", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function TodoItem({
    todo,
    onToggle,
    onDelete,
    onUpdate,
    onAddToCalendar,
    onNotifyChat,
    isLoggedIn,
}: Props) {
    const [editing, setEditing] = useState(false);
    const [calLoading, setCalLoading] = useState(false);
    const [chatLoading, setChatLoading] = useState(false);
    const [expanded, setExpanded] = useState(false);

    async function handleAddCalendar() {
        setCalLoading(true);
        await onAddToCalendar(todo);
        setCalLoading(false);
    }

    async function handleNotifyChat() {
        setChatLoading(true);
        await onNotifyChat(todo);
        setChatLoading(false);
    }

    if (editing) {
        return (
            <div className={styles.item}>
                <TodoForm
                    initialValues={todo}
                    submitLabel="保存"
                    onSubmit={(title, options) => {
                        onUpdate(todo.id, { title, ...options });
                        setEditing(false);
                    }}
                    onCancel={() => setEditing(false)}
                />
            </div>
        );
    }

    const isOverdue =
        !todo.completed && todo.dueDate && new Date(todo.dueDate) < new Date();

    return (
        <div
            className={`${styles.item} ${todo.completed ? styles.completed : ""} ${isOverdue ? styles.overdue : ""
                }`}
        >
            <div className={styles.main}>
                <button
                    className={`${styles.checkbox} ${todo.completed ? styles.checked : ""}`}
                    onClick={() => onToggle(todo.id)}
                    aria-label="完了切り替え"
                >
                    {todo.completed && (
                        <svg viewBox="0 0 16 16" fill="none" width="12" height="12">
                            <path
                                d="M2.5 8.5l4 4 7-7"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    )}
                </button>

                <div className={styles.content} onClick={() => setExpanded(!expanded)}>
                    <span className={styles.title}>{todo.title}</span>
                    <div className={styles.meta}>
                        <span className={`${styles.priority} ${styles[todo.priority]}`}>
                            {PRIORITY_LABEL[todo.priority]}
                        </span>
                        {todo.label && <span className={styles.label}>{todo.label}</span>}
                        {todo.dueDate && (
                            <span className={`${styles.dueDate} ${isOverdue ? styles.overdueText : ""}`}>
                                {isOverdue ? "⚠ " : ""}
                                {formatDate(todo.dueDate)}
                            </span>
                        )}
                        {todo.calendarEventId && (
                            <span className={styles.badge}>📅 Calendarに追加済み</span>
                        )}
                    </div>
                </div>

                <div className={styles.actions}>
                    {isLoggedIn && todo.dueDate && !todo.calendarEventId && (
                        <button
                            className={styles.actionBtn}
                            onClick={handleAddCalendar}
                            disabled={calLoading}
                            title="Google Calendarに追加"
                        >
                            {calLoading ? "⟳" : "📅"}
                        </button>
                    )}
                    {isLoggedIn && (
                        <button
                            className={styles.actionBtn}
                            onClick={handleNotifyChat}
                            disabled={chatLoading}
                            title="Google Chatに通知"
                        >
                            {chatLoading ? "⟳" : "💬"}
                        </button>
                    )}
                    <button
                        className={styles.actionBtn}
                        onClick={() => setEditing(true)}
                        title="編集"
                    >
                        ✏️
                    </button>
                    <button
                        className={`${styles.actionBtn} ${styles.deleteBtn}`}
                        onClick={() => onDelete(todo.id)}
                        title="削除"
                    >
                        🗑
                    </button>
                </div>
            </div>

            {expanded && todo.description && (
                <div className={styles.description}>{todo.description}</div>
            )}
        </div>
    );
}
