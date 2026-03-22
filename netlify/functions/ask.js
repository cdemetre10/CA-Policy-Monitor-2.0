// netlify/functions/ask.js
// Netlify Serverless Function — keeps your ANTHROPIC_API_KEY secret.
// Enforces a per-IP rate limit of 20 requests per hour.

const RATE_LIMIT = 20;
const WINDOW_MS = 60 * 60 * 1000; // 1 hour

// In-memory store (resets on cold start — good enough for abuse prevention)
const ipRequestLog = new Map();

function getRateLimitInfo(ip) {
  const now = Date.now();
  const entry = ipRequestLog.get(ip) || { count: 0, windowStart: now };

  if (now - entry.windowStart > WINDOW_MS) {
    entry.count = 0;
    entry.windowStart = now;
  }

  entry.count += 1;
  ipRequestLog.set(ip, entry);

  return {
    allowed: entry.count <= RATE_LIMIT,
    remaining: Math.max(0, RATE_LIMIT - entry.count),
    resetAt: new Date(entry.windowStart + WINDOW_MS).toISOString(),
  };
}

export const handler = async function (event, context) {
  // Only allow POST
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  }

  // CORS headers
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };

  // Handle OPTIONS preflight
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  // Rate limiting
  const ip =
    event.headers["x-forwarded-for"]?.split(",")[0] ||
    event.headers["client-ip"] ||
    "unknown";
  const { allowed, remaining, resetAt } = getRateLimitInfo(ip);

  if (!allowed) {
    return {
      statusCode: 429,
      headers: { ...headers, "X-RateLimit-Remaining": "0", "X-RateLimit-Reset": resetAt },
      body: JSON.stringify({ error: "Rate limit exceeded. Please try again later.", resetAt }),
    };
  }

  // Check API key
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("ANTHROPIC_API_KEY environment variable is not set.");
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Server configuration error." }),
    };
  }

  // Parse and validate payload
  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: "Invalid JSON body." }),
    };
  }

  const { system, messages, tools } = body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: "Invalid request: messages array required." }),
    };
  }

  const anthropicPayload = {
    model: "claude-sonnet-4-5-20250929",
    max_tokens: 1000,
    ...(system && { system }),
    messages,
    ...(tools && { tools }),
  };

  const baseUrl = process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com";

  try {
    const response = await fetch(`${baseUrl}/v1/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-beta": "web-search-2025-03-05",
      },
      body: JSON.stringify(anthropicPayload),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Anthropic API error:", data);
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({ error: data.error?.message || "Upstream API error." }),
      };
    }

    return {
      statusCode: 200,
      headers: { ...headers, "X-RateLimit-Remaining": String(remaining), "X-RateLimit-Reset": resetAt },
      body: JSON.stringify(data),
    };
  } catch (err) {
    console.error("Proxy fetch error:", err);
    return {
      statusCode: 502,
      headers,
      body: JSON.stringify({ error: "Failed to reach AI service. Please try again." }),
    };
  }
};
