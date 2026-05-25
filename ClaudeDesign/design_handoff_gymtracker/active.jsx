// active.jsx — three variants of the active workout screen
// A — "List" (canonical, by-the-book Apple list)
// B — "Focus" (one exercise at a time, big controls)
// C — "Ledger" (compact, dense, spreadsheet-like)

const T_A = GT_TOKENS;

// Build a runtime workout state — sets array per exercise
function buildSession(workout) {
  const exs = flatExercises(workout);
  return {
    startedAt: Date.now(),
    exercises: exs.map(e => ({
      ...e,
      setRows: Array.from({ length: e.sets || 3 }, (_, i) => ({
        i,
        targetReps: e.reps || 8,
        targetWeight: e.weight || 0,
        reps: e.reps || 8,
        weight: e.weight || 0,
        done: false,
      })),
    })),
  };
}

// ─── Header used by all variants ──────────────────────────────────────────
function ActiveHeader({ workout, elapsed, onClose, accent, progress, restRemaining }) {
  const mm = Math.floor(elapsed / 60).toString().padStart(2, '0');
  const ss = (elapsed % 60).toString().padStart(2, '0');
  return (
    <div style={{
      position: 'sticky', top: 0, zIndex: 10,
      background: 'rgba(18,18,18,0.85)',
      backdropFilter: 'blur(20px) saturate(180%)',
      WebkitBackdropFilter: 'blur(20px) saturate(180%)',
      borderBottom: `0.5px solid ${T_A.sep}`,
      padding: '54px 16px 12px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <button onClick={onClose} style={{
          background: T_A.bg2, border: `1px solid ${T_A.bord}`,
          borderRadius: 999, padding: 8, color: T_A.text2, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}><I.close /></button>
        <div style={{ flex: 1, textAlign: 'center', minWidth: 0 }}>
          <div style={{ fontSize: 11, color: T_A.text3, letterSpacing: 0.5, textTransform: 'uppercase' }}>
            Día {workout.day}
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, color: T_A.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {workout.title}
          </div>
        </div>
        <div style={{
          background: restRemaining ? accent.soft : T_A.bg2,
          border: `1px solid ${restRemaining ? accent.primary+'66' : T_A.bord}`,
          borderRadius: 999, padding: '6px 12px',
          fontSize: 13, fontWeight: 600, color: restRemaining ? accent.primary : T_A.text,
          fontFamily: T_A.mono, fontVariantNumeric: 'tabular-nums', minWidth: 64, textAlign: 'center',
        }}>
          {restRemaining ? `${Math.ceil(restRemaining)}s` : `${mm}:${ss}`}
        </div>
      </div>
      {/* progress bar */}
      <div style={{ marginTop: 12, height: 4, background: T_A.bg2, borderRadius: 2, overflow: 'hidden' }}>
        <div style={{
          width: `${progress * 100}%`, height: '100%', background: accent.primary,
          transition: 'width 300ms cubic-bezier(0.25,0.1,0.25,1)',
        }} />
      </div>
    </div>
  );
}

// ─── Stepper button ───────────────────────────────────────────────────────
function Stepper({ value, onChange, step = 2.5, accent, w = 76 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <button onClick={() => onChange(Math.max(0, value - step))} style={{
        width: 32, height: 36, borderRadius: 8, background: T_A.bg2,
        border: `1px solid ${T_A.bord}`, color: T_A.text2, fontSize: 18,
        cursor: 'pointer', fontFamily: T_A.font, lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>−</button>
      <div style={{
        width: w, height: 36, background: T_A.bg2, border: `1px solid ${T_A.bord}`, borderRadius: 8,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 17, fontWeight: 600, color: T_A.text, fontFamily: T_A.mono, fontVariantNumeric: 'tabular-nums',
      }}>{value}</div>
      <button onClick={() => onChange(value + step)} style={{
        width: 32, height: 36, borderRadius: 8, background: T_A.bg2,
        border: `1px solid ${T_A.bord}`, color: T_A.text2, fontSize: 18,
        cursor: 'pointer', fontFamily: T_A.font, lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>+</button>
    </div>
  );
}

// ─── Set checkbox ─────────────────────────────────────────────────────────
function SetCheck({ done, onTap, accent, size = 36 }) {
  return (
    <button onClick={onTap} style={{
      width: size, height: size, borderRadius: 8,
      background: done ? accent.primary : 'transparent',
      border: `2px solid ${done ? accent.primary : T_A.bord}`,
      color: '#fff', cursor: 'pointer', flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      transition: 'all 150ms ease-out',
    }}>
      {done && <I.check />}
    </button>
  );
}

// ─── Variant A — List view ────────────────────────────────────────────────
function ActiveListView({ session, setSession, accent }) {
  const toggleSet = (eIdx, sIdx) => {
    setSession(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      copy.exercises[eIdx].setRows[sIdx].done = !copy.exercises[eIdx].setRows[sIdx].done;
      return copy;
    });
  };
  const updateSet = (eIdx, sIdx, key, value) => {
    setSession(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      copy.exercises[eIdx].setRows[sIdx][key] = value;
      return copy;
    });
  };

  return (
    <div style={{ padding: '12px 16px 140px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {session.exercises.map((e, eIdx) => {
        const allDone = e.setRows.every(r => r.done);
        const someDone = e.setRows.some(r => r.done);
        return (
          <div key={e.id} style={{
            background: T_A.bg1,
            border: `1px solid ${someDone && !allDone ? accent.primary+'88' : T_A.bord}`,
            borderRadius: 16, padding: '14px 14px 8px',
            opacity: allDone ? 0.55 : 1,
            transition: 'opacity 250ms',
          }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 4 }}>
              <div style={{ fontSize: 11, color: T_A.text3, letterSpacing: 0.4, textTransform: 'uppercase' }}>
                {sectionEmoji(e.sectionKind)} {e.sectionName}
              </div>
              <div style={{ fontSize: 11, color: T_A.text3, fontFamily: T_A.mono }}>
                {e.setRows.filter(r => r.done).length}/{e.setRows.length}
              </div>
            </div>
            <div style={{ fontSize: 17, fontWeight: 600, color: T_A.text, letterSpacing: -0.2, marginBottom: 8 }}>
              {e.name}
            </div>

            {/* Column headers */}
            <div style={{
              display: 'grid', gridTemplateColumns: '24px 1fr 1fr 40px',
              gap: 8, alignItems: 'center',
              fontSize: 10, color: T_A.text4, letterSpacing: 0.5, textTransform: 'uppercase',
              padding: '4px 0',
            }}>
              <div>Set</div>
              <div style={{ textAlign: 'center' }}>Weight</div>
              <div style={{ textAlign: 'center' }}>Reps</div>
              <div></div>
            </div>

            {e.setRows.map((r, sIdx) => (
              <div key={sIdx} style={{
                display: 'grid', gridTemplateColumns: '24px 1fr 1fr 40px',
                gap: 8, alignItems: 'center',
                padding: '6px 0', borderTop: sIdx ? `0.5px solid ${T_A.sep}` : 'none',
              }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: r.done ? accent.primary : T_A.text2, fontFamily: T_A.mono, textAlign: 'center' }}>
                  {sIdx + 1}
                </div>
                <CellInput value={r.weight} onChange={v => updateSet(eIdx, sIdx, 'weight', v)} suffix="kg" disabled={r.done} accent={accent} />
                <CellInput value={r.reps} onChange={v => updateSet(eIdx, sIdx, 'reps', v)} disabled={r.done} accent={accent} />
                <SetCheck done={r.done} onTap={() => toggleSet(eIdx, sIdx)} accent={accent} size={32} />
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function CellInput({ value, onChange, suffix, disabled, accent }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 4,
      background: disabled ? 'transparent' : T_A.bg2,
      border: `1px solid ${disabled ? 'transparent' : T_A.bord}`,
      borderRadius: 8, padding: '8px 6px',
      opacity: disabled ? 0.55 : 1,
    }}>
      <input
        value={value}
        type="number"
        onChange={e => onChange(parseFloat(e.target.value) || 0)}
        readOnly={disabled}
        style={{
          width: '100%', background: 'transparent', border: 'none', outline: 'none',
          color: T_A.text, fontSize: 16, fontWeight: 600, fontFamily: T_A.mono,
          fontVariantNumeric: 'tabular-nums', textAlign: 'center', minWidth: 0,
          padding: 0,
        }}
      />
      {suffix && <span style={{ fontSize: 11, color: T_A.text3 }}>{suffix}</span>}
    </div>
  );
}

// ─── Variant B — Focus view (one exercise at a time) ──────────────────────
function ActiveFocusView({ session, setSession, accent, focusIdx, setFocusIdx }) {
  const e = session.exercises[focusIdx];
  if (!e) return null;
  const setIdx = e.setRows.findIndex(r => !r.done);
  const currentSet = setIdx === -1 ? e.setRows.length - 1 : setIdx;
  const r = e.setRows[currentSet];
  const update = (key, val) => setSession(prev => {
    const copy = JSON.parse(JSON.stringify(prev));
    copy.exercises[focusIdx].setRows[currentSet][key] = val;
    return copy;
  });
  const completeSet = () => setSession(prev => {
    const copy = JSON.parse(JSON.stringify(prev));
    copy.exercises[focusIdx].setRows[currentSet].done = true;
    return copy;
  });

  return (
    <div style={{ padding: '20px 20px 140px' }}>
      {/* Section pill + nav dots */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <span style={{
          background: T_A.bg2, border: `1px solid ${T_A.bord}`,
          padding: '4px 10px', borderRadius: 999, fontSize: 11, color: T_A.text2,
        }}>{sectionEmoji(e.sectionKind)} {e.sectionName}</span>
        <div style={{ display: 'flex', gap: 4 }}>
          {session.exercises.map((_, i) => (
            <div key={i} style={{
              width: i === focusIdx ? 18 : 6, height: 6, borderRadius: 3,
              background: i === focusIdx ? accent.primary : T_A.bg3,
              transition: 'all 200ms',
            }} />
          ))}
        </div>
      </div>

      {/* Exercise name */}
      <div style={{ fontSize: 28, fontWeight: 700, color: T_A.text, letterSpacing: -0.5, lineHeight: 1.1, marginBottom: 4 }}>
        {e.name}
      </div>
      <div style={{ fontSize: 13, color: T_A.text3, marginBottom: 24 }}>
        Target: {e.target}
      </div>

      {/* Big set label */}
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <div style={{ fontSize: 11, color: T_A.text3, letterSpacing: 0.6, textTransform: 'uppercase' }}>
          Set {currentSet + 1} of {e.setRows.length}
        </div>
      </div>

      {/* Big inputs */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <BigField label="Weight" value={r.weight} suffix="kg" step={2.5} onChange={v => update('weight', v)} accent={accent} />
        <BigField label="Reps" value={r.reps} step={1} onChange={v => update('reps', v)} accent={accent} />
      </div>

      {/* Set rows summary */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 24 }}>
        {e.setRows.map((row, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '6px 12px', borderRadius: 8,
            background: i === currentSet && !row.done ? accent.soft : 'transparent',
          }}>
            <div style={{
              width: 18, height: 18, borderRadius: 999,
              background: row.done ? accent.primary : 'transparent',
              border: `1.5px solid ${row.done ? accent.primary : T_A.bord}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontSize: 10, flexShrink: 0,
            }}>{row.done && '✓'}</div>
            <div style={{ flex: 1, fontSize: 12, color: row.done ? T_A.text3 : T_A.text2, fontFamily: T_A.mono, textDecoration: row.done ? 'line-through' : 'none' }}>
              Set {i+1}
            </div>
            <div style={{ fontSize: 12, color: row.done ? T_A.text3 : T_A.text2, fontFamily: T_A.mono }}>
              {row.weight} kg × {row.reps}
            </div>
          </div>
        ))}
      </div>

      {/* Big complete CTA */}
      <button onClick={completeSet} disabled={r.done} style={{
        width: '100%', height: 56, borderRadius: 16,
        background: r.done ? T_A.bg2 : accent.primary, color: '#fff',
        border: 'none', fontSize: 17, fontWeight: 600,
        cursor: r.done ? 'default' : 'pointer', fontFamily: T_A.font,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        boxShadow: r.done ? 'none' : `0 8px 24px ${accent.primary}55`,
      }}>
        {r.done ? 'Set complete' : <><I.check /> Complete set</>}
      </button>

      {/* prev/next */}
      <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
        <button onClick={() => setFocusIdx(Math.max(0, focusIdx - 1))} disabled={focusIdx === 0} style={navBtn(focusIdx === 0)}>
          <I.chevL /> Previous
        </button>
        <button onClick={() => setFocusIdx(Math.min(session.exercises.length - 1, focusIdx + 1))} disabled={focusIdx === session.exercises.length - 1} style={navBtn(focusIdx === session.exercises.length - 1)}>
          Next <I.chev />
        </button>
      </div>
    </div>
  );
}

function navBtn(disabled) {
  return {
    flex: 1, padding: '12px 14px', borderRadius: 12,
    background: T_A.bg1, border: `1px solid ${T_A.bord}`, color: disabled ? T_A.text4 : T_A.text2,
    fontSize: 14, fontWeight: 500, cursor: disabled ? 'default' : 'pointer',
    fontFamily: T_A.font, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
    opacity: disabled ? 0.5 : 1,
  };
}

function BigField({ label, value, suffix, step, onChange, accent }) {
  return (
    <div style={{
      flex: 1, background: T_A.bg1, border: `1px solid ${T_A.bord}`, borderRadius: 16,
      padding: 14,
    }}>
      <div style={{ fontSize: 11, color: T_A.text3, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 }}>
        {label}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 12 }}>
        <span style={{ fontSize: 38, fontWeight: 700, color: T_A.text, letterSpacing: -1, fontFamily: T_A.font, fontVariantNumeric: 'tabular-nums' }}>
          {value}
        </span>
        {suffix && <span style={{ fontSize: 14, color: T_A.text3 }}>{suffix}</span>}
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <button onClick={() => onChange(Math.max(0, value - step))} style={pillBtn(accent)}>−{step}</button>
        <button onClick={() => onChange(value + step)} style={pillBtn(accent)}>+{step}</button>
      </div>
    </div>
  );
}

function pillBtn(accent) {
  return {
    flex: 1, height: 36, borderRadius: 10,
    background: T_A.bg2, border: `1px solid ${T_A.bord}`, color: T_A.text,
    fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: T_A.font,
    fontVariantNumeric: 'tabular-nums',
  };
}

// ─── Variant C — Ledger view (compact spreadsheet) ────────────────────────
function ActiveLedgerView({ session, setSession, accent }) {
  const toggleSet = (eIdx, sIdx) => {
    setSession(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      copy.exercises[eIdx].setRows[sIdx].done = !copy.exercises[eIdx].setRows[sIdx].done;
      return copy;
    });
  };
  return (
    <div style={{ padding: '12px 12px 140px', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {session.exercises.map((e, eIdx) => {
        const doneCount = e.setRows.filter(r => r.done).length;
        return (
          <div key={e.id} style={{
            background: T_A.bg1, border: `1px solid ${T_A.bord}`, borderRadius: 12,
            overflow: 'hidden',
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '8px 12px',
              background: T_A.bg2, borderBottom: `0.5px solid ${T_A.sep}`,
            }}>
              <span style={{ fontSize: 11 }}>{sectionEmoji(e.sectionKind)}</span>
              <div style={{ flex: 1, fontSize: 14, fontWeight: 600, color: T_A.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {e.name}
              </div>
              <div style={{ fontSize: 10, color: T_A.text3, fontFamily: T_A.mono }}>
                {doneCount}/{e.setRows.length}
              </div>
            </div>

            {/* Compact row of set chips */}
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)',
              gap: 4, padding: 8,
            }}>
              {e.setRows.map((r, sIdx) => (
                <button key={sIdx} onClick={() => toggleSet(eIdx, sIdx)} style={{
                  background: r.done ? accent.soft : T_A.bg2,
                  border: `1px solid ${r.done ? accent.primary+'66' : T_A.bord}`,
                  borderRadius: 6, padding: '4px 4px 5px',
                  cursor: 'pointer', textAlign: 'center', fontFamily: T_A.font,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1,
                }}>
                  <div style={{ fontSize: 8, color: r.done ? accent.primary : T_A.text4, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                    Set {sIdx + 1}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: r.done ? accent.primary : T_A.text, fontFamily: T_A.mono, fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>
                    {r.weight}
                  </div>
                  <div style={{ fontSize: 9, color: T_A.text3, fontFamily: T_A.mono }}>
                    × {r.reps}
                  </div>
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── ActiveScreen wrapper (chooses variant) ──────────────────────────────
function ActiveScreen({ workout, variant = 'list', onClose, onFinish, accent }) {
  const [session, setSession] = React.useState(() => buildSession(workout));
  const [now, setNow] = React.useState(Date.now());
  const [restEnd, setRestEnd] = React.useState(null);
  const [focusIdx, setFocusIdx] = React.useState(0);

  React.useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);

  // when a set is completed, start a 90s rest timer
  const lastDoneCount = React.useRef(0);
  React.useEffect(() => {
    const doneCount = session.exercises.reduce((a, e) => a + e.setRows.filter(r => r.done).length, 0);
    if (doneCount > lastDoneCount.current) setRestEnd(Date.now() + 90_000);
    lastDoneCount.current = doneCount;
  }, [session]);

  const elapsed = Math.floor((now - session.startedAt) / 1000);
  const restRemaining = restEnd && restEnd > now ? (restEnd - now) / 1000 : 0;
  const totalSetsAll = session.exercises.reduce((a, e) => a + e.setRows.length, 0);
  const doneSets = session.exercises.reduce((a, e) => a + e.setRows.filter(r => r.done).length, 0);
  const progress = totalSetsAll ? doneSets / totalSetsAll : 0;
  const allDone = progress === 1;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: T_A.bg0 }}>
      <ActiveHeader workout={workout} elapsed={elapsed} onClose={onClose}
        accent={accent} progress={progress} restRemaining={restRemaining} />

      <div style={{ flex: 1, overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
        {variant === 'list'  && <ActiveListView   session={session} setSession={setSession} accent={accent} />}
        {variant === 'focus' && <ActiveFocusView  session={session} setSession={setSession} accent={accent} focusIdx={focusIdx} setFocusIdx={setFocusIdx} />}
        {variant === 'ledger'&& <ActiveLedgerView session={session} setSession={setSession} accent={accent} />}
      </div>

      {/* Floating finish CTA */}
      <div style={{
        position: 'absolute', left: 16, right: 16, bottom: 28,
        zIndex: 25,
      }}>
        <button onClick={() => onFinish(session, elapsed)} style={{
          width: '100%', height: 52, borderRadius: 14,
          background: allDone ? accent.primary : 'rgba(28,28,30,0.85)',
          backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
          border: allDone ? 'none' : `1px solid ${T_A.bord}`,
          color: allDone ? '#fff' : T_A.text,
          fontSize: 16, fontWeight: 600, cursor: 'pointer', fontFamily: T_A.font,
          boxShadow: allDone ? `0 12px 30px ${accent.primary}66` : '0 8px 20px rgba(0,0,0,0.4)',
          transition: 'all 250ms',
        }}>
          {allDone ? 'Finish workout ✓' : `Finish · ${doneSets}/${totalSetsAll} sets`}
        </button>
      </div>
    </div>
  );
}

Object.assign(window, { ActiveScreen, buildSession });
