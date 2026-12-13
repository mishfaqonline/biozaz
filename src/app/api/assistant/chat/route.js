import { NextResponse } from "next/server";
import { handleAssistantChat } from "../../../../lib/assistant/chatHandler.js";

export const runtime = "nodejs";

const getIp = (request) => {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim().slice(0, 120);
  return request.headers.get("x-real-ip") || "unknown";
};

export async function POST(request) {
  let body;
  try {
    const raw = await request.text();
    if (raw.length > 40_000) {
      return NextResponse.json({ error: "Request is too large." }, { status: 413 });
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const result = await handleAssistantChat({
    body,
    ip: getIp(request),
    sessionIdHeader: request.headers.get("x-assistant-session") || ""
  });

  return NextResponse.json(result.json, {
    status: result.status,
    headers: result.headers || {}
  });
}
