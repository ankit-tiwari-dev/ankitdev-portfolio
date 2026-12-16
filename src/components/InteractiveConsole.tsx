import { useEffect, useState } from 'react';
import { terminal } from '../content';

type Mode = 'testdino' | 'proctord' | 'medicine';

const TESTDINO_NODES = [
  { step: '01', title: 'Cron Schedule' },
  { step: '02', title: 'Kafka Once' },
  { step: '03', title: 'Worker PDF' },
  { step: '04', title: 'Email + Slack' },
];

const MEDICINE_NODES = [
  { step: '01', title: 'OCR + Vision' },
  { step: '02', title: 'Admin Gate' },
  { step: '03', title: 'Razorpay HMAC' },
  { step: '04', title: 'Wallet Ledger' },
];

function evaluateCommand(cmd: string): { verdict: 'ok' | 'no'; text: string; why?: string } {
  const known = terminal.find((t) => t.cmd === cmd);
  if (known) return known;
  const lower = cmd.toLowerCase();
  if (lower.includes('rm -rf') || lower.includes('--force') || lower.includes('.env') || lower.includes('reset --hard')) {
    return { verdict: 'no', text: '✕ blocked (exit 2)', why: 'policy violation' };
  }
  return { verdict: 'ok', text: '✓ allowed (exit 0)' };
}

export function InteractiveConsole() {
  const [mode, setMode] = useState<Mode>('testdino');
  const [activeStep, setActiveStep] = useState<number>(3);
  const [isRunning, setIsRunning] = useState(false);
  const [retryMode, setRetryMode] = useState(false);
  const [selectedCmd, setSelectedCmd] = useState(terminal[1].cmd);
  const [customCmd, setCustomCmd] = useState('');

  useEffect(() => {
    if (!isRunning) return;
    setActiveStep(0);
    const timers = [1, 2, 3].map((step, idx) =>
      window.setTimeout(() => {
        setActiveStep(step);
        if (idx === 2) setIsRunning(false);
      }, (idx + 1) * 420),
    );
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [isRunning, mode]);

  const activeResult = evaluateCommand(customCmd.trim() || selectedCmd);

  return (
    <div className="console-card" data-hero-console>
      <div className="console-card__bar">
        <div className="console-card__lights" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="console-card__tabs" role="tablist" aria-label="Interactive system demos">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'testdino'}
            className={`console-tab ${mode === 'testdino' ? 'is-active' : ''}`}
            onClick={() => {
              setMode('testdino');
              setRetryMode(false);
              setIsRunning(true);
            }}
          >
            TestDino
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'proctord'}
            className={`console-tab ${mode === 'proctord' ? 'is-active' : ''}`}
            onClick={() => setMode('proctord')}
          >
            Proctord
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'medicine'}
            className={`console-tab ${mode === 'medicine' ? 'is-active' : ''}`}
            onClick={() => {
              setMode('medicine');
              setIsRunning(true);
            }}
          >
            Medicine
          </button>
        </div>
      </div>

      {mode === 'testdino' && (
        <div className="console-card__body">
          <div className="console-header">
            <div>
              <h3>Custom Reports v2 — Idempotent Pipeline</h3>
              <p>7 microservices · Node.js worker threads · Kafka exactly-once</p>
            </div>
            <span className="console-pill">80+ merged PRs</span>
          </div>

          <div className="pipeline-nodes">
            {TESTDINO_NODES.map((n, i) => (
              <div
                key={n.step}
                className={`pipeline-node ${i === activeStep ? 'is-active' : i < activeStep ? 'is-done' : ''}`}
              >
                <span className="pipeline-node__step">{n.step}</span>
                <div className="pipeline-node__title">{n.title}</div>
              </div>
            ))}
          </div>

          <div className="console-log" aria-live="polite">
            <div className="console-log__line">
              <span>[kafka] offset=48291 key=team_reports_weekly</span>
              <span className="console-log__ok">committed</span>
            </div>
            <div className="console-log__line">
              <span>[worker-3] render_pdf(14_pages) backpressure=ok</span>
              <span className="console-log__accent">184ms</span>
            </div>
            <div className="console-log__line">
              <span>
                {retryMode
                  ? '[delivery] retry key=rpt_92a1 detected in ledger'
                  : '[delivery] email + slack dispatched (key=rpt_92a1)'}
              </span>
              <span className="console-log__ok">{retryMode ? 'deduped (0 sent)' : 'delivered once'}</span>
            </div>
          </div>

          <div className="console-actions">
            <button
              type="button"
              className={`console-chip ${!retryMode ? 'is-selected' : ''}`}
              onClick={() => {
                setRetryMode(false);
                setIsRunning(true);
              }}
            >
              Fresh Run
            </button>
            <button
              type="button"
              className={`console-chip ${retryMode ? 'is-selected' : ''}`}
              onClick={() => {
                setRetryMode(true);
                setIsRunning(true);
              }}
            >
              Simulate Retry
            </button>
            <button type="button" className="console-run-btn" onClick={() => setIsRunning(true)}>
              Replay ↻
            </button>
          </div>
        </div>
      )}

      {mode === 'proctord' && (
        <div className="console-card__body">
          <div className="console-header">
            <div>
              <h3>Proctord — Pre-Execution Agent Guardrails</h3>
              <p>Click any command or type one below to test the policy hook</p>
            </div>
            <span className="console-pill">90%+ CI coverage</span>
          </div>

          <div className="console-log" aria-live="polite">
            <div className="console-log__line">
              <span>$ {customCmd.trim() || selectedCmd}</span>
              <span className={activeResult.verdict === 'ok' ? 'console-log__ok' : 'console-log__no'}>
                {activeResult.text}
              </span>
            </div>
            <div className="console-log__line">
              <span>
                {activeResult.why
                  ? `[policy] rule="${activeResult.why}" → agent receives actionable reason`
                  : '[policy] command cleared → logged to SQLite audit stream'}
              </span>
              <span className="console-log__accent">0.8ms</span>
            </div>
            <div className="console-log__line">
              <span>[fail-safe] daemon=online · secrets_redacted=true</span>
              <span className="console-log__ok">protected</span>
            </div>
          </div>

          <div className="console-actions">
            {terminal.map((item) => (
              <button
                key={item.cmd}
                type="button"
                className={`console-chip ${!customCmd && selectedCmd === item.cmd ? 'is-selected' : ''}`}
                onClick={() => {
                  setCustomCmd('');
                  setSelectedCmd(item.cmd);
                }}
              >
                {item.cmd}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={customCmd}
            onChange={(e) => setCustomCmd(e.target.value)}
            placeholder="Try typing a command (e.g. rm -rf / or npm test)..."
            aria-label="Test custom command in Proctord simulator"
            style={{
              width: '100%',
              padding: '0.6rem 0.85rem',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              background: '#07080b',
              color: 'var(--text)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.76rem',
            }}
          />
        </div>
      )}

      {mode === 'medicine' && (
        <div className="console-card__body">
          <div className="console-header">
            <div>
              <h3>Medicine Resale — Escrow &amp; Ledger</h3>
              <p>Razorpay HMAC verification · MongoDB ACID transactions</p>
            </div>
            <span className="console-pill">4 user roles</span>
          </div>

          <div className="pipeline-nodes">
            {MEDICINE_NODES.map((n, i) => (
              <div
                key={n.step}
                className={`pipeline-node ${i === activeStep ? 'is-active' : i < activeStep ? 'is-done' : ''}`}
              >
                <span className="pipeline-node__step">{n.step}</span>
                <div className="pipeline-node__title">{n.title}</div>
              </div>
            ))}
          </div>

          <div className="console-log" aria-live="polite">
            <div className="console-log__line">
              <span>[ocr+vision] expiry=2027-08 · seal=intact</span>
              <span className="console-log__ok">approved</span>
            </div>
            <div className="console-log__line">
              <span>[razorpay] x-razorpay-signature HMAC-SHA256</span>
              <span className="console-log__ok">verified</span>
            </div>
            <div className="console-log__line">
              <span>[mongo-tx] order_paid + seller_wallet_credit</span>
              <span className="console-log__accent">committed</span>
            </div>
          </div>

          <div className="console-actions">
            <button type="button" className="console-run-btn" onClick={() => setIsRunning(true)}>
              Run Transaction Trace ↻
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
