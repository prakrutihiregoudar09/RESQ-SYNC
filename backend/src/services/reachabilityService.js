export const REACHABILITY_WEIGHTS = [
  { key: 'proximity', label: 'Proximity', weight: 18 },
  { key: 'areaCoverage', label: 'Area Coverage', weight: 14 },
  { key: 'serviceMatch', label: 'Service Match', weight: 22 },
  { key: 'liveResources', label: 'Live Resources', weight: 16 },
  { key: 'responseCapability', label: 'Response Capability', weight: 12 },
  { key: 'operationalReadiness', label: 'Operational Readiness', weight: 8 },
  { key: 'historicalPerformance', label: 'Historical Performance', weight: 6 },
  { key: 'terrainAccessibility', label: 'Terrain Accessibility', weight: 4 },
];

/**
 * Calculates the 8-factor weighted Reachability Score.
 * NOTE: Rule-based demonstration calculation, not a real-world rescue prediction.
 */
export function computeReachabilityAnalysis(factorScores) {
  let weightedTotal = 0;

  const breakdown = REACHABILITY_WEIGHTS.map((factor) => {
    const score = Number(factorScores[factor.key]);
    const weightedScore = Number(((score * factor.weight) / 100).toFixed(2));
    weightedTotal += weightedScore;

    return {
      key: factor.key,
      label: factor.label,
      weightPercent: factor.weight,
      rawScore: score,
      weightedScore,
    };
  });

  const totalScore = Number(weightedTotal.toFixed(2));

  let confidenceLevel = 'Low';
  if (totalScore >= 80) {
    confidenceLevel = 'High';
  } else if (totalScore >= 50) {
    confidenceLevel = 'Moderate';
  }

  return {
    totalScore,
    confidenceLevel,
    totalWeightPercent: 100,
    breakdown,
    disclaimer:
      'Rule-based demonstration calculation for frontend/backend simulation only, not a guaranteed real-world rescue prediction.',
  };
}
