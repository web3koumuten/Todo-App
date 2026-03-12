import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    const webhookUrl = process.env.GOOGLE_CHAT_WEBHOOK_URL;
    if (!webhookUrl) {
        return NextResponse.json(
            { error: "Webhook URL not configured" },
            { status: 500 }
        );
    }

    const { text } = await req.json();

    const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
    });

    if (!res.ok) {
        return NextResponse.json(
            { error: "Failed to send message to Google Chat" },
            { status: res.status }
        );
    }

    return NextResponse.json({ success: true });
}
