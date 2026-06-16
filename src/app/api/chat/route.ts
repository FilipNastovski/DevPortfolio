import { NextRequest } from "next/server";
import {
  checkRateLimit,
  getClientIp,
  recordTokenUsage,
} from "@/lib/rate-limit";

const API_URL = "https://integrate.api.nvidia.com/v1/chat/completions";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);

  if (!limit.allowed) {
    return new Response(
      JSON.stringify({ error: limit.error }),
      {
        status: 429,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const { messages } = await req.json();

  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) {
    return new Response("API key not configured", { status: 500 });
  }

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      Accept: "text/event-stream",
    },
    body: JSON.stringify({
      model: "google/diffusiongemma-26b-a4b-it",
      messages,
      max_tokens: 600,
      temperature: 0.7,
      top_p: 0.95,
      stream: true,
    }),
  });

  if (!res.ok) {
    const err = await res.text().catch(() => "");
    return new Response(err || "Upstream error", { status: res.status });
  }

  // Track token usage by intercepting the stream
  const ipAddr = ip;
  let totalChars = 0;

  const trackingStream = new TransformStream({
    transform(chunk, controller) {
      const text = new TextDecoder().decode(chunk);
      // Count chars from content deltas for token estimation
      const contentMatches = text.match(/"content":"([^"]*)"/g);
      if (contentMatches) {
        for (const m of contentMatches) {
          const content = m.slice(11, -1);
          totalChars += content.length;
        }
      }
      controller.enqueue(chunk);
    },
    flush() {
      // Estimate tokens: ~4 chars per token
      const estimatedTokens = Math.ceil(totalChars / 4);
      if (estimatedTokens > 0) {
        recordTokenUsage(ipAddr, estimatedTokens);
      }
    },
  });

  const trackedBody = res.body?.pipeThrough(trackingStream);

  return new Response(trackedBody, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
