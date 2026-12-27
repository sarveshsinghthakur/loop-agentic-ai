import React, { useEffect, useMemo, useRef, useState } from 'react';

const PIP_CMD = 'pip install loop-sarvesh';
const CURL_CMD = 'curl -fsSL https://raw.githubusercontent.com/sarveshsinghthakur/loop-sarvesh/main/install.sh | bash';
const IEX_CMD = 'irm https://raw.githubusercontent.com/sarveshsinghthakur/loop-sarvesh/main/install.ps1 | iex';
const DOWNLOAD_URL = 'https://github.com/sarveshsinghthakur/loop-sarvesh';
const DRUK = { fontFamily: "'Arial Black', 'Segoe UI', system-ui, sans-serif", fontWeight: 900 };
const ICONS = { brain: '🧠', robot: '🤖', eye: '👀', 'memory brain circuit': '🧠', 'infinity loop arrow': '♾️', 'infinity loop': '♾️', 'robot network nodes': '🤖', 'wrench tools': '🛠️', 'shield security': '🛡️', 'eye dashboard analytics': '📊' };
function Icon3d({ query, size = 26 }) {
  const glyph = ICONS[query] || '✨';
  return <span aria-hidden="true" style={{ fontSize: size, lineHeight: 1, display: 'inline-grid', placeItems: 'center', filter: 'drop-shadow(0 8px 14px rgba(0,0,0,.35))' }}>{glyph}</span>;
}
function Sym({ name, size = 16 }) {
  const g = name === 'check' ? '✓' : name === 'copy' ? '⧉' : name === 'play' ? '▶' : name === 'pause' ? '❚❚' : '•';
  return <span aria-hidden="true" style={{ fontSize: size, lineHeight: 1 }}>{g}</span>;
}

const LOOP_STEPS = [
  { id: 'reason', title: 'Reason', iconQuery: 'brain', short: 'Understands the goal', body: 'Loop reads your task, breaks it into a clear plan, and decides what information or action it needs next.', terminal: 'goal → plan → first action' },
  { id: 'act', title: 'Act', iconQuery: 'robot', short: 'Uses tools with purpose', body: 'The agent calls tools — search, files, code, browser or your own functions — instead of only replying with text.', terminal: 'tool_call → run → result' },
  { id: 'observe', title: 'Observe', iconQuery: 'eye', short: 'Checks what happened', body: 'Results come back into context. Loop looks at errors, output and evidence before deciding what to do next.', terminal: 'result received → verify' },
  { id: 'learn', title: 'Learn', iconQuery: 'memory brain circuit', short: 'Updates its memory', body: 'Useful facts, preferences and outcomes are kept as memory, so the next run starts smarter — not from zero.', terminal: 'memory updated → next loop' },
  { id: 'repeat', title: 'Repeat', iconQuery: 'infinity loop arrow', short: 'Loops until done', body: 'If the goal is not met, Loop plans again and continues. It stops when the task is complete or needs your input.', terminal: 'complete? no → loop again' },
];
const FEATURES = [
  { iconQuery: 'infinity loop', title: 'The Agent Loop', text: 'Reason, act, observe, learn — then loop. One continuous cycle turns a prompt into finished work.' },
  { iconQuery: 'robot network nodes', title: 'Multi-Agent Teams', text: 'Split a big goal across specialist agents that plan, build, check and report back to each other.' },
  { iconQuery: 'wrench tools', title: 'Tool Calling', text: 'Give agents real tools: files, code, search, APIs and apps — and let them use those tools safely.' },
  { iconQuery: 'brain', title: 'Memory That Sticks', text: 'Remember preferences, project context and past outcomes so every loop starts with what matters.' },
  { iconQuery: 'shield security', title: 'Guardrails', text: 'Boundaries for spending, sending and changing things. Consequential actions wait for your approval.' },
  { iconQuery: 'eye dashboard analytics', title: 'Full Observability', text: 'See every step, tool call and decision in the GUI or terminal — nothing happens behind a black box.' },
];
const PROVIDERS = {
  openai: { label: 'OpenAI', env: 'OPENAI_API_KEY', where: 'Get a key from your OpenAI dashboard, then set it on your own machine.' },
  groq: { label: 'Groq', env: 'GROQ_API_KEY', where: 'Get a key from the Groq console, then set it on your own machine.' },
  gemini: { label: 'Gemini', env: 'GEMINI_API_KEY', where: 'Get a key from Google AI Studio, then set it on your own machine.' },
  anthropic: { label: 'Anthropic', env: 'ANTHROPIC_API_KEY', where: 'Get a key from the Anthropic console, then set it on your own machine.' },
  openrouter: { label: 'OpenRouter', env: 'OPENROUTER_API_KEY', where: 'Get a key from OpenRouter, then set it on your own machine.' },
};
const FAQS = [
  { q: 'What is Loop?', a: 'Loop is an agentic AI assistant you run on your own machine. Instead of a single reply, it works in a loop — reason, act with tools, observe the result, learn, and repeat until the task is done.' },
  { q: 'CLI or GUI — which should I use?', a: 'Use the CLI (just type loop) for fast terminal work and scripting. Use loop --gui when you want the web interface: live steps, tool calls, history and controls in your browser.' },
  { q: 'Do I need my own provider key?', a: 'Yes. Loop runs with a model provider you choose — OpenAI, Groq, Gemini, Anthropic, OpenRouter and others. You add your own API key on your machine; this website never asks for or stores it.' },
  { q: 'Is it safe to paste my key into this page?', a: 'No — and that is why the key box on this page is only a masked demo. Never paste a real API key into a website. Set it in your terminal or a local .env file on your own computer instead.' },
];
function scrollToId(id) { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

export default function App() {
  const [tab, setTab] = useState('cli');
  const [provider, setProvider] = useState('groq');
  const [demoKey, setDemoKey] = useState('');
  const [copied, setCopied] = useState('');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const copyTimer = useRef(null);

  useEffect(() => { if (!playing) return; const t = window.setInterval(() => setStep((s) => (s + 1) % LOOP_STEPS.length), 1600); return () => window.clearInterval(t); }, [playing]);
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.loop-reveal'));
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('is-in'); }), { threshold: 0.12 });
    els.forEach((el) => io.observe(el)); return () => io.disconnect();
  }, []);
  useEffect(() => () => { if (copyTimer.current) window.clearTimeout(copyTimer.current); }, []);

  const copyText = async (id, text) => {
    try { await navigator.clipboard.writeText(text); } catch (e) { /* feedback below still shows the command */ }
    setCopied(id); if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(''), 2200);
  };
  const activeProvider = PROVIDERS[provider];
  const envSnippet = useMemo(() => `# .env — keep this file on your own machine\n${activeProvider.env}=your_key_here`, [activeProvider]);
  const masked = demoKey.length ? '•'.repeat(Math.min(demoKey.length, 24)) : 'your_key_here';
  const onTilt = (e) => { const r = e.currentTarget.getBoundingClientRect(); if (!r.width || !r.height) return; setTilt({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 }); };
  const terminalLines = {
    cli: ['$ pip install loop-sarvesh', '$ loop', 'loop> What should Loop do?', 'loop>  plan → act → observe → learn  ↻'],
    gui: ['$ pip install loop-sarvesh', '$ loop --gui', 'Loop web interface is starting…', 'Open the local address printed above in your browser ↗'],
    key: [`$ export ${activeProvider.env}="your_key_here"`, '$ loop', 'provider connected ✓  (demo — set the real key only on your machine)'],
  };
  const CopyBtn = ({ id, text, label }) => (
    <button type="button" className="loop-copy" onClick={() => void copyText(id, text)}><Sym name={copied === id ? 'check' : 'copy'} size={16} /><span>{copied === id ? 'Copied' : label}</span></button>
  );

  return (
    <main className="loop-root">
      <div className="loop-expanded">
        <header className="loop-nav">
          <button type="button" className="loop-logo" onClick={() => scrollToId('top')} aria-label="Loop home"><span className="loop-logo-mark" aria-hidden="true">∞</span><span style={DRUK}>LOOP</span></button>
          <nav className="loop-nav-links" aria-label="Sections">
            <button type="button" onClick={() => scrollToId('features')}>Features</button>
            <button type="button" onClick={() => scrollToId('how')}>How it works</button>
            <button type="button" onClick={() => scrollToId('install')}>Install</button>
            <button type="button" onClick={() => scrollToId('download')}>Download</button>
            <button type="button" onClick={() => scrollToId('faq')}>FAQ</button>
          </nav>
          <button type="button" className="loop-nav-cta" onClick={() => scrollToId('install')}>Get started</button>
        </header>

        <section className="loop-hero" id="top" onPointerMove={onTilt} onPointerLeave={() => setTilt({ x: 0, y: 0 })}>
          <div className="loop-hero-glow" aria-hidden="true" />
          <div className="loop-hero-copy">
            <div className="loop-eyebrow"><span className="loop-dot" /> Agentic AI · runs on your machine</div>
            <h1 style={DRUK}>Don’t just chat.<br /><span className="loop-grad-text">Loop until it’s done.</span></h1>
            <p className="loop-lead">Loop is an autonomous AI agent that reasons, acts with real tools, checks the result, learns — and loops again until your task is finished.</p>
            <div className="loop-hero-actions">
              <button type="button" className="loop-primary" onClick={() => void copyText('hero', PIP_CMD)}><Sym name={copied === 'hero' ? 'check' : 'copy'} size={18} /><span>{copied === 'hero' ? 'Copied!' : PIP_CMD}</span></button>
              <button type="button" className="loop-ghost" onClick={() => scrollToId('how')}>See the loop in action</button>
            </div>
            <div className="loop-stats" aria-label="Loop at a glance">
              <div><strong>1</strong><span>pip command</span></div><div><strong>2</strong><span>CLI + Web GUI</span></div><div><strong>5</strong><span>loop steps</span></div><div><strong>∞</strong><span>iterations</span></div>
            </div>
          </div>
          <div className="loop-scene-wrap">
            <div className="loop-scene" style={{ transform: `rotateX(${(-tilt.y * 16).toFixed(2)}deg) rotateY(${(tilt.x * 18).toFixed(2)}deg)` }} aria-hidden="true">
              <div className="loop-ring loop-ring-a" /><div className="loop-ring loop-ring-b" /><div className="loop-ring loop-ring-c" />
              <div className="loop-core"><span>∞</span></div>
              <div className="loop-orbit"><i className="node n1" /><i className="node n2" /><i className="node n3" /><i className="node n4" /></div>
              <span className="loop-particle p1" /><span className="loop-particle p2" /><span className="loop-particle p3" /><span className="loop-particle p4" /><span className="loop-particle p5" /><span className="loop-particle p6" />
            </div>
            {LOOP_STEPS.slice(0, 4).map((s, i) => (
              <div key={s.id} className={`loop-chip loop-chip-${i + 1}`} style={{ transform: `translate3d(${(tilt.x * (i + 1) * 6).toFixed(1)}px, ${(tilt.y * (i + 1) * -6).toFixed(1)}px, 0)` }} aria-hidden="true"><Icon3d query={s.iconQuery} size={26} /><span>{s.title}</span></div>
            ))}
            <div className="loop-scene-caption">Move your pointer — the loop follows you in 3D</div>
          </div>
        </section>

        <section className="loop-section loop-reveal" id="how">
          <div className="loop-section-head"><h2>One loop. Five moves.<br />Repeated until done.</h2><p>Tap any step — or press play and watch an agent work through a task, one loop at a time.</p></div>
          <div className="loop-sim">
            <div className="loop-sim-stage" aria-label="Agent loop simulator">
              <svg viewBox="0 0 200 200" className="loop-sim-svg" aria-hidden="true"><circle cx="100" cy="100" r="78" className="loop-sim-track" /><circle cx="100" cy="100" r="78" className="loop-sim-progress" style={{ strokeDashoffset: `${490 - (490 * (step + 1)) / LOOP_STEPS.length}` }} /></svg>
              {LOOP_STEPS.map((s, i) => { const angle = (i / LOOP_STEPS.length) * Math.PI * 2 - Math.PI / 2; const x = 50 + 39 * Math.cos(angle); const y = 50 + 39 * Math.sin(angle); return (
                <button key={s.id} type="button" className={`loop-sim-node${i === step ? ' is-active' : ''}`} style={{ left: `${x}%`, top: `${y}%` }} aria-pressed={i === step} aria-label={`${s.title}: ${s.short}`} onClick={() => { setStep(i); setPlaying(false); }}><Icon3d query={s.iconQuery} size={30} /><span>{s.title}</span></button> ); })}
              <div className="loop-sim-center" aria-hidden="true"><span>∞</span><small>loop {step + 1}</small></div>
            </div>
            <div className="loop-sim-panel">
              <div className="loop-sim-panel-top"><h3>{LOOP_STEPS[step].title}</h3><button type="button" className="loop-play" aria-label={playing ? 'Pause loop simulator' : 'Play loop simulator'} onClick={() => setPlaying((p) => !p)}><Sym name={playing ? 'pause' : 'play'} size={18} /><span>{playing ? 'Pause' : 'Play'}</span></button></div>
              <p>{LOOP_STEPS[step].body}</p><div className="loop-sim-term" aria-hidden="true">{LOOP_STEPS[step].terminal}</div>
              <div className="loop-sim-dots" aria-hidden="true">{LOOP_STEPS.map((s, i) => <span key={s.id} className={i === step ? 'on' : ''} />)}</div>
            </div>
          </div>
        </section>

        <section className="loop-section loop-reveal" id="features">
          <div className="loop-section-head"><h2>Everything an agent needs<br />to actually finish.</h2><p>Real tools, real memory and real oversight — wrapped in one loop you control.</p></div>
          <div className="loop-features">{FEATURES.map((f) => (<article key={f.title} className="loop-feature"><div className="loop-feature-icon"><Icon3d query={f.iconQuery} size={52} /></div><h3>{f.title}</h3><p>{f.text}</p></article>))}</div>
        </section>

        <section className="loop-section loop-reveal" id="install">
          <div className="loop-section-head"><h2>Install in under a minute.<br />Then pick CLI or GUI.</h2><p>One pip command gets you both interfaces. Your provider key stays on your machine — never on this page.</p></div>
          <div className="loop-tabs" role="tablist" aria-label="Setup guides">
            {[['cli', 'Terminal · CLI'], ['gui', 'Web interface · GUI'], ['key', 'Add provider key']].map(([id, label]) => (<button key={id} type="button" role="tab" aria-selected={tab === id} className={`loop-tab${tab === id ? ' is-on' : ''}`} onClick={() => setTab(id)}>{label}</button>))}
          </div>
          <div className="loop-install-grid">
            <div className="loop-steps-card">
              {tab === 'cli' && (<ol className="loop-steps">
                <li><b>Install Loop</b><div className="loop-code"><code>{PIP_CMD}</code><CopyBtn id="cli-pip" text={PIP_CMD} label="Copy" /></div></li>
                <li><b>Start the CLI</b><div className="loop-code"><code>loop</code><CopyBtn id="cli-run" text="loop" label="Copy" /></div><span>Type your task in plain words and watch the loop work step by step.</span></li>
                <li><b>Give it a real task</b><div className="loop-code"><code>loop "summarise this folder and write a report"</code><CopyBtn id="cli-task" text='loop "summarise this folder and write a report"' label="Copy" /></div></li>
              </ol>)}
              {tab === 'gui' && (<ol className="loop-steps">
                <li><b>Install Loop</b><div className="loop-code"><code>{PIP_CMD}</code><CopyBtn id="gui-pip" text={PIP_CMD} label="Copy" /></div></li>
                <li><b>Launch the web interface</b><div className="loop-code"><code>loop --gui</code><CopyBtn id="gui-run" text="loop --gui" label="Copy" /></div></li>
                <li><b>Open it in your browser</b><span>Loop prints a local address in the terminal (it starts with http://127.0.0.1). Open that address to see live agent steps, tool calls and history.</span></li>
              </ol>)}
              {tab === 'key' && (<div className="loop-key-box">
                <div className="loop-provider-chips" role="group" aria-label="Model provider">{Object.keys(PROVIDERS).map((id) => (<button key={id} type="button" aria-pressed={provider === id} className={`loop-provider-chip${provider === id ? ' is-on' : ''}`} onClick={() => setProvider(id)}>{PROVIDERS[id].label}</button>))}</div>
                <p className="loop-key-where">{activeProvider.where}</p>
                <label className="loop-key-label" htmlFor="loop-demo-key">Demo only — do not paste a real key here</label>
                <input id="loop-demo-key" className="loop-key-input" type="password" autoComplete="off" placeholder="Type anything to see the masked format" value={demoKey} onChange={(e) => setDemoKey(e.target.value)} />
                <p className="loop-key-note">Your real key belongs in your own terminal or .env file. This demo only shows the shape — it never sends or saves what you type.</p>
              </div>)}
            </div>
            <div className="loop-term-card">
              <div className="loop-term-head"><span /><span /><span /><b>{tab === 'gui' ? 'loop --gui' : tab === 'key' ? 'provider setup' : 'loop — cli'}</b></div>
              <pre className="loop-term-body" aria-label="Example terminal output">{tab === 'key' ? `${activeProvider.env}=${masked}\n\n# then, on your machine:\n$ loop` : terminalLines[tab].join('\n')}</pre>
              {tab === 'key' && (<div className="loop-term-foot"><code>{`.env → ${activeProvider.env}=your_key_here`}</code><CopyBtn id="env-copy" text={envSnippet} label="Copy .env snippet" /></div>)}
              {tab !== 'key' && <div className="loop-term-foot"><span className="loop-blink" /> ready — your first loop is one command away</div>}
            </div>
          </div>
        </section>

        <section className="loop-section loop-reveal" id="download">
          <div className="loop-section-head"><h2>Download LOOP in one line.<br />Linux, macOS or Windows.</h2><p>No pip needed — the installers set up Python dependencies for you. Or use pip if you prefer.</p></div>
          <div className="loop-install-grid">
            <div className="loop-steps-card">
              <ol className="loop-steps">
                <li><b>Linux / macOS</b><div className="loop-code"><code>{CURL_CMD}</code><CopyBtn id="curl" text={CURL_CMD} label="Copy" /></div></li>
                <li><b>Windows (PowerShell)</b><div className="loop-code"><code>{IEX_CMD}</code><CopyBtn id="iex" text={IEX_CMD} label="Copy" /></div></li>
                <li><b>Windows (Command Prompt)</b><div className="loop-code"><code>powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/sarveshsinghthakur/loop-sarvesh/main/install.ps1 | iex"</code><CopyBtn id="cmd" text='powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/sarveshsinghthakur/loop-sarvesh/main/install.ps1 | iex"' label="Copy" /></div></li>
                <li><b>Or via pip</b><div className="loop-code"><code>{PIP_CMD}</code><CopyBtn id="dl-pip" text={PIP_CMD} label="Copy" /></div></li>
              </ol>
              <p className="loop-key-note">Website: <a href="https://loop-agentic-ai.vercel.app/" target="_blank" rel="noreferrer">https://loop-agentic-ai.vercel.app/</a> · GitHub: <a href={DOWNLOAD_URL} target="_blank" rel="noreferrer">{DOWNLOAD_URL}</a></p>
            </div>
            <div className="loop-term-card">
              <div className="loop-term-head"><span /><span /><span /><b>install — loop</b></div>
              <pre className="loop-term-body" aria-label="Install terminal output">{`$ ${CURL_CMD}\n... installing loop-sarvesh ...\n$ loop --gui\nLoop web interface is starting…\nOpen the local address printed above in your browser ↗`}</pre>
              <div className="loop-term-foot"><span className="loop-blink" /> ready — your first loop is one command away</div>
            </div>
          </div>
        </section>

        <section className="loop-section loop-reveal" id="faq">
          <div className="loop-section-head"><h2>Questions, answered.</h2></div>
          <div className="loop-faqs">{FAQS.map((f, i) => (
            <div key={f.q} className={`loop-faq${openFaq === i ? ' is-open' : ''}`}>
              <button type="button" className="loop-faq-q" aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? -1 : i)}><span>{f.q}</span><span className="loop-faq-plus" aria-hidden="true">{openFaq === i ? '−' : '+'}</span></button>
              {openFaq === i && <p className="loop-faq-a">{f.a}</p>}
            </div>))}
          </div>
        </section>

        <section className="loop-cta loop-reveal">
          <div className="loop-cta-rings" aria-hidden="true"><span /><span /></div>
          <h2>Start your first loop today.</h2><p>Install once. Choose CLI or GUI. Add your own provider key. Let the agent work.</p>
          <div className="loop-cta-cmd"><code>{PIP_CMD}</code><CopyBtn id="cta-pip" text={PIP_CMD} label="Copy install command" /></div>
          <div className="loop-cta-sub"><code>loop --gui</code><span>for the web interface</span><code>loop</code><span>for the CLI</span></div>
        </section>
        <footer className="loop-footer"><span className="loop-logo-mark" aria-hidden="true">∞</span><span>Loop Agentic AI — reason · act · observe · learn · repeat</span></footer>
      </div>
    </main>
  );
}
