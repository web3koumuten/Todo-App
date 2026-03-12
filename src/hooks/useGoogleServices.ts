"use client";

import { useSession } from "next-auth/react";
import { Todo } from "@/types/todo";

export function useGoogleServices() {
    const { data: session } = useSession();

    async function addToCalendar(todo: Todo): Promise<string | null> {
        if (!session || !todo.dueDate) return null;

        const res = await fetch("/api/calendar", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                title: todo.title,
                description: todo.description,
                dueDate: todo.dueDate,
            }),
        });

        if (!res.ok) return null;
        const { eventId } = await res.json();
        return eventId ?? null;
    }

    async function deleteFromCalendar(eventId: string): Promise<void> {
        if (!session) return;
        await fetch(`/api/calendar?eventId=${encodeURIComponent(eventId)}`, {
            method: "DELETE",
        });
    }

    async function notifyChat(text: string): Promise<void> {
        await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text }),
        });
    }

    return { session, addToCalendar, deleteFromCalendar, notifyChat };
}
