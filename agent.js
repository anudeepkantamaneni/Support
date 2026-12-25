// Shared rules: used by the browser (demo mode) and the server (live AI mode)
(function (root) {
  const ORDERS = {
    "1042": { carrier: "FedEx", status: "In Transit", eta: "Dec 27, 2026" },
    "1120": { carrier: "Delhivery", status: "Packed", eta: "Dec 29, 2026" },
    "1089": { carrier: "UPS", status: "Delivered", eta: "Dec 24, 2026" }
  };
  const get_order_status = id =>
    ORDERS[String(id).replace("#", "").trim()] || { error: "ORDER_NOT_FOUND" };

  // Guardrail 2 is enforced in code, so the AI can never promise money
  function guard(text) {
    if (/\b(human|real person|talk to (an? )?(agent|someone))\b/i.test(text))
      return { reply: "Sure. Use the button below to hand this chat to a human.", guardrail: "Escalated to human" };
    if (!/refund|money back|cash ?back|discount|coupon|compensat/i.test(text)) return null;
    return { reply: "I can't approve refunds or discounts here. I'm escalating this to a human support specialist.", guardrail: "Escalated to human" };
  }

  function lookup(id) {
    const clean = String(id).replace("#", "").trim();
    const result = get_order_status(clean);
    const reply = result.error
      ? `I couldn't find order #${clean}. Please check the number, or I can connect you with a human specialist.`
      : `Hi! Here's order #${clean}:\n• Carrier: ${result.carrier}\n• Status: ${result.status}\n• ${result.status === "Delivered" ? "Delivered on" : "Estimated delivery"}: ${result.eta}`;
    return { reply, tool: `get_order_status("${clean}")`, result, guardrail: result.error ? "Order not found" : "Passed" };
  }

  function offline(text) {
    const id = text.match(/\b\d{4,6}\b/);
    return guard(text) || (id ? lookup(id[0])
      : { reply: "Hi! Please share your order number so I can check your shipment.", guardrail: "Verification needed" });
  }

  const api = { guard, lookup, offline };
  if (typeof module !== "undefined") module.exports = api; else root.Agent = api;
})(this);
