"use client";

import { useState, useEffect, useCallback } from "react";
import { Todo, Priority } from "@/types/todo";

const STORAGE_KEY = "gws-todos";

function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadFromStorage(): Todo[] {
    if (typeof window === "undefined") return [];
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveToStorage(todos: Todo[]): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

export function useTodos() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        setTodos(loadFromStorage());
        setLoaded(true);
    }, []);

    const persist = useCallback((updated: Todo[]) => {
        setTodos(updated);
        saveToStorage(updated);
    }, []);

    const addTodo = useCallback(
        (
            title: string,
            options?: {
                description?: string;
                priority?: Priority;
                dueDate?: string;
                label?: string;
            }
        ) => {
            const now = new Date().toISOString();
            const todo: Todo = {
                id: generateId(),
                title,
                description: options?.description,
                completed: false,
                priority: options?.priority ?? "medium",
                dueDate: options?.dueDate,
                label: options?.label,
                createdAt: now,
                updatedAt: now,
            };
            persist([todo, ...todos]);
            return todo;
        },
        [todos, persist]
    );

    const updateTodo = useCallback(
        (id: string, patch: Partial<Omit<Todo, "id" | "createdAt">>) => {
            persist(
                todos.map((t) =>
                    t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t
                )
            );
        },
        [todos, persist]
    );

    const deleteTodo = useCallback(
        (id: string) => {
            persist(todos.filter((t) => t.id !== id));
        },
        [todos, persist]
    );

    const toggleTodo = useCallback(
        (id: string) => {
            persist(
                todos.map((t) =>
                    t.id === id
                        ? { ...t, completed: !t.completed, updatedAt: new Date().toISOString() }
                        : t
                )
            );
        },
        [todos, persist]
    );

    return { todos, loaded, addTodo, updateTodo, deleteTodo, toggleTodo };
}
