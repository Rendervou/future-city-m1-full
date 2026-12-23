// Thresholds are game assumptions.
export function getAlerts(m) {
  return [
    m.congestion > 25 && { tool: "road", text: "Traffic is heavy. Add connected roads." },
    m.greenSpace < 10 && { tool: "park", text: "Not enough green space." },
    m.capacity - m.population < 500 && { tool: "apartment", text: "Housing is almost full." },
    m.monthlyBalance < 0 && { tool: "office", text: "The city is losing money." },
  ].filter(Boolean);
}