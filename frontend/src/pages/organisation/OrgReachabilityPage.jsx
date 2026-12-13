import { useCallback, useEffect, useState } from 'react';
import { Calculator, RotateCcw } from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import { apiRequest } from '../../services/api';
import { REACHABILITY_DEFAULT_FACTORS } from '../../data/demoData';

/**
 * Eight-factor weighted Reachability Analysis connected to POST /api/reachability/calculate.
 */
function OrgReachabilityPage() {
  const [factors, setFactors] = useState(REACHABILITY_DEFAULT_FACTORS);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const runBackendCalculation = useCallback(async (factorList) => {
    setLoading(true);
    setError('');
    try {
      const payload = {};
      factorList.forEach((f) => {
        payload[f.id] = f.score;
      });
      const response = await apiRequest('/reachability/calculate', {
        method: 'POST',
        body: payload,
      });
      setResult(response.reachability);
    } catch (err) {
      setError(err.message || 'Unable to calculate reachability score.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runBackendCalculation(REACHABILITY_DEFAULT_FACTORS);
  }, [runBackendCalculation]);

  function handleScoreChange(id, nextValue) {
    const clamped = Math.max(0, Math.min(100, Number(nextValue) || 0));
    setFactors((prev) =>
      prev.map((factor) =>
        factor.id === id ? { ...factor, score: clamped } : factor,
      ),
    );
  }

  function handleReset() {
    setFactors(REACHABILITY_DEFAULT_FACTORS);
    runBackendCalculation(REACHABILITY_DEFAULT_FACTORS);
  }

  const totalScore = result?.totalScore ?? 0;
  const confidence = result?.confidenceLevel ?? 'Low';

  const gaugeColor =
    confidence === 'High'
      ? '#168B80'
      : confidence === 'Moderate'
        ? '#E6A23C'
        : '#C83D43';

  const confidenceBadgeClass =
    confidence === 'High'
      ? 'badge--low'
      : confidence === 'Moderate'
        ? 'badge--high'
        : 'badge--critical';

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Reachability Analysis</h2>
            <p className="panel-subtitle">
              Backend 8-factor weighted score (Total Weight: 100%).
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => runBackendCalculation(factors)}
              disabled={loading}
            >
              <Calculator size={15} />
              <span>Calculate via API</span>
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleReset}
              disabled={loading}
            >
              <RotateCcw size={15} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {error && (
          <div style={{ color: 'var(--emergency-red)', marginBottom: '12px' }} role="alert">
            {error}
          </div>
        )}

        {loading && !result ? (
          <LoadingSpinner label="Calculating reachability..." />
        ) : (
          result && (
            <div className="grid-2" style={{ alignItems: 'center' }}>
              <div className="gauge-box">
                <span
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'var(--slate-600)',
                  }}
                >
                  Overall Reachability Score
                </span>
                <div
                  style={{
                    fontSize: '3rem',
                    fontWeight: 800,
                    color: 'var(--navy-dark)',
                    lineHeight: 1.15,
                    marginTop: '6px',
                  }}
                >
                  {totalScore}
                  <span style={{ fontSize: '1.1rem', color: 'var(--slate-500)' }}>
                    {' '}
                    / 100
                  </span>
                </div>

                <div className="gauge-bar-track" aria-label="Reachability score gauge">
                  <div
                    className="gauge-bar-fill"
                    style={{
                      width: `${totalScore}%`,
                      backgroundColor: gaugeColor,
                    }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginTop: '6px',
                  }}
                >
                  <span style={{ fontSize: '0.88rem', color: 'var(--slate-600)' }}>
                    Confidence Level:
                  </span>
                  <span className={`badge ${confidenceBadgeClass}`}>
                    {confidence} Confidence
                  </span>
                </div>

                <p
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--slate-500)',
                    marginTop: '12px',
                    textAlign: 'center',
                  }}
                >
                  {result.disclaimer}
                </p>
              </div>

              <div style={{ display: 'grid', gap: '10px' }}>
                <h3 className="panel-title">Backend Weighted Contribution</h3>
                {(result.breakdown || []).map((factor) => (
                  <div
                    key={factor.key}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.88rem',
                      padding: '6px 10px',
                      backgroundColor: 'var(--bg-light)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <span>
                      {factor.label} ({factor.weightPercent}%)
                    </span>
                    <strong style={{ fontFamily: 'var(--font-mono)' }}>
                      {factor.rawScore} &rarr; +{factor.weightedScore}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          )
        )}
      </div>

      <div className="panel-card">
        <div className="panel-header">
          <h3 className="panel-title">Adjust Factor Scores (0&ndash;100)</h3>
          <p className="panel-subtitle">
            Modify values and click &ldquo;Calculate via API&rdquo; to evaluate
            on the backend.
          </p>
        </div>

        <div className="grid-2">
          {factors.map((factor) => (
            <div
              key={factor.id}
              style={{
                padding: '14px 16px',
                border: '1px solid var(--grey-200)',
                borderRadius: 'var(--radius-sm)',
                display: 'grid',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                <label
                  htmlFor={`factor-${factor.id}`}
                  style={{ fontWeight: 600, fontSize: '0.92rem' }}
                >
                  {factor.label}
                </label>
                <span className="badge badge--neutral">
                  Weight: {factor.weight}%
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input
                  id={`factor-${factor.id}`}
                  type="range"
                  min={0}
                  max={100}
                  value={factor.score}
                  onChange={(e) => handleScoreChange(factor.id, e.target.value)}
                  style={{ flex: 1, accentColor: '#168B80' }}
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  aria-label={`${factor.label} numeric score`}
                  className="form-input"
                  style={{ width: '74px', padding: '6px 8px', textAlign: 'center' }}
                  value={factor.score}
                  onChange={(e) => handleScoreChange(factor.id, e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default OrgReachabilityPage;
