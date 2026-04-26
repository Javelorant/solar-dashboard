const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function getPredictions(recentData, site) {
  // Fall back to mock if no key is set
  if (!process.env.GEMINI_API_KEY) {
    console.warn('No GEMINI_API_KEY set, using mock predictions');
    return getMockPredictions(site);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Condense data to avoid token waste — last 24 hourly averages
    const snapshot = recentData.slice(-24).map(d => ({
      time:       d.timestamp,
      power_kW:   d.avgPower_kW   || d.power_kW   || 0,
      efficiency: d.avgEfficiency || d.efficiency_pct || 0,
      temp_C:     d.avgTemp_C     || d.temperature_C  || 0,
      energy_kWh: d.totalEnergy_kWh || d.energy_kWh  || 0,
    }));

    const prompt = `
You are a solar energy AI analyst. Analyze this solar panel data and respond ONLY with valid JSON.

Site: ${site.siteName}
Capacity: ${site.systemCapacity_kW} kW
Panels: ${site.panelCount}
Location: ${site.location || 'Unknown'}

Recent 24-hour performance data:
${JSON.stringify(snapshot, null, 2)}

Respond ONLY with this exact JSON structure, no markdown, no explanation:
{
  "forecast24h": [
    { "hour": "HH:00", "predicted_kW": number, "lower_bound_kW": number, "upper_bound_kW": number, "confidence": number }
  ],
  "anomalies": [
    { "type": "string", "anomalyScore": number, "description": "string" }
  ],
  "degradationRisk": "low" | "medium" | "high",
  "degradationRiskScore": number,
  "weeklyEnergyPrediction_kWh": number,
  "recommendations": ["string"],
  "confidenceScore": number
}`;

    const result   = await model.generateContent(prompt);
    const text     = result.response.text();

    // Strip markdown code fences if Gemini wraps in them
    const clean    = text.replace(/```json|```/g, '').trim();
    const parsed   = JSON.parse(clean);

    return { ...parsed, modelUsed: 'gemini-1.5-pro' };

  } catch (err) {
    console.error('Gemini call failed, falling back to mock:', err.message);
    return { ...getMockPredictions(site), error: 'AI unavailable, showing mock data' };
  }
}

// ── Mock fallback (unchanged) ─────────────────────────────────────────────────
function getMockPredictions(site) {
  const now = new Date();
  const forecast = Array.from({ length: 24 }, (_, i) => {
    const hour = (now.getHours() + i) % 24;
    const sf   = hour >= 6 && hour <= 20 ? Math.exp(-Math.pow(hour - 13, 2) / 18) : 0;
    const base = (site.systemCapacity_kW || 10) * sf * 0.9;
    return {
      hour:             `${String(hour).padStart(2, '0')}:00`,
      predicted_kW:     +(base + (Math.random() - 0.5) * 0.4).toFixed(2),
      lower_bound_kW:   +(base * 0.82).toFixed(2),
      upper_bound_kW:   +(base * 1.18).toFixed(2),
      confidence:       +(0.74 + Math.random() * 0.22).toFixed(2),
    };
  });

  return {
    modelUsed: 'mock',
    forecast24h: forecast,
    weeklyEnergyPrediction_kWh: +(forecast.reduce((s, h) => s + h.predicted_kW, 0) * 7).toFixed(2),
    degradationRisk: 'medium',
    degradationRiskScore: 4.2,
    confidenceScore: 0.81,
    anomalies: [
      { type: 'efficiency_drop', anomalyScore: 0.73, description: 'PANEL-B2 showing persistent low output' },
    ],
    recommendations: [
      'Schedule cleaning for PANEL-B2',
      'Inspect PANEL-C1 connections for thermal stress',
      'Peak generation window: 11am–3pm',
    ],
    analysisNote: 'Mock predictions — set GEMINI_API_KEY in .env for real AI',
  };
}

module.exports = { getPredictions };