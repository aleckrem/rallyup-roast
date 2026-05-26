'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

type Screen = 'landing' | 'loading' | 'result';

// ─── Constants ───────────────────────────────────────────────────────────────
const LOADING_MESSAGES = [
  'Pulling up your profile...',
  'Oh. Oh no.',
  'This is... a lot.',
  'Okay we can work with this.',
  'Preparing the damage report...',
];

const MOCK_ROAST = {
  verdict: "Your LinkedIn is what happens when someone reads one Seth Godin book and never recovers.",
  categories: [
    {
      label: 'YOUR HEADLINE',
      subject: 'Headline',
      text: "'Passionate about driving synergistic growth' — mate, you work at a SaaS company, not the UN.",
      grade: 'F+',
      color: '#FF2D6B',
    },
    {
      label: 'YOUR ABOUT SECTION',
      subject: 'About Section',
      text: "Starts with 'I've always believed...' You've always believed what? That paragraphs are optional?",
      grade: 'D−',
      color: '#FF6B35',
    },
    {
      label: 'YOUR ACTIVITY',
      subject: 'Activity',
      text: "Last post: 8 months ago. The engagement graveyard called, it wants its content back.",
      grade: 'F',
      color: '#FF2D6B',
    },
    {
      label: 'YOUR ENGAGEMENT',
      subject: 'Engagement',
      text: "3 likes on your last post. Two were from yourself testing incognito. The third was your mum.",
      grade: 'F',
      color: '#FF2D6B',
    },
    {
      label: 'YOUR PROFILE PHOTO',
      subject: 'Profile Photo',
      text: "Conference selfie from 2019. You've aged. The photo hasn't.",
      grade: 'C−',
      color: '#FFE600',
    },
  ],
  overallGrade: 'F',
  teacherNote: "Shows up. Occasionally. That's about the most I can say.",
};

const SHARE_CAPTION = `Just got my official LinkedIn Report Card back 😭\n\n${MOCK_ROAST.categories.map(c => `${c.subject}: ${c.grade}`).join('\n')}\n\nOverall Grade: ${MOCK_ROAST.overallGrade}\n\nTeacher's note: "${MOCK_ROAST.teacherNote}"\n\nGet yours roasted 👇\nhttps://rallyup.co/roast`;

const WHATSAPP_TEXT = `I just got my LinkedIn Report Card and it's not great 💀\n\nOverall Grade: ${MOCK_ROAST.overallGrade}\nTeacher's note: "${MOCK_ROAST.teacherNote}"\n\nFind out yours: https://rallyup.co/roast 😂`;

const MOCK_DM = `Hey — I just got my LinkedIn Report Card back and got an F 💀 Teacher said: "${MOCK_ROAST.teacherNote}" I have a feeling yours might be worse. Find out: https://rallyup.co/roast`;

// ─── Icons ───────────────────────────────────────────────────────────────────
function LinkedInIcon({ fill = '#555', size = 20 }: { fill?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }} aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function WhatsAppIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }} aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function LinkedInWordmark({ height = 38 }: { height?: number }) {
  const fontSize = height * 0.82;
  const boxR = height * 0.14;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0, gap: 0 }}>
      <span style={{ color: '#0A66C2', fontSize, fontWeight: 400, fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif", letterSpacing: '-0.5px', lineHeight: 1 }}>Linked</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: height, height, background: '#0A66C2', borderRadius: boxR, marginLeft: 2, flexShrink: 0 }}>
        <span style={{ color: 'white', fontSize: fontSize * 0.84, fontWeight: 700, lineHeight: 1, fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif" }}>in</span>
      </span>
    </span>
  );
}

function RallyUpIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' }} aria-hidden>
      <rect x="5" y="27" width="19" height="26" rx="7" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M24 35 L75 14 Q80 12 80 18 L80 62 Q80 68 75 66 L24 45 Z" stroke="currentColor" strokeWidth="7" strokeLinejoin="round"/>
    </svg>
  );
}

function UrlInput({ value, onChange, onSubmit, placeholder }: { value: string; onChange: (v: string) => void; onSubmit: () => void; placeholder: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderRadius: '16px', padding: '0 16px', background: '#1a1a1a', border: `2px solid ${focused ? '#FF2D6B' : '#2a2a2a'}`, height: '60px', transition: 'border-color 0.2s ease' }}>
      <LinkedInIcon />
      <input
        type="url" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false}
        value={value} onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        onKeyDown={e => e.key === 'Enter' && value.trim() && onSubmit()}
        placeholder={placeholder}
        style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: '18px', color: '#fff', fontFamily: 'inherit', fontWeight: 500, caretColor: '#FF2D6B', minWidth: 0 }}
      />
    </div>
  );
}

function PressButton({ onClick, style, children }: { onClick?: () => void; style?: React.CSSProperties; children: React.ReactNode }) {
  const [pressing, setPressing] = useState(false);
  return (
    <button
      onPointerDown={() => setPressing(true)}
      onPointerUp={() => { setPressing(false); onClick?.(); }}
      onPointerLeave={() => setPressing(false)}
      onPointerCancel={() => setPressing(false)}
      style={{ width: '100%', border: 'none', cursor: 'pointer', fontFamily: 'inherit', transform: pressing ? 'scale(0.97)' : 'scale(1)', transition: 'transform 0.12s ease', WebkitTapHighlightColor: 'transparent', ...style }}
    >
      {children}
    </button>
  );
}

// ── Shared slide chrome ───────────────────────────────────────────────────────
function RoastBadge() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <span style={{ color: '#fff', fontWeight: 900, fontSize: '13px' }}>RallyUp</span>
      <span style={{ color: '#FF2D6B', fontWeight: 900, fontSize: '10px', letterSpacing: '0.15em', textTransform: 'uppercase', background: 'rgba(255,45,107,0.12)', padding: '2px 6px', borderRadius: '4px' }}>ROAST</span>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SCREEN 1 — LANDING
// ══════════════════════════════════════════════════════════════════════════════
function LandingScreen({ onSubmit }: { onSubmit: (url: string) => void }) {
  const [url, setUrl] = useState('');
  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: '100%', background: '#0a0a0a', overflow: 'hidden' }}>
      <div aria-hidden style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, #2a2a2a 1px, transparent 1px)', backgroundSize: '28px 28px', opacity: 0.55, pointerEvents: 'none' }} />
      <div aria-hidden style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', userSelect: 'none', overflow: 'hidden' }}>
        <span style={{ fontSize: '400px', lineHeight: 1, opacity: 0.022, transform: 'translateY(80px)' }}>🔥</span>
      </div>
      <header style={{ position: 'relative', zIndex: 10, display: 'flex', alignItems: 'center', gap: '8px', padding: '48px 24px 0' }}>
        <RoastBadge />
      </header>
      <main style={{ position: 'relative', zIndex: 10, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 24px 40px' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ margin: 0, padding: 0, fontWeight: 900, lineHeight: 0.92, letterSpacing: '-0.03em' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ color: '#fff', fontSize: '50px', fontWeight: 900, letterSpacing: '-0.03em' }}>Your</span>
              <span style={{ background: '#fff', borderRadius: '8px', padding: '3px 8px 3px 6px', display: 'inline-flex', alignItems: 'center' }}>
                <LinkedInWordmark height={36} />
              </span>
            </span>
            <span style={{ display: 'block', color: '#fff', fontSize: '50px' }}>probably</span>
            <span style={{ display: 'block', color: '#FF2D6B', fontSize: '50px' }}>sucks.</span>
          </h1>
          <p style={{ color: '#888', fontSize: '16px', lineHeight: 1.5, marginTop: '16px' }}>Drop your URL. Find out exactly how bad.</p>
        </div>
        <div style={{ marginBottom: '12px' }}>
          <UrlInput value={url} onChange={setUrl} onSubmit={() => url.trim() && onSubmit(url.trim())} placeholder="linkedin.com/in/yourname" />
        </div>
        <PressButton onClick={() => url.trim() && onSubmit(url.trim())} style={{ background: '#FF2D6B', color: '#fff', fontWeight: 900, fontSize: '18px', height: '60px', borderRadius: '16px', marginBottom: '16px' }}>
          Roast me →
        </PressButton>
        <p style={{ textAlign: 'center', color: '#444', fontSize: '13px', margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
          <RallyUpIcon size={13} />
          Built by RallyUp · We fix LinkedIn for founders & execs
        </p>
      </main>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SCREEN 2 — LOADING
// ══════════════════════════════════════════════════════════════════════════════
function LoadingScreen({ onComplete, active }: { onComplete: () => void; active: boolean }) {
  const [msgIdx, setMsgIdx] = useState(0);
  const [msgFading, setMsgFading] = useState(false);
  const [progress, setProgress] = useState(0);
  const doneRef = useRef(false);

  useEffect(() => {
    if (!active) return;
    setMsgIdx(0); setMsgFading(false);
    const iv = setInterval(() => {
      setMsgFading(true);
      setTimeout(() => { setMsgIdx(i => (i + 1) % LOADING_MESSAGES.length); setMsgFading(false); }, 180);
    }, 800);
    return () => clearInterval(iv);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    setProgress(0); doneRef.current = false;
    const TOTAL_MS = 3500, TICK = 40, steps = TOTAL_MS / TICK;
    let step = 0;
    const iv = setInterval(() => {
      step++;
      const pct = Math.min(100, (step / steps) * 100);
      setProgress(pct);
      if (pct >= 100 && !doneRef.current) { doneRef.current = true; clearInterval(iv); setTimeout(onComplete, 280); }
    }, TICK);
    return () => clearInterval(iv);
  }, [active, onComplete]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', background: '#0a0a0a', position: 'relative' }}>
      <div className="animate-pulse-scale" style={{ marginBottom: '32px' }}>
        <span style={{ fontSize: '80px', lineHeight: 1 }}>👀</span>
      </div>
      <p style={{ color: '#fff', fontWeight: 700, fontSize: '20px', textAlign: 'center', padding: '0 32px', minHeight: '30px', margin: 0, opacity: msgFading ? 0 : 1, transition: 'opacity 0.18s ease' }}>
        {LOADING_MESSAGES[msgIdx]}
      </p>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '3px', background: '#1a1a1a' }}>
        <div style={{ height: '100%', background: '#FF2D6B', width: `${progress}%`, transition: 'width 40ms linear', borderRadius: '0 2px 2px 0' }} />
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SCREEN 3 — RESULT (Spotify Wrapped carousel)
// ══════════════════════════════════════════════════════════════════════════════
function ResultScreen({ url, onRoastAnother }: { url: string; onRoastAnother: () => void }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [colleagueUrl, setColleagueUrl] = useState('');
  const [showDM, setShowDM] = useState(false);
  const [copied, setCopied] = useState(false);
  const ptrStart = useRef<{ x: number; y: number } | null>(null);
  const didMove = useRef(false);

  // 0 = verdict, 1-5 = categories, 6 = overall, 7 = share
  const TOTAL = MOCK_ROAST.categories.length + 3;
  const LAST = TOTAL - 1;

  const goNext = useCallback(() => setSlideIdx(i => Math.min(i + 1, LAST)), [LAST]);
  const goPrev = useCallback(() => setSlideIdx(i => Math.max(i - 1, 0)), []);

  const onPtrDown = (e: React.PointerEvent) => {
    if (slideIdx >= LAST) return;
    ptrStart.current = { x: e.clientX, y: e.clientY };
    didMove.current = false;
  };
  const onPtrMove = (e: React.PointerEvent) => {
    if (!ptrStart.current) return;
    if (Math.abs(e.clientX - ptrStart.current.x) > 6 || Math.abs(e.clientY - ptrStart.current.y) > 6) didMove.current = true;
  };
  const onPtrUp = (e: React.PointerEvent) => {
    if (slideIdx >= LAST || !ptrStart.current) return;
    const dx = e.clientX - ptrStart.current.x;
    const dy = e.clientY - ptrStart.current.y;
    ptrStart.current = null;
    if (Math.abs(dy) > Math.abs(dx) + 10) return;
    if (Math.abs(dx) > 40) {
      dx < 0 ? goNext() : goPrev();
    } else if (!didMove.current) {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      e.clientX < rect.left + rect.width * 0.25 ? goPrev() : goNext();
    }
  };

  const displayUrl = url.length > 30 ? url.slice(0, 30) + '…' : url || 'linkedin.com/in/you';

  // ─── slide wrapper ────────────────────────────────────────────────────────
  const makeSlide = (n: number, content: React.ReactNode, scrollable = false) => (
    <div
      key={n}
      className={scrollable ? 'no-scrollbar' : undefined}
      style={{
        position: 'absolute', inset: 0,
        transform: `translateX(${(n - slideIdx) * 100}%)`,
        transition: 'transform 0.38s cubic-bezier(0.25, 1, 0.5, 1)',
        overflow: scrollable ? 'auto' : 'hidden',
      }}
    >
      {content}
    </div>
  );

  // ─── Slide 0: Verdict ────────────────────────────────────────────────────
  const verdictSlide = makeSlide(0, (
    <div style={{ height: '100%', background: '#0a0a0a', display: 'flex', flexDirection: 'column', padding: '52px 28px 40px', position: 'relative', overflow: 'hidden' }}>
      <div aria-hidden style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, #2a2a2a 1px, transparent 1px)', backgroundSize: '28px 28px', opacity: 0.35, pointerEvents: 'none' }} />
      <div aria-hidden style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', userSelect: 'none' }}>
        <span style={{ fontSize: '360px', lineHeight: 1, opacity: 0.025, transform: 'translateY(50px)' }}>🔥</span>
      </div>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <RoastBadge />
        <span style={{ color: '#2e2e2e', fontSize: '11px' }}>{displayUrl}</span>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative' }}>
        <p style={{ color: '#FF2D6B', fontWeight: 900, fontSize: '11px', letterSpacing: '0.22em', textTransform: 'uppercase', margin: '0 0 20px' }}>THE DAMAGE REPORT</p>
        {/* Big decorative quote */}
        <div style={{ position: 'relative' }}>
          <span aria-hidden style={{ position: 'absolute', top: '-24px', left: '-6px', fontSize: '80px', lineHeight: 1, color: '#FF2D6B', opacity: 0.15, fontWeight: 900, fontFamily: 'Georgia, serif', userSelect: 'none', pointerEvents: 'none' }}>"</span>
          <p style={{ color: '#fff', fontSize: '24px', fontWeight: 800, lineHeight: 1.45, margin: 0, position: 'relative' }}>
            {MOCK_ROAST.verdict}
          </p>
        </div>
      </div>
      <p style={{ color: '#2a2a2a', fontSize: '13px', textAlign: 'center', margin: 0, position: 'relative', fontWeight: 600, letterSpacing: '0.05em' }}>
        TAP TO SEE THE BREAKDOWN →
      </p>
    </div>
  ));

  // ─── Slides 1-5: Category ────────────────────────────────────────────────
  const categorySlides = MOCK_ROAST.categories.map((cat, i) => {
    return makeSlide(i + 1, (
      <div style={{ height: '100%', background: '#0a0a0a', display: 'flex', flexDirection: 'column', padding: '52px 28px 40px', position: 'relative', overflow: 'hidden' }}>
        {/* Ghost grade letter */}
        <div aria-hidden style={{ position: 'absolute', right: '-24px', bottom: '32px', fontSize: '300px', fontWeight: 900, lineHeight: 1, color: cat.color, opacity: 0.07, letterSpacing: '-0.05em', userSelect: 'none', pointerEvents: 'none', fontStyle: 'italic' }}>
          {cat.grade}
        </div>
        {/* Subtle color wash */}
        <div aria-hidden style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 80% 60% at 80% 80%, ${cat.color}0d 0%, transparent 70%)`, pointerEvents: 'none' }} />

        <div style={{ position: 'relative' }}><RoastBadge /></div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
            <div style={{ width: '3px', height: '14px', background: cat.color, borderRadius: '2px', flexShrink: 0 }} />
            <p style={{ color: cat.color, fontWeight: 900, fontSize: '11px', letterSpacing: '0.2em', textTransform: 'uppercase', margin: 0 }}>{cat.label}</p>
          </div>
          {/* Big grade */}
          <div style={{ color: cat.color, fontSize: '100px', fontWeight: 900, lineHeight: 0.88, letterSpacing: '-0.04em', fontStyle: 'italic', marginBottom: '28px' }}>
            {cat.grade}
          </div>
          <p style={{ color: '#e0e0e0', fontSize: '19px', fontWeight: 600, lineHeight: 1.55, margin: 0 }}>
            {cat.text}
          </p>
        </div>
      </div>
    ));
  });

  // ─── Slide 6: Overall grade ───────────────────────────────────────────────
  const overallSlide = makeSlide(LAST - 1, (
    <div style={{ height: '100%', background: '#0a0a0a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 28px 40px', position: 'relative', overflow: 'hidden', textAlign: 'center' }}>
      <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle 300px at 50% 46%, rgba(255,45,107,0.14) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: '52px', left: '28px' }}><RoastBadge /></div>

      <div style={{ position: 'relative' }}>
        <p style={{ color: '#2e2e2e', fontWeight: 900, fontSize: '11px', letterSpacing: '0.3em', textTransform: 'uppercase', margin: '0 0 8px' }}>Overall Grade</p>
        <div style={{ color: '#FF2D6B', fontSize: '190px', fontWeight: 900, lineHeight: 0.83, letterSpacing: '-0.06em', textShadow: '0 0 60px rgba(255,45,107,0.65), 0 0 140px rgba(255,45,107,0.25)', margin: '0 0 22px' }}>
          {MOCK_ROAST.overallGrade}
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '36px' }}>
          <div style={{ width: '28px', height: '1px', background: 'rgba(255,230,0,0.45)' }} />
          <p style={{ color: '#FFE600', fontWeight: 900, fontSize: '11px', letterSpacing: '0.26em', textTransform: 'uppercase', margin: 0 }}>Officially Roasted</p>
          <div style={{ width: '28px', height: '1px', background: 'rgba(255,230,0,0.45)' }} />
        </div>
        <div style={{ background: 'rgba(255,230,0,0.04)', border: '1px solid rgba(255,230,0,0.1)', borderRadius: '16px', padding: '18px 20px' }}>
          <p style={{ color: '#555', fontSize: '14px', lineHeight: 1.65, margin: 0, fontStyle: 'italic' }}>✏️ "{MOCK_ROAST.teacherNote}"</p>
        </div>
      </div>

      <p style={{ position: 'absolute', bottom: '36px', color: '#2a2a2a', fontSize: '12px', fontWeight: 600, letterSpacing: '0.06em' }}>TAP TO SHARE →</p>
    </div>
  ));

  // ─── Slide 7: Share (scrollable) ─────────────────────────────────────────
  const shareSlide = makeSlide(LAST, (
    <div style={{ minHeight: '100%', background: '#0a0a0a', padding: '52px 20px 80px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '24px' }}>
        <RoastBadge />
        <button onClick={() => setSlideIdx(LAST - 1)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#444', fontSize: '13px', fontWeight: 600, cursor: 'pointer', padding: '4px 0', fontFamily: 'inherit' }}>
          ← back
        </button>
      </div>

      <h2 style={{ color: '#fff', fontWeight: 900, fontSize: '34px', letterSpacing: '-0.03em', lineHeight: 1.1, margin: '0 0 8px' }}>🔥 You survived.</h2>
      <p style={{ color: '#555', fontSize: '15px', margin: '0 0 22px', lineHeight: 1.5 }}>Share the shame. Your followers deserve to know.</p>

      {/* ── LinkedIn DM CTA — top of page ── */}
      <div style={{ background: 'rgba(10,102,194,0.07)', border: '1px solid rgba(10,102,194,0.28)', borderRadius: '20px', padding: '20px', marginBottom: '12px' }}>
        <p style={{ color: '#fff', fontWeight: 800, fontSize: '20px', letterSpacing: '-0.02em', margin: '0 0 6px', lineHeight: 1.2 }}>
          Want to actually fix this?
        </p>
        <p style={{ color: '#555', fontSize: '14px', margin: '0 0 16px', lineHeight: 1.55 }}>
          DM me the word <span style={{ color: '#FFE600', fontWeight: 700 }}>audit</span> on LinkedIn. I'll personally review your profile and tell you exactly what to fix.
        </p>
        <PressButton
          onClick={() => window.open('https://www.linkedin.com/in/aleckremins/', '_blank', 'noopener,noreferrer')}
          style={{ background: '#0A66C2', color: '#fff', fontWeight: 700, fontSize: '16px', height: '56px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
        >
          <LinkedInIcon fill="white" size={20} />
          Message Alec on LinkedIn
        </PressButton>
      </div>

      {/* ── Share buttons — side by side ── */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
        <PressButton
          onClick={() => { const u = 'https://www.linkedin.com/shareArticle?' + new URLSearchParams({ mini: 'true', url: 'https://rallyup.co/roast', title: 'My Official LinkedIn Report Card', summary: SHARE_CAPTION, source: 'rallyup.co' }); window.open(u, '_blank', 'noopener,noreferrer'); }}
          style={{ flex: 1, background: '#0A66C2', color: '#fff', fontWeight: 700, fontSize: '14px', height: '56px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px' }}
        >
          <LinkedInIcon fill="white" size={18} />Post to LinkedIn
        </PressButton>
        <PressButton
          onClick={() => { const u = 'https://wa.me/?' + new URLSearchParams({ text: WHATSAPP_TEXT }); window.open(u, '_blank', 'noopener,noreferrer'); }}
          style={{ flex: 1, background: '#25D366', color: '#fff', fontWeight: 700, fontSize: '14px', height: '56px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px' }}
        >
          <WhatsAppIcon size={18} />WhatsApp
        </PressButton>
      </div>

      <PressButton onClick={onRoastAnother} style={{ background: 'transparent', color: '#555', fontWeight: 700, fontSize: '15px', height: '48px', borderRadius: '14px', border: '1px solid #222', marginBottom: '16px' }}>
        Roast another profile
      </PressButton>

      {/* Viral loop */}
      <div style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: '24px', padding: '24px 20px' }}>
        <h3 style={{ color: '#fff', fontWeight: 900, fontSize: '22px', letterSpacing: '-0.02em', margin: '0 0 6px', lineHeight: 1.2 }}>Think your team is worse?</h3>
        <p style={{ color: '#444', fontSize: '14px', lineHeight: 1.5, margin: '0 0 18px' }}>Enter a colleague's LinkedIn and we'll generate a roast invite they can't ignore.</p>
        <div style={{ marginBottom: '10px' }}>
          <UrlInput value={colleagueUrl} onChange={setColleagueUrl} onSubmit={() => colleagueUrl.trim() && setShowDM(true)} placeholder="linkedin.com/in/theirname" />
        </div>
        <PressButton onClick={() => { if (colleagueUrl.trim()) setShowDM(true); }} style={{ background: '#FFE600', color: '#000', fontWeight: 900, fontSize: '17px', height: '58px', borderRadius: '14px' }}>
          Generate roast invite →
        </PressButton>
        <div style={{ maxHeight: showDM ? '280px' : '0', overflow: 'hidden', transition: 'max-height 0.35s cubic-bezier(0.4,0,0.2,1), opacity 0.25s ease, margin-top 0.25s ease', marginTop: showDM ? '16px' : '0', opacity: showDM ? 1 : 0 }}>
          <div style={{ background: '#0d0d0d', border: '1px solid rgba(255,230,0,0.15)', borderLeft: '3px solid #FFE600', borderRadius: '14px', padding: '18px' }}>
            <p style={{ color: '#FFE600', fontWeight: 900, fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', margin: '0 0 10px', opacity: 0.7 }}>Copy this DM</p>
            <p style={{ color: '#bbb', fontSize: '14px', lineHeight: 1.65, margin: '0 0 14px' }}>{MOCK_DM}</p>
            <PressButton
              onClick={async () => { try { await navigator.clipboard.writeText(MOCK_DM); } catch {} setCopied(true); setTimeout(() => setCopied(false), 2000); }}
              style={{ height: '46px', borderRadius: '10px', fontWeight: 700, fontSize: '14px', background: copied ? 'rgba(74,222,128,0.1)' : '#FFE600', color: copied ? '#4ade80' : '#000', border: copied ? '1px solid rgba(74,222,128,0.25)' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
            >
              {copied ? '✓  Copied!' : '📋  Copy message'}
            </PressButton>
          </div>
        </div>
      </div>

      {/* Social proof */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '36px 0 0' }}>
        <div className="animate-pulse-scale" style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#FF2D6B', boxShadow: '0 0 10px rgba(255,45,107,0.9)', flexShrink: 0 }} />
        <p style={{ color: '#FF2D6B', fontWeight: 800, fontSize: '14px', margin: 0 }}>1,247 profiles roasted today</p>
      </div>
    </div>
  ), true);

  return (
    <div
      style={{ height: '100%', background: '#0a0a0a', position: 'relative', overflow: 'hidden' }}
      onPointerDown={onPtrDown}
      onPointerMove={onPtrMove}
      onPointerUp={onPtrUp}
    >
      {/* Progress — top segments */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20, display: 'flex', gap: '4px', padding: '10px 16px 0', pointerEvents: 'none' }}>
        {Array.from({ length: TOTAL }).map((_, i) => (
          <div key={i} style={{ flex: 1, height: '3px', borderRadius: '2px', background: i < slideIdx ? 'rgba(255,255,255,0.55)' : i === slideIdx ? '#fff' : 'rgba(255,255,255,0.2)', transition: 'background 0.25s ease' }} />
        ))}
      </div>
      {/* Bottom fill bar — overall progress */}
      {slideIdx < LAST && (
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 20, height: '3px', background: 'rgba(255,255,255,0.07)', pointerEvents: 'none' }}>
          <div style={{ height: '100%', background: 'rgba(255,255,255,0.4)', width: `${(slideIdx / (TOTAL - 1)) * 100}%`, transition: 'width 0.4s cubic-bezier(0.25, 1, 0.5, 1)', borderRadius: '0 2px 2px 0' }} />
        </div>
      )}

      {verdictSlide}
      {categorySlides}
      {overallSlide}
      {shareSlide}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ROOT
// ══════════════════════════════════════════════════════════════════════════════
export default function Home() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [roastUrl, setRoastUrl] = useState('');
  const [resultIn, setResultIn] = useState(false);

  const handleRoast = (url: string) => { setRoastUrl(url); setScreen('loading'); };
  const handleLoadingComplete = useCallback(() => {
    setScreen('result');
    requestAnimationFrame(() => requestAnimationFrame(() => setResultIn(true)));
  }, []);
  const handleRoastAnother = () => {
    setResultIn(false);
    setTimeout(() => { setScreen('landing'); setRoastUrl(''); }, 650);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <div style={{ position: 'relative', width: '100%', maxWidth: '430px', height: '100%', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, opacity: screen === 'landing' ? 1 : 0, transition: 'opacity 0.3s ease', pointerEvents: screen === 'landing' ? 'auto' : 'none', zIndex: 1 }}>
          <LandingScreen onSubmit={handleRoast} />
        </div>
        <div style={{ position: 'absolute', inset: 0, opacity: screen === 'loading' || screen === 'result' ? 1 : 0, transition: 'opacity 0.3s ease', pointerEvents: screen === 'loading' ? 'auto' : 'none', zIndex: 2 }}>
          <LoadingScreen onComplete={handleLoadingComplete} active={screen === 'loading'} />
        </div>
        <div style={{ position: 'absolute', inset: 0, transform: resultIn ? 'translateY(0)' : 'translateY(100%)', transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)', zIndex: 3 }}>
          <ResultScreen url={roastUrl} onRoastAnother={handleRoastAnother} />
        </div>
      </div>
    </div>
  );
}
