export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const MAX_HISTORY = 10;
const MAX_TOKENS_PER_MESSAGE = 1000;
const CHAR_LIMIT = MAX_TOKENS_PER_MESSAGE * 4;

function truncateMessage(msg: ChatMessage): ChatMessage {
  if (msg.content.length > CHAR_LIMIT) {
    return { ...msg, content: msg.content.slice(0, CHAR_LIMIT) + "..." };
  }
  return msg;
}

export async function sendChatMessage(
  messages: ChatMessage[],
  onChunk: (text: string) => void
): Promise<void> {
  const trimmed = messages.slice(-MAX_HISTORY).map(truncateMessage);

  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: trimmed }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    let message = `AI server error: ${res.status}`;
    if (errText) {
      try {
        const parsed = JSON.parse(errText);
        message = parsed.error || errText;
      } catch {
        message = `${message} — ${errText}`;
      }
    }
    throw new Error(message);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error("No response stream");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith("data: ")) continue;

      const data = trimmed.slice(6);
      if (data === "[DONE]") return;

      try {
        const parsed = JSON.parse(data);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) {
          onChunk(content);
        }
      } catch {
        // skip malformed SSE lines
      }
    }
  }
}
