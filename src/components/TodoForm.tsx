"use client";

import { useState } from "react";
import { Todo, Priority } from "@/types/todo";
import styles from "./TodoForm.module.css";

interface Props {
    onSubmit: (
        title: string,
        options: {
            description?: string;
            priority: Priority;
            dueDate?: string;
            label?: string;
        }
    ) => void;
    initialValues?: Partial<Todo>;
    onCancel?: () => void;
    submitLabel?: string;
}

export function TodoForm({ onSubmit, initialValues, onCancel, submitLabel = "追加" }: Props) {
    const [title, setTitle] = useState(initialValues?.title ?? "");
    const [description, setDescription] = useState(initialValues?.description ?? "");
    const [priority, setPriority] = useState<Priority>(initialValues?.priority ?? "medium");
    const [dueDate, setDueDate] = useState(
        initialValues?.dueDate ? initialValues.dueDate.slice(0, 16) : ""
    );
    const [label, setLabel] = useState(initialValues?.label ?? "");

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!title.trim()) return;
        onSubmit(title.trim(), {
            description: description.trim() || undefined,
            priority,
            dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
            label: label.trim() || undefined,
        });
        // フォームをリセット（新規追加のとき）
        if (!initialValues) {
            setTitle("");
            setDescription("");
            setPriority("medium");
            setDueDate("");
            setLabel("");
        }
    }

    return (
        <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.field}>
                <input
                    className={styles.titleInput}
                    type="text"
                    placeholder="タスクを入力..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />
            </div>
            <div className={styles.row}>
                <div className={styles.field}>
                    <label className={styles.label}>優先度</label>
                    <select
                        className={styles.select}
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as Priority)}
                    >
                        <option value="low">低</option>
                        <option value="medium">中</option>
                        <option value="high">高</option>
                    </select>
                </div>
                <div className={styles.field}>
                    <label className={styles.label}>期限</label>
                    <input
                        className={styles.input}
                        type="datetime-local"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                    />
                </div>
                <div className={styles.field}>
                    <label className={styles.label}>ラベル</label>
                    <input
                        className={styles.input}
                        type="text"
                        placeholder="ラベル..."
                        value={label}
                        onChange={(e) => setLabel(e.target.value)}
                    />
                </div>
            </div>
            <div className={styles.field}>
                <textarea
                    className={styles.textarea}
                    placeholder="詳細（任意）"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                />
            </div>
            <div className={styles.actions}>
                {onCancel && (
                    <button type="button" className={styles.cancelBtn} onClick={onCancel}>
                        キャンセル
                    </button>
                )}
                <button type="submit" className={styles.submitBtn}>
                    {submitLabel}
                </button>
            </div>
        </form>
    );
}
