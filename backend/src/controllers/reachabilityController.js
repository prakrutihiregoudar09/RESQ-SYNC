import { computeReachabilityAnalysis } from '../services/reachabilityService.js';

export function calculateReachability(req, res) {
  const result = computeReachabilityAnalysis(req.validatedBody);

  res.json({
    success: true,
    reachability: result,
  });
}
