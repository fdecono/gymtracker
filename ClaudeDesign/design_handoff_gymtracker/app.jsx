// app.jsx — main app: state + routing + Tweaks panel

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "purple",
  "activeVariant": "list"
}/*EDITMODE-END*/;

function getAccent(name) {
  return GT_TOKENS.accents[name] || GT_TOKENS.accents.purple;
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const accent = getAccent(t.accent);

  return (
    <>
      {/* Style reset */}
      <style>{`
        body { background: #2a2a2a; margin: 0; font-family: ${GT_TOKENS.font}; }
        button { font-family: inherit; }
        input { font-family: inherit; }
        input::-webkit-outer-spin-button, input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
        ::-webkit-scrollbar { display: none; }
        @keyframes gt-fade { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .gt-fade { animation: gt-fade 280ms cubic-bezier(0.25,0.1,0.25,1); }
      `}</style>

      <DesignCanvas>
        <DCSection id="flow" title="Main flow" subtitle="Home → preview → active workout → summary. Fully interactive — start a workout, log sets, finish.">
          <DCArtboard id="phone-flow" label="GymTracker · interactive prototype" width={402} height={874}>
            <PhonePrototype accent={accent} variant={t.activeVariant} />
          </DCArtboard>
        </DCSection>

        <DCSection id="active-variants" title="Active workout · 3 layouts" subtitle="The most-used screen, three takes. Tap sets to log them. Switch which one's used in the prototype above with the Tweaks panel.">
          <DCArtboard id="phone-list" label="A · List · canonical" width={402} height={874}>
            <PhoneActive variant="list" accent={accent} preFilled="early" />
          </DCArtboard>
          <DCArtboard id="phone-focus" label="B · Focus · one-at-a-time" width={402} height={874}>
            <PhoneActive variant="focus" accent={accent} preFilled="mid" />
          </DCArtboard>
          <DCArtboard id="phone-ledger" label="C · Ledger · compact" width={402} height={874}>
            <PhoneActive variant="ledger" accent={accent} preFilled="late" />
          </DCArtboard>
        </DCSection>

        <DCSection id="other" title="Upload + Progress" subtitle="Paste your coach's WhatsApp message and watch it parse. Charts show est. 1RM trend + weekly volume.">
          <DCArtboard id="phone-upload" label="Upload · paste & parse" width={402} height={874}>
            <PhoneUpload accent={accent} />
          </DCArtboard>
          <DCArtboard id="phone-progress" label="Progress · charts" width={402} height={874}>
            <PhoneProgress accent={accent} />
          </DCArtboard>
        </DCSection>
      </DesignCanvas>

      {/* Tweaks */}
      <TweaksPanel>
        <TweakSection label="Theme" />
        <TweakColor label="Accent"
          value={accent.primary}
          options={Object.values(GT_TOKENS.accents).map(a => a.primary)}
          onChange={(v) => {
            const name = Object.keys(GT_TOKENS.accents).find(k => GT_TOKENS.accents[k].primary === v) || 'purple';
            setTweak('accent', name);
          }} />
        <TweakSection label="Active workout" />
        <TweakRadio label="Layout"
          value={t.activeVariant}
          options={['list', 'focus', 'ledger']}
          onChange={(v) => setTweak('activeVariant', v)} />
      </TweaksPanel>
    </>
  );
}

// ─── Phone shells ─────────────────────────────────────────────────────────
function PhonePrototype({ accent, variant }) {
  const [route, setRoute] = React.useState({ name: 'home' });
  const [tab, setTab] = React.useState('home');

  const goHome = () => { setRoute({ name: 'home' }); setTab('home'); };

  React.useEffect(() => {
    if (tab === 'history') setRoute({ name: 'history' });
    else if (tab === 'progress') setRoute({ name: 'progress' });
    else if (tab === 'home' && route.name !== 'home' && route.name !== 'detail' && route.name !== 'active' && route.name !== 'summary' && route.name !== 'upload') {
      setRoute({ name: 'home' });
    }
  }, [tab]);

  return (
    <IOSDevice dark width={402} height={874}>
      <div style={{
        position: 'absolute', inset: 0, background: GT_TOKENS.bg0,
        overflow: 'hidden', borderRadius: 48,
      }}>
        <div key={route.name + (route.workout?.id || '')} className="gt-fade" style={{ height: '100%', overflowY: 'auto' }}>
          {route.name === 'home' && tab === 'home' && (
            <HomeScreen workouts={GT_SAMPLE_WORKOUTS} accent={accent}
              onSelect={(w) => setRoute({ name: 'detail', workout: w })}
              onUpload={() => setRoute({ name: 'upload' })} />
          )}
          {route.name === 'history' && tab === 'history' && (
            <HistoryScreen accent={accent}
              onSelect={(h) => setRoute({ name: 'session', history: h })} />
          )}
          {route.name === 'session' && (
            <SessionDetailScreen history={route.history} accent={accent}
              onBack={() => setRoute({ name: 'history' })} />
          )}
          {route.name === 'progress' && tab === 'progress' && <ProgressScreen accent={accent} />}
          {route.name === 'detail' && (
            <DetailScreen workout={route.workout} accent={accent}
              onBack={() => setRoute({ name: 'home' })}
              onStart={() => setRoute({ name: 'active', workout: route.workout })} />
          )}
          {route.name === 'upload' && (
            <UploadScreen accent={accent}
              onClose={() => setRoute({ name: 'home' })}
              onSave={() => setRoute({ name: 'home' })} />
          )}
          {route.name === 'active' && (
            <ActiveScreen workout={route.workout} variant={variant} accent={accent}
              onClose={() => setRoute({ name: 'detail', workout: route.workout })}
              onFinish={(session, elapsed) => {
                const stats = computeStats(session, elapsed);
                setRoute({ name: 'summary', workout: route.workout, stats });
              }} />
          )}
          {route.name === 'summary' && (
            <SummaryScreen workout={route.workout} sessionStats={route.stats} accent={accent}
              onDone={goHome} />
          )}
        </div>

        {/* Tab bar — hide during active workout for full focus */}
        {(route.name === 'home' || route.name === 'history' || route.name === 'progress') && (
          <TabBar tab={tab} onTab={setTab} accent={accent} />
        )}
      </div>
    </IOSDevice>
  );
}

function computeStats(session, elapsedSec) {
  const sets = session.exercises.reduce((a, e) => a + e.setRows.filter(r => r.done).length, 0);
  const volume = Math.round(session.exercises.reduce((a, e) =>
    a + e.setRows.filter(r => r.done).reduce((b, r) => b + r.weight * r.reps, 0), 0));
  // PR if Press Militar weight ≥ 50
  const press = session.exercises.find(e => /press militar/i.test(e.name));
  const prs = press && press.setRows.some(r => r.done && r.weight >= 50) ? 1 : 0;
  return { duration: Math.max(1, Math.round(elapsedSec / 60)), sets, volume, prs };
}

// Pre-filled active screens for the variants section (so each one looks 'live')
function PhoneActive({ variant, accent, preFilled }) {
  return (
    <IOSDevice dark width={402} height={874}>
      <div style={{
        position: 'absolute', inset: 0, background: GT_TOKENS.bg0,
        overflow: 'hidden', borderRadius: 48,
      }}>
        <PreFilledActive variant={variant} accent={accent} preFilled={preFilled} />
      </div>
    </IOSDevice>
  );
}

function PreFilledActive({ variant, accent, preFilled }) {
  const workout = GT_SAMPLE_WORKOUTS[0];
  const [session, setSession] = React.useState(() => {
    const s = buildSession(workout);
    // mark some sets done depending on preFilled
    const flat = s.exercises;
    let toComplete = preFilled === 'early' ? 2 : preFilled === 'mid' ? 5 : 9;
    let i = 0;
    while (toComplete > 0 && i < flat.length) {
      const ex = flat[i];
      for (let j = 0; j < ex.setRows.length && toComplete > 0; j++) {
        ex.setRows[j].done = true;
        toComplete--;
      }
      i++;
    }
    return s;
  });
  const [focusIdx, setFocusIdx] = React.useState(preFilled === 'mid' ? 2 : 0);
  const totalSetsAll = session.exercises.reduce((a, e) => a + e.setRows.length, 0);
  const doneSets = session.exercises.reduce((a, e) => a + e.setRows.filter(r => r.done).length, 0);
  const progress = totalSetsAll ? doneSets / totalSetsAll : 0;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: GT_TOKENS.bg0 }}>
      <ActiveHeader workout={workout} elapsed={preFilled === 'early' ? 240 : preFilled === 'mid' ? 1620 : 3580}
        onClose={() => {}} accent={accent} progress={progress}
        restRemaining={preFilled === 'early' ? 64 : 0} />
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {variant === 'list'  && <ActiveListView   session={session} setSession={setSession} accent={accent} />}
        {variant === 'focus' && <ActiveFocusView  session={session} setSession={setSession} accent={accent} focusIdx={focusIdx} setFocusIdx={setFocusIdx} />}
        {variant === 'ledger'&& <ActiveLedgerView session={session} setSession={setSession} accent={accent} />}
      </div>
      <div style={{ position: 'absolute', left: 16, right: 16, bottom: 28, zIndex: 25 }}>
        <button style={{
          width: '100%', height: 52, borderRadius: 14,
          background: progress === 1 ? accent.primary : 'rgba(28,28,30,0.85)',
          backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
          border: progress === 1 ? 'none' : `1px solid ${GT_TOKENS.bord}`,
          color: progress === 1 ? '#fff' : GT_TOKENS.text,
          fontSize: 16, fontWeight: 600, cursor: 'pointer', fontFamily: GT_TOKENS.font,
        }}>
          {progress === 1 ? 'Finish workout ✓' : `Finish · ${doneSets}/${totalSetsAll} sets`}
        </button>
      </div>
    </div>
  );
}

// Need to pull these in from active.jsx — they're already on window
const ActiveHeader = window.ActiveHeader;
const ActiveListView = window.ActiveListView;
const ActiveFocusView = window.ActiveFocusView;
const ActiveLedgerView = window.ActiveLedgerView;

function PhoneUpload({ accent }) {
  return (
    <IOSDevice dark width={402} height={874}>
      <div style={{ position: 'absolute', inset: 0, background: GT_TOKENS.bg0, overflow: 'auto', borderRadius: 48 }}>
        <UploadScreen accent={accent} onClose={() => {}} onSave={() => {}} />
      </div>
    </IOSDevice>
  );
}

function PhoneProgress({ accent }) {
  const [tab, setTab] = React.useState('progress');
  return (
    <IOSDevice dark width={402} height={874}>
      <div style={{ position: 'absolute', inset: 0, background: GT_TOKENS.bg0, overflow: 'hidden', borderRadius: 48 }}>
        <div style={{ height: '100%', overflowY: 'auto' }}>
          {tab === 'progress' && <ProgressScreen accent={accent} />}
          {tab === 'history' && <HistoryScreen accent={accent} />}
        </div>
        <TabBar tab={tab} onTab={setTab} accent={accent} />
      </div>
    </IOSDevice>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
