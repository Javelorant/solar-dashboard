const DEFAULT_RATE = parseFloat(process.env.GRID_RATE_PER_KWH) || 0.13;
const DEFAULT_INSTALL = parseFloat(process.env.DEFAULT_INSTALL_COST) || 15000;

function calculateSavings(readings, gridRate = DEFAULT_RATE) {
  const totalEnergy = readings.reduce((s, r) => s + (r.energy_kWh || 0), 0);
  const savings = totalEnergy * gridRate;
  const co2_kg = totalEnergy * 0.386;
  return {
    totalEnergy_kWh: +totalEnergy.toFixed(3),
    savings: +savings.toFixed(2),
    co2_kg: +co2_kg.toFixed(2),
  };
}

function calculateROI(totalSavings, installCost = DEFAULT_INSTALL) {
  const roi_pct = installCost > 0 ? (totalSavings / installCost) * 100 : 0;
  return {
    totalSavings: +totalSavings.toFixed(2),
    installCost,
    remainingCost: +Math.max(0, installCost - totalSavings).toFixed(2),
    roi_pct: +roi_pct.toFixed(2),
  };
}

function calculateProjections(dailySavings, monthlySavings) {
  const annual = monthlySavings * 12;
  const paybackYears = annual > 0 ? DEFAULT_INSTALL / annual : null;
  return {
    daily:   +dailySavings.toFixed(2),
    monthly: +monthlySavings.toFixed(2),
    annual:  +annual.toFixed(2),
    fiveYear: +(annual * 5).toFixed(2),
    paybackYears: paybackYears ? +paybackYears.toFixed(1) : null,
  };
}

module.exports = { calculateSavings, calculateROI, calculateProjections };
