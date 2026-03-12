import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

const CALENDAR_API = "https://www.googleapis.com/calendar/v3";

async function getAccessToken() {
    // NextAuthのセッションからアクセストークンを取得
    const session = await getServerSession();
    return (session as any)?.accessToken as string | undefined;
}

// Google Calendarにイベントを作成
export async function POST(req: NextRequest) {
    const token = await getAccessToken();
    if (!token) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title, description, dueDate } = body;

    const startTime = new Date(dueDate);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // 1時間後

    const event = {
        summary: `[Todo] ${title}`,
        description: description ?? "",
        start: {
            dateTime: startTime.toISOString(),
            timeZone: "Asia/Tokyo",
        },
        end: {
            dateTime: endTime.toISOString(),
            timeZone: "Asia/Tokyo",
        },
    };

    const res = await fetch(`${CALENDAR_API}/calendars/primary/events`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(event),
    });

    if (!res.ok) {
        const err = await res.json();
        return NextResponse.json({ error: err }, { status: res.status });
    }

    const data = await res.json();
    return NextResponse.json({ eventId: data.id, htmlLink: data.htmlLink });
}

// Google Calendarのイベントを削除
export async function DELETE(req: NextRequest) {
    const token = await getAccessToken();
    if (!token) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const eventId = searchParams.get("eventId");
    if (!eventId) {
        return NextResponse.json({ error: "eventId is required" }, { status: 400 });
    }

    const res = await fetch(
        `${CALENDAR_API}/calendars/primary/events/${eventId}`,
        {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        }
    );

    if (!res.ok && res.status !== 404) {
        return NextResponse.json({ error: "Failed to delete" }, { status: res.status });
    }

    return NextResponse.json({ success: true });
}
