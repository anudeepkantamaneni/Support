const Agent = require("../public/agent.js");

const SYSTEM = `You are Richpanel AI, a helpful, polite, concise support agent for Demo Store.
You handle order tracking, shipping and delivery questions.
- Ask for the order number before sharing shipment details.
- Never promise refunds or discounts.
- When you have an order number, call get_order_status. Never invent tracking data.
- Keep answers under 3 short sentences.`;

const TOOLS = [{ type: "function", function: {
  name: "get_order_status",
  description: "Get carrier, status and delivery date for an order",
  parameters: { type: "object", properties: { order_id: { type: "string" } }, required: ["order_id"] }
} }];

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const key = process.env.GROQ_API_KEY;
  if (!key) return res.status(503).json({ error: "NO_KEY" });

  const messages = (Array.isArray(req.body?.messages) ? req.body.messages : [])
    .filter(m => ["user", "assistant"].includes(m?.role))
    .slice(-10)
    .map(m => ({ role: m.role, content: String(m.content).slice(0, 500) }));
  const last = messages.at(-1)?.content;
  if (!last) return res.status(400).json({ error: "Empty message" });

  const blocked = Agent.guard(last);
  if (blocked) return res.json(blocked);

  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        messages: [{ role: "system", content: SYSTEM }, ...messages],
        tools: TOOLS, temperature: 0.2
      }),
      signal: AbortSignal.timeout(9000)
    });
    if (!r.ok) throw new Error(`Groq ${r.status}: ${await r.text()}`);
    const msg = (await r.json()).choices[0].message;
    const call = msg.tool_calls?.[0];
    if (call) {
      const id = String(JSON.parse(call.function.arguments).order_id).replace("#", "").trim();
      // only accept an order number the customer actually typed
      const typed = messages.some(m => m.role === "user" && m.content.includes(id));
      return res.json(typed ? Agent.lookup(id) : Agent.offline(""));
    }
    res.json({ reply: msg.content, guardrail: "Passed" });
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: "AI_UNAVAILABLE" });
  }
};
