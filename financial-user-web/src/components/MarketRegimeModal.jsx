import React from 'react';
import {
  X,
  Activity,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Compass,
  Layers,
  RefreshCw,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

export function MarketRegimeModal({
  isOpen,
  marketRegime,
  rawResult,
  isLoading = false,
  error = null,
  onRefresh,
  onClose,
}) {
  if (!isOpen) return null;

  const fallbackStep0 = rawResult?.step_0_regime || rawResult?.step0 || null;
  const data = marketRegime || (!error ? fallbackStep0 : null);

  const regime = data?.regime || 'UNKNOWN';
  const isRiskOn = regime === 'RISK_ON';
  const isRiskOff = regime === 'RISK_OFF';

  const accentColor = isRiskOn
    ? 'var(--green-profit)'
    : isRiskOff
    ? 'var(--red-loss)'
    : 'var(--amber-gold)';
  const accentBg = isRiskOn
    ? 'rgba(16, 185, 129, 0.14)'
    : isRiskOff
    ? 'rgba(239, 68, 68, 0.14)'
    : 'rgba(245, 158, 11, 0.14)';

  const fmtNum = (val, decimals = 2, suffix = '') =>
    val != null && !Number.isNaN(Number(val)) ? `${Number(val).toFixed(decimals)}${suffix}` : 'N/D';
  const fmtSigned = (val, decimals = 2, suffix = '') => {
    if (val == null || Number.isNaN(Number(val))) return 'N/D';
    const n = Number(val);
    return `${n >= 0 ? '+' : ''}${n.toFixed(decimals)}${suffix}`;
  };
  const fmtPrice = (val) =>
    val != null && !Number.isNaN(Number(val)) ? `$${Number(val).toFixed(2)}` : 'N/D';

  const vixVal = data?.vix != null ? Number(data.vix) : null;
  const vixEma10 = data?.vix_ema10 != null ? Number(data.vix_ema10) : null;
  const vixEma20 = data?.vix_ema20 != null ? Number(data.vix_ema20) : null;
  const vixZ60 = data?.vix_zscore_60d != null ? Number(data.vix_zscore_60d) : null;
  const vixTermRatio = data?.vix_term_ratio != null ? Number(data.vix_term_ratio) : null;
  const vvixVal = data?.vvix != null ? Number(data.vvix) : null;
  const calmStreak = data?.vix_calm_streak != null ? Number(data.vix_calm_streak) : null;
  const isStationary = Boolean(data?.vix_regime_stationary);
  const isLiveIntraday = data?.vix_price_mode === 'LIVE_INTRADAY';

  const spyPrice = data?.spy_price != null ? Number(data.spy_price) : null;
  const spySma20 = data?.spy_sma20 != null ? Number(data.spy_sma20) : null;
  const spySma50 = data?.spy_sma50 != null ? Number(data.spy_sma50) : null;
  const qqqPrice = data?.qqq_price != null ? Number(data.qqq_price) : null;
  const qqqSma20 = data?.qqq_sma20 != null ? Number(data.qqq_sma20) : null;
  const qqqSma50 = data?.qqq_sma50 != null ? Number(data.qqq_sma50) : null;

  const breadth50 = data?.sp500_breadth_50d != null ? Number(data.sp500_breadth_50d) : null;
  const breadth200 = data?.sp500_breadth_200d != null ? Number(data.sp500_breadth_200d) : null;
  const yield10y = data?.us_10y_yield != null ? Number(data.us_10y_yield) : null;
  const wtiOil = data?.wti_oil_price != null ? Number(data.wti_oil_price) : null;
  const goldPrice = data?.gold_price != null ? Number(data.gold_price) : null;
  const riskMult = data?.risk_multiplier != null ? Number(data.risk_multiplier) : null;
  const strategyProfile = data?.strategy_profile || 'N/D';
  const leadingSectors = Array.isArray(data?.leading_sectors) ? data.leading_sectors : [];
  const laggingSectors = Array.isArray(data?.lagging_sectors) ? data.lagging_sectors : [];

  const termLabel =
    vixTermRatio == null
      ? 'N/D'
      : vixTermRatio >= 1.0
      ? 'BACKWARDATION'
      : vixTermRatio < 0.95
      ? 'CONTANGO SANO'
      : 'PIATTA';
  const termColor =
    vixTermRatio == null
      ? 'var(--text-muted)'
      : vixTermRatio >= 1.0
      ? 'var(--red-loss)'
      : vixTermRatio < 0.95
      ? 'var(--green-profit)'
      : 'var(--amber-gold)';

  const updatedLabel = data?.updated_at
    ? new Date(data.updated_at).toLocaleTimeString('it-IT', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }) + ' IT'
    : null;

  // Checklist conditions for stationary RISK_ON
  const spyBull = spyPrice != null && spySma20 != null && spySma50 != null && spyPrice >= spySma20 && spyPrice >= spySma50;
  const qqqBull = qqqPrice != null && qqqSma20 != null && qqqSma50 != null && qqqPrice >= qqqSma20 && qqqPrice >= qqqSma50;
  const vixCalm = vixVal != null && vixEma20 != null && vixVal < 18.0 && vixVal <= vixEma20;
  const contangoOk = vixTermRatio != null && vixTermRatio < 0.95;
  const vvixOk = vvixVal != null && vvixVal < 105.0;
  const persistenceOk = calmStreak != null && breadth50 != null && calmStreak >= 3 && breadth50 >= 50.0;

  const checklist = [
    { label: 'SPY ≥ SMA20 & SMA50', ok: spyBull },
    { label: 'QQQ ≥ SMA20 & SMA50', ok: qqqBull },
    { label: 'VIX < 18.0 e ≤ EMA20', ok: vixCalm },
    { label: 'VIX / VIX3M < 0.95 (Contango)', ok: contangoOk },
    { label: 'VVIX < 105.0', ok: vvixOk },
    { label: 'Calm Streak ≥ 3gg & Breadth ≥ 50%', ok: persistenceOk },
  ];

  const megaRatioLabel = isRiskOff ? '50% Mega / 50% Mid-Large' : isRiskOn ? '30% Mega / 70% Mid-Large' : '35% Mega / 65% Mid-Large';
  const entryModeLabel = isRiskOff
    ? 'Difensivo Low-Vol (ATR ≤ 5.5%, focus Healthcare/Staples/Utilities/Financials)'
    : isRiskOn
    ? 'Alpha & Momentum su leader settoriali (Breakout + S1/EMA20)'
    : 'Qualità Bilanciata su settori guida e pullback controllati';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '1040px', maxHeight: '90vh', overflowY: 'auto' }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '18px',
            paddingBottom: '14px',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ background: accentBg, color: accentColor, padding: '10px', borderRadius: 'var(--radius-md)' }}>
              {isRiskOff ? <AlertTriangle size={24} /> : isRiskOn ? <TrendingUp size={24} /> : <Activity size={24} />}
            </div>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                QUADRO MACROECONOMICO & REGIME DI MERCATO (STEP 0)
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px', fontSize: '12px', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                <span>Superficie VIX istituzionale, benchmark SPY/QQQ, ampiezza S&P 500 e macro</span>
                {data && (
                  <span
                    style={{
                      fontFamily: 'JetBrains Mono',
                      fontSize: '10.5px',
                      fontWeight: 700,
                      padding: '2px 7px',
                      borderRadius: '4px',
                      background: isLiveIntraday ? 'rgba(16, 185, 129, 0.16)' : 'rgba(148, 163, 184, 0.16)',
                      color: isLiveIntraday ? 'var(--green-profit)' : 'var(--text-muted)',
                      border: `1px solid ${isLiveIntraday ? 'rgba(16, 185, 129, 0.4)' : 'rgba(148, 163, 184, 0.3)'}`,
                    }}
                  >
                    {isLiveIntraday ? 'LIVE INTRADAY' : 'EOD CLOSE'}
                  </span>
                )}
                {updatedLabel && (
                  <span style={{ fontFamily: 'JetBrains Mono', color: 'var(--cyan-primary)' }}>
                    • Agg. {updatedLabel} ({data?.cached ? 'CACHE 5m' : 'LIVE'})
                  </span>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={isLoading}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(56, 189, 248, 0.12)',
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                  color: 'var(--cyan-primary)',
                  padding: '7px 12px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: isLoading ? 'wait' : 'pointer',
                  opacity: isLoading ? 0.7 : 1,
                }}
                title="Ricalcola ora tutti gli indicatori live Step 0"
              >
                <RefreshCw size={14} className={isLoading ? 'spin-icon' : ''} />
                <span>{isLoading ? 'Elaborazione...' : 'Aggiorna ora'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: 'none',
                color: 'var(--text-muted)',
                padding: '8px',
                borderRadius: '50%',
                cursor: 'pointer',
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Fail-Closed Error Banner */}
        {error && (
          <div
            style={{
              background: 'rgba(220, 38, 38, 0.16)',
              border: '1px solid rgba(239, 68, 68, 0.55)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 16px',
              marginBottom: '18px',
              color: '#fecaca',
              fontSize: '13.5px',
              lineHeight: 1.5,
            }}
          >
            <strong>🛑 Guasto o timeout di un feed di mercato:</strong> {error}
            <div style={{ fontSize: '12px', color: '#fca5a5', marginTop: '4px' }}>
              Politica Zero Dati Sintetici attiva: nessun valore simulato viene mostrato o utilizzato.
            </div>
          </div>
        )}

        {/* Cold Loading Spinner State */}
        {isLoading && !data && (
          <div
            className="glass-panel"
            style={{
              padding: '42px 24px',
              textAlign: 'center',
              marginBottom: '18px',
            }}
          >
            <RefreshCw size={32} className="spin-icon" style={{ color: 'var(--cyan-primary)', marginBottom: '12px' }} />
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#ffffff' }}>
              Calcolo Step 0 Live in corso...
            </div>
            <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '6px' }}>
              Elaborazione superficie VIX (^VIX, ^VIX3M, ^VVIX), trend SPY/QQQ e Market Breadth S&P 500 (cache 5m).
            </div>
          </div>
        )}

        {/* Main Content when real data is available */}
        {data && (
          <>
            {/* Banner Stato Regime & Profilo Strategico */}
            <div
              className="glass-panel"
              style={{
                padding: '16px 20px',
                marginBottom: '18px',
                borderLeft: `4px solid ${accentColor}`,
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '14px',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '10.5px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>
                  Regime Rilevato
                </div>
                <div style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'JetBrains Mono', color: accentColor, marginTop: '2px' }}>
                  {regime}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '10.5px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>
                  Profilo Strategico Step 1
                </div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, fontFamily: 'JetBrains Mono', color: '#ffffff', marginTop: '4px' }}>
                  {strategyProfile}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '10.5px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>
                  Moltiplicatore Rischio
                </div>
                <div style={{ fontSize: '18px', fontWeight: 800, fontFamily: 'JetBrains Mono', color: accentColor, marginTop: '2px' }}>
                  {fmtNum(riskMult, 2, 'x')}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '10.5px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>
                  Stazionarietà VIX
                </div>
                <div
                  style={{
                    fontSize: '13.5px',
                    fontWeight: 700,
                    fontFamily: 'JetBrains Mono',
                    color: isStationary ? 'var(--green-profit)' : 'var(--amber-gold)',
                    marginTop: '4px',
                  }}
                >
                  {isStationary ? 'Stazionario ✓' : 'Non Stazionario'}
                </div>
              </div>
            </div>

            {/* Section 1: Volatility Surface */}
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--cyan-primary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Compass size={15} /> 1. Superficie di Volatilità Istituzionale
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
              <div className="glass-panel" style={{ padding: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>^VIX Spot (5d)</div>
                  <span
                    style={{
                      fontFamily: 'JetBrains Mono',
                      fontSize: '10px',
                      fontWeight: 700,
                      padding: '1px 6px',
                      borderRadius: '4px',
                      background: isLiveIntraday ? 'rgba(16, 185, 129, 0.16)' : 'rgba(148, 163, 184, 0.14)',
                      color: isLiveIntraday ? 'var(--green-profit)' : 'var(--text-muted)',
                    }}
                  >
                    {isLiveIntraday ? 'LIVE' : 'EOD'}
                  </span>
                </div>
                <div style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'JetBrains Mono', color: accentColor, marginTop: '4px' }}>
                  {fmtNum(vixVal, 2)}{' '}
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    ({fmtSigned(data?.vix_5d_change, 2)} 5gg)
                  </span>
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Volatilità implicita S&P 500 a 30gg (&lt; 18 calma, ≥ 22 RISK_OFF).
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '14px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>VIX EMA10 / EMA20</div>
                <div style={{ fontSize: '18px', fontWeight: 800, fontFamily: 'JetBrains Mono', color: '#ffffff', marginTop: '4px' }}>
                  {fmtNum(vixEma10, 2)} <span style={{ color: 'var(--text-dim)' }}>/</span> {fmtNum(vixEma20, 2)}
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Trend della paura: per RISK_ON il VIX deve restare ≤ EMA20.
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '14px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>VIX Z-Score (60d)</div>
                <div style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'JetBrains Mono', color: vixZ60 != null && vixZ60 > 1.5 ? 'var(--red-loss)' : '#ffffff', marginTop: '4px' }}>
                  {fmtSigned(vixZ60, 2, 'σ')}
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Scostamento dalla media a 60gg (&gt; +1.5σ indica stress anomalo).
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '14px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>Curva ^VIX / ^VIX3M</div>
                <div style={{ fontSize: '18px', fontWeight: 800, fontFamily: 'JetBrains Mono', color: termColor, marginTop: '4px' }}>
                  {fmtNum(vixTermRatio, 3)}{' '}
                  <span style={{ fontSize: '11px', fontWeight: 700 }}>{termLabel}</span>
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  &lt; 0.95 Contango sano; ≥ 1.00 Backwardation (panico immediato → RISK_OFF).
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '14px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>^VVIX (Vol della Vol)</div>
                <div style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'JetBrains Mono', color: vvixVal != null && vvixVal >= 105 ? 'var(--red-loss)' : 'var(--green-profit)', marginTop: '4px' }}>
                  {fmtNum(vvixVal, 2)}
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Instabilità delle opzioni sul VIX (&lt; 105 stabile, ≥ 105 blocca RISK_ON).
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '14px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>Calm Streak (Isteresi)</div>
                <div style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'JetBrains Mono', color: calmStreak != null && calmStreak >= 3 ? 'var(--green-profit)' : 'var(--amber-gold)', marginTop: '4px' }}>
                  {calmStreak != null ? `${calmStreak} gg` : 'N/D'}
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Chiusure consecutive con VIX &lt; 18.5 e ≤ EMA20 (servono ≥ 3gg per RISK_ON).
                </div>
              </div>
            </div>

            {/* Section 2: Benchmarks, Breadth & Macro */}
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--cyan-primary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Layers size={15} /> 2. Benchmark, Ampiezza & Contesto Macro
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
              <div className="glass-panel" style={{ padding: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>S&P 500 (SPY)</span>
                  <span style={{ fontSize: '11px', fontWeight: 700, fontFamily: 'JetBrains Mono', color: data?.spy_trend === 'BULLISH' ? 'var(--green-profit)' : data?.spy_trend === 'BEARISH' ? 'var(--red-loss)' : 'var(--amber-gold)' }}>
                    {data?.spy_trend || 'N/D'}
                  </span>
                </div>
                <div style={{ fontSize: '19px', fontWeight: 800, fontFamily: 'JetBrains Mono', color: '#ffffff', marginTop: '4px' }}>
                  {fmtPrice(spyPrice)}
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px', fontFamily: 'JetBrains Mono' }}>
                  SMA20: {fmtPrice(spySma20)} | SMA50: {fmtPrice(spySma50)}
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>Nasdaq 100 (QQQ)</span>
                  <span style={{ fontSize: '11px', fontWeight: 700, fontFamily: 'JetBrains Mono', color: data?.qqq_trend === 'BULLISH' ? 'var(--green-profit)' : data?.qqq_trend === 'BEARISH' ? 'var(--red-loss)' : 'var(--amber-gold)' }}>
                    {data?.qqq_trend || 'N/D'}
                  </span>
                </div>
                <div style={{ fontSize: '19px', fontWeight: 800, fontFamily: 'JetBrains Mono', color: '#ffffff', marginTop: '4px' }}>
                  {fmtPrice(qqqPrice)}
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px', fontFamily: 'JetBrains Mono' }}>
                  SMA20: {fmtPrice(qqqSma20)} | SMA50: {fmtPrice(qqqSma50)}
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '14px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>Market Breadth S&P 500</div>
                <div style={{ fontSize: '18px', fontWeight: 800, fontFamily: 'JetBrains Mono', color: breadth50 != null && breadth50 < 40 ? 'var(--red-loss)' : breadth50 != null && breadth50 >= 50 ? 'var(--green-profit)' : '#ffffff', marginTop: '4px' }}>
                  {fmtNum(breadth50, 1, '%')} <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>(&gt;50d)</span> | {fmtNum(breadth200, 1, '%')} <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>(&gt;200d)</span>
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Partecipazione titoli al trend (&lt; 40% RISK_OFF, ≥ 50% per RISK_ON).
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '14px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>US 10Y Treasury Yield (^TNX)</div>
                <div style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'JetBrains Mono', color: 'var(--cyan-primary)', marginTop: '4px' }}>
                  {yield10y != null ? `${yield10y.toFixed(2)}%` : 'N/D'}
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Tasso decennale USA: rendimenti in rialzo comprimono i multipli Tech.
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '14px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>Materie Prime (USO / GLD)</div>
                <div style={{ fontSize: '15px', fontWeight: 800, fontFamily: 'JetBrains Mono', color: '#ffffff', marginTop: '4px' }}>
                  WTI {fmtPrice(wtiOil)} | Oro {fmtPrice(goldPrice)}
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Segnale: <strong style={{ color: '#e2e8f0' }}>{data?.commodity_risk_signal || 'N/D'}</strong>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '14px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>Rotazione Settoriale Reale (5gg)</div>
                <div style={{ fontSize: '11.5px', color: 'var(--green-profit)', marginTop: '5px', lineHeight: 1.4 }}>
                  <TrendingUp size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  <strong>Guida:</strong> {leadingSectors.length ? leadingSectors.join(', ') : 'N/D'}
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--red-loss)', marginTop: '3px', lineHeight: 1.4 }}>
                  <TrendingDown size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  <strong>Ritardo:</strong> {laggingSectors.length ? laggingSectors.join(', ') : 'N/D'}
                </div>
              </div>
            </div>

            {/* Section 3: Checklist for Stationary RISK_ON */}
            <div className="glass-panel" style={{ padding: '16px', marginBottom: '18px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#ffffff', textTransform: 'uppercase', marginBottom: '10px' }}>
                Checklist Semafori per Uscita Sicura verso <span style={{ color: 'var(--green-profit)' }}>RISK_ON Stazionario (1.00x)</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                {checklist.map((item) => (
                  <div
                    key={item.label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-md)',
                      background: item.ok ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      border: `1px solid ${item.ok ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.3)'}`,
                      fontSize: '12px',
                      fontWeight: 600,
                      color: item.ok ? 'var(--green-profit)' : '#fca5a5',
                    }}
                  >
                    {item.ok ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 4: Dynamic Operational Rules */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
              <div className="glass-panel" style={{ padding: '14px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase' }}>
                  🎯 Selezione Titoli Step 1
                </div>
                <div style={{ fontSize: '13px', color: '#ffffff', fontWeight: 700, marginTop: '4px' }}>
                  {megaRatioLabel}
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '3px' }}>
                  {entryModeLabel}
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '14px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase' }}>
                  🛡️ Gestione del Rischio Step 5
                </div>
                <div style={{ fontSize: '13px', color: '#ffffff', fontWeight: 700, marginTop: '4px' }}>
                  Stop Dinamico ATR (Hard Cap -8.0%)
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '3px' }}>
                  Equal-Dollar Risk Parity: max 1.0% × {fmtNum(riskMult, 2, 'x')} per posizione (Regola Minervini).
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '14px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase' }}>
                  ⚖️ Diversificazione & Regime
                </div>
                <div style={{ fontSize: '13px', color: '#ffffff', fontWeight: 700, marginTop: '4px' }}>
                  Tetto Settoriale Max 30%
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '3px' }}>
                  Max 25% su singolo titolo e nessun acquisto sui rimbalzi in caduta in RISK_OFF.
                </div>
              </div>
            </div>
          </>
        )}

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <button type="button" className="btn-primary" onClick={onClose}>
            Chiudi Quadro Macro
          </button>
        </div>
      </div>
    </div>
  );
}
