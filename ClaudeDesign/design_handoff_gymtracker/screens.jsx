// screens.jsx — Home, Detail, Upload, Summary, History, TabBar

const T = GT_TOKENS;

// ─── Bottom tab bar ───────────────────────────────────────────────────────
function TabBar({ tab, onTab, accent }) {
  const tabs = [
    { id: 'home',    label: 'Workouts', icon: I.home },
    { id: 'history', label: 'History',  icon: I.history },
    { id: 'progress',label: 'Progress', icon: I.spark },
  ];
  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 20,
      background: 'rgba(28,28,30,0.78)',
      backdropFilter: 'blur(24px) saturate(180%)',
      WebkitBackdropFilter: 'blur(24px) saturate(180%)',
      borderTop: `0.5px solid ${T.sep}`,
      paddingBottom: 24,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-around', padding: '8px 0 0' }}>
        {tabs.map(t => {
          const active = t.id === tab;
          return (
            <button key={t.id} onClick={() => onTab(t.id)} style={{
              flex: 1, background: 'transparent', border: 'none',
              padding: '6px 8px', display: 'flex', flexDirection: 'column',
              alignItems: 'center', gap: 3,
              color: active ? accent.primary : T.text3,
              cursor: 'pointer',
            }}>
              <t.icon />
              <span style={{ fontSize: 10, fontWeight: 500, letterSpacing: 0.1, fontFamily: T.font }}>{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Workout list card ────────────────────────────────────────────────────
function WorkoutCard({ w, onTap, accent }) {
  const last = w.lastDone ? fmtDate(w.lastDone) : 'Never';
  return (
    <button onClick={onTap} style={{
      display: 'block', width: '100%', textAlign: 'left',
      background: T.bg1, border: `1px solid ${T.bord}`, borderRadius: 16,
      padding: '14px 16px', color: 'inherit', cursor: 'pointer', fontFamily: T.font,
    }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: accent.primary, letterSpacing: 0.5, textTransform: 'uppercase' }}>
          Día {w.day}
        </span>
        <span style={{ fontSize: 11, color: T.text4 }}>· Last {last}</span>
      </div>
      <div style={{ fontSize: 17, fontWeight: 600, color: T.text, lineHeight: 1.25, letterSpacing: -0.3, marginBottom: 10 }}>
        {w.title}
      </div>
      <div style={{ display: 'flex', gap: 14, fontSize: 12, color: T.text3 }}>
        <span>{totalExercises(w)} exercises</span>
        <span>·</span>
        <span>{totalSets(w)} sets</span>
        <span>·</span>
        <span>~{w.estMin} min</span>
      </div>
      <div style={{ marginTop: 12, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {w.sections.map(s => (
          <span key={s.id} style={{
            fontSize: 11, padding: '3px 9px', borderRadius: 999,
            background: T.bg3, color: T.text2, letterSpacing: 0.1,
          }}>
            {sectionEmoji(s.kind)} {s.name}
          </span>
        ))}
      </div>
    </button>
  );
}

// ─── Home screen ──────────────────────────────────────────────────────────
function HomeScreen({ workouts, onSelect, onUpload, accent }) {
  return (
    <div style={{ paddingBottom: 100 }}>
      <div style={{ padding: '60px 20px 8px' }}>
        <div style={{ fontSize: 13, color: T.text3, marginBottom: 4, letterSpacing: 0.2 }}>Wednesday, May 7</div>
        <div style={{ fontSize: 34, fontWeight: 700, color: T.text, lineHeight: 1.05, letterSpacing: -0.6 }}>
          Workouts
        </div>
      </div>

      {/* Today suggestion */}
      <div style={{ padding: '16px 20px 8px' }}>
        <div style={{
          background: `linear-gradient(135deg, ${accent.soft}, ${T.bg1})`,
          border: `1px solid ${accent.primary}66`,
          borderRadius: 18, padding: 16,
        }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: accent.primary, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 4 }}>
            Today's plan
          </div>
          <div style={{ fontSize: 20, fontWeight: 600, color: T.text, letterSpacing: -0.3, marginBottom: 12 }}>
            {workouts[0].title}
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <button onClick={() => onSelect(workouts[0])} style={{
              flex: 1, background: accent.primary, color: '#fff',
              border: 'none', borderRadius: 12, padding: '12px 16px',
              fontSize: 15, fontWeight: 600, letterSpacing: 0.1,
              cursor: 'pointer', fontFamily: T.font,
            }}>Start workout</button>
            <button onClick={() => onSelect(workouts[0], true)} style={{
              background: 'transparent', color: T.text2,
              border: `1px solid ${T.bord}`, borderRadius: 12, padding: '12px 14px',
              fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: T.font,
            }}>Preview</button>
          </div>
        </div>
      </div>

      {/* Saved workouts */}
      <div style={{ padding: '20px 20px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: T.text3, letterSpacing: 0.5, textTransform: 'uppercase' }}>
          Saved plans · {workouts.length}
        </div>
        <button onClick={onUpload} style={{
          background: T.bg2, border: `1px solid ${T.bord}`, color: accent.primary,
          borderRadius: 999, padding: '6px 12px', fontSize: 12, fontWeight: 600,
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4,
          fontFamily: T.font,
        }}>
          <I.plus /> Add
        </button>
      </div>

      <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {workouts.map(w => (
          <WorkoutCard key={w.id} w={w} onTap={() => onSelect(w, true)} accent={accent} />
        ))}
      </div>
    </div>
  );
}

// ─── Workout detail (preview before starting) ────────────────────────────
function DetailScreen({ workout, onStart, onBack, accent }) {
  return (
    <div style={{ paddingBottom: 130 }}>
      <div style={{
        position: 'sticky', top: 0, zIndex: 10,
        padding: '54px 16px 12px',
        background: 'linear-gradient(to bottom, rgba(18,18,18,1) 70%, rgba(18,18,18,0))',
      }}>
        <button onClick={onBack} style={{
          background: T.bg2, border: `1px solid ${T.bord}`,
          borderRadius: 999, padding: '8px 14px 8px 10px', display: 'flex',
          alignItems: 'center', gap: 4, color: accent.primary, fontSize: 14,
          cursor: 'pointer', fontFamily: T.font, fontWeight: 500,
        }}><I.chevL /> Workouts</button>
      </div>

      <div style={{ padding: '0 20px 20px' }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: accent.primary, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 6 }}>
          Día {workout.day} · ~{workout.estMin} min
        </div>
        <div style={{ fontSize: 28, fontWeight: 700, color: T.text, lineHeight: 1.1, letterSpacing: -0.5, marginBottom: 12 }}>
          {workout.title}
        </div>
        <div style={{ display: 'flex', gap: 16, fontSize: 13, color: T.text3 }}>
          <span>{totalExercises(workout)} exercises</span>
          <span>{totalSets(workout)} sets</span>
          {workout.timesDone ? <span>{workout.timesDone}× done</span> : null}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '0 20px' }}>
        {workout.sections.map(s => (
          <div key={s.id} style={{
            background: T.bg1, border: `1px solid ${T.bord}`, borderRadius: 16,
            padding: '14px 16px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 16 }}>{sectionEmoji(s.kind)}</span>
                <span style={{ fontSize: 17, fontWeight: 600, color: T.text, letterSpacing: -0.2 }}>{s.name}</span>
              </div>
              {s.rounds && (
                <span style={{ fontSize: 11, color: T.text3 }}>{s.rounds} rondas · {s.time} min</span>
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {s.exercises.map(e => (
                <div key={e.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ fontSize: 15, color: T.text }}>{e.name}</div>
                  <div style={{ fontSize: 12, color: T.text3, fontFamily: T.mono }}>{e.target}</div>
                </div>
              ))}
            </div>
            {s.notes && (
              <div style={{ marginTop: 10, fontSize: 12, color: T.text3, fontStyle: 'italic' }}>{s.notes}</div>
            )}
          </div>
        ))}
      </div>

      {/* Floating Start CTA */}
      <div style={{
        position: 'absolute', left: 16, right: 16, bottom: 28,
        zIndex: 30,
      }}>
        <button onClick={onStart} style={{
          width: '100%', background: accent.primary, color: '#fff',
          border: 'none', borderRadius: 16, padding: '16px',
          fontSize: 17, fontWeight: 600, letterSpacing: 0.1,
          cursor: 'pointer', fontFamily: T.font,
          boxShadow: `0 12px 30px ${accent.primary}44`,
        }}>Start workout →</button>
      </div>
    </div>
  );
}

// ─── Upload screen (paste + manual edit) ──────────────────────────────────
function UploadScreen({ onSave, onClose, accent }) {
  const [mode, setMode] = React.useState('paste');
  const [text, setText] = React.useState(GT_SAMPLE_WORKOUTS[0].sourceText);
  const parsed = React.useMemo(() => parseCoachMessage(text), [text]);

  return (
    <div style={{ paddingBottom: 30 }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '54px 16px 8px',
      }}>
        <button onClick={onClose} style={{
          background: 'transparent', border: 'none', color: accent.primary,
          fontSize: 16, cursor: 'pointer', fontFamily: T.font, padding: 4,
        }}>Cancel</button>
        <div style={{ fontSize: 16, fontWeight: 600, color: T.text }}>New workout</div>
        <button onClick={() => onSave(parsed)} style={{
          background: 'transparent', border: 'none', color: accent.primary,
          fontSize: 16, fontWeight: 600, cursor: 'pointer', fontFamily: T.font, padding: 4,
        }}>Save</button>
      </div>

      {/* segmented control */}
      <div style={{ padding: '12px 20px 0' }}>
        <div style={{
          display: 'flex', background: T.bg2, borderRadius: 9,
          padding: 2, border: `1px solid ${T.bord}`,
        }}>
          {[['paste','Paste message'], ['manual','Manual']].map(([k, l]) => (
            <button key={k} onClick={() => setMode(k)} style={{
              flex: 1, padding: '8px 0', border: 'none',
              borderRadius: 7, fontSize: 13, fontWeight: 500,
              background: mode === k ? T.bg3 : 'transparent',
              color: mode === k ? T.text : T.text3,
              cursor: 'pointer', fontFamily: T.font,
            }}>{l}</button>
          ))}
        </div>
      </div>

      {mode === 'paste' ? (
        <>
          <div style={{ padding: '14px 20px 6px', fontSize: 12, color: T.text3 }}>
            Paste your coach's message — we'll parse it.
          </div>
          <div style={{ padding: '0 16px' }}>
            <textarea value={text} onChange={e => setText(e.target.value)} style={{
              width: '100%', minHeight: 220, boxSizing: 'border-box',
              background: T.bg1, border: `1px solid ${T.bord}`, borderRadius: 14,
              padding: 14, color: T.text, fontFamily: T.mono, fontSize: 12.5,
              lineHeight: 1.55, resize: 'vertical', outline: 'none',
            }} />
          </div>

          {parsed && (
            <div style={{ padding: '16px 20px 0' }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: T.text3, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 }}>
                Parsed preview · {parsed.sections.reduce((a,s) => a+s.exercises.length, 0)} exercises
              </div>
              <div style={{ background: T.bg1, border: `1px solid ${T.bord}`, borderRadius: 14, padding: '8px 0' }}>
                {parsed.sections.map((s, i) => (
                  <div key={i} style={{ padding: '10px 14px', borderTop: i ? `0.5px solid ${T.sep}` : 'none' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: T.text, marginBottom: 6 }}>
                      {s.name} {s.rounds && <span style={{ color: T.text3, fontWeight: 400 }}>· {s.rounds} rondas</span>}
                    </div>
                    {s.exercises.map(e => (
                      <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', fontSize: 13, color: T.text2 }}>
                        <span>{e.name}</span>
                        <span style={{ color: T.text3, fontFamily: T.mono, fontSize: 11 }}>{e.target}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <ManualForm accent={accent} />
      )}
    </div>
  );
}

function ManualForm({ accent }) {
  const [exs, setExs] = React.useState([
    { id: 1, name: 'Press Militar', sets: 5, reps: 5, weight: 40 },
    { id: 2, name: '', sets: 3, reps: 8, weight: 0 },
  ]);
  return (
    <div style={{ padding: '14px 20px 0' }}>
      <div style={{ marginBottom: 10 }}>
        <label style={{ fontSize: 11, fontWeight: 600, color: T.text3, letterSpacing: 0.5, textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Title</label>
        <input defaultValue="Día 23 — New session" style={{
          width: '100%', boxSizing: 'border-box', background: T.bg1,
          border: `1px solid ${T.bord}`, borderRadius: 10, padding: '10px 12px',
          color: T.text, fontSize: 15, fontFamily: T.font, outline: 'none',
        }} />
      </div>
      <div style={{ fontSize: 11, fontWeight: 600, color: T.text3, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 }}>Exercises</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {exs.map(e => (
          <div key={e.id} style={{ background: T.bg1, border: `1px solid ${T.bord}`, borderRadius: 12, padding: 12 }}>
            <input value={e.name} placeholder="Exercise name"
              onChange={ev => setExs(xs => xs.map(x => x.id === e.id ? { ...x, name: ev.target.value } : x))}
              style={{
                width: '100%', boxSizing: 'border-box', background: 'transparent',
                border: 'none', color: T.text, fontSize: 15, fontWeight: 500,
                fontFamily: T.font, outline: 'none', marginBottom: 8,
              }}/>
            <div style={{ display: 'flex', gap: 8 }}>
              {[['Sets','sets'], ['Reps','reps'], ['Weight','weight']].map(([l, k]) => (
                <div key={k} style={{ flex: 1, background: T.bg2, borderRadius: 8, padding: '6px 8px', border: `1px solid ${T.bord}` }}>
                  <div style={{ fontSize: 9, color: T.text3, letterSpacing: 0.5, textTransform: 'uppercase' }}>{l}</div>
                  <div style={{ fontSize: 18, fontWeight: 600, color: T.text, fontFamily: T.font }}>{e[k]}{k==='weight'?' kg':''}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
        <button onClick={() => setExs(xs => [...xs, { id: Date.now(), name: '', sets: 3, reps: 8, weight: 0 }])} style={{
          background: 'transparent', border: `1px dashed ${T.bord}`, borderRadius: 12,
          color: accent.primary, padding: 12, fontSize: 14, fontWeight: 500,
          cursor: 'pointer', fontFamily: T.font, display: 'flex', alignItems: 'center',
          justifyContent: 'center', gap: 4,
        }}>
          <I.plus /> Add exercise
        </button>
      </div>
    </div>
  );
}

// ─── Session summary ──────────────────────────────────────────────────────
function SummaryScreen({ workout, sessionStats, onDone, accent }) {
  const { duration, sets, volume, prs } = sessionStats;
  return (
    <div style={{ padding: '60px 20px 30px' }}>
      <div style={{
        width: 56, height: 56, borderRadius: 999, background: accent.soft,
        color: accent.primary, display: 'flex', alignItems: 'center',
        justifyContent: 'center', marginBottom: 16,
      }}>
        <I.check />
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: T.text, lineHeight: 1.1, letterSpacing: -0.5 }}>
        Workout complete
      </div>
      <div style={{ fontSize: 15, color: T.text3, marginTop: 4, marginBottom: 24 }}>
        {workout.title}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
        {[
          { k: 'Duration', v: duration, sub: 'min' },
          { k: 'Volume', v: volume.toLocaleString(), sub: 'kg' },
          { k: 'Sets', v: sets, sub: 'completed' },
          { k: 'PRs', v: prs, sub: prs === 1 ? 'new record' : 'records', highlight: prs > 0 },
        ].map(s => (
          <div key={s.k} style={{
            background: s.highlight ? `linear-gradient(135deg, ${accent.soft}, ${T.bg1})` : T.bg1,
            border: `1px solid ${s.highlight ? accent.primary+'66' : T.bord}`,
            borderRadius: 14, padding: 14,
          }}>
            <div style={{ fontSize: 11, color: T.text3, letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: 4 }}>{s.k}</div>
            <div style={{ fontSize: 30, fontWeight: 700, color: s.highlight ? accent.primary : T.text, letterSpacing: -0.5, lineHeight: 1 }}>{s.v}</div>
            <div style={{ fontSize: 11, color: T.text3, marginTop: 2 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {prs > 0 && (
        <div style={{
          background: T.bg1, border: `1px solid ${T.bord}`, borderRadius: 14,
          padding: 14, marginTop: 12, display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: 999,
            background: 'rgba(48,209,88,0.18)', color: T.success,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <I.trophy />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: T.success, fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase' }}>New PR</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: T.text }}>Press Militar — 52 kg</div>
            <div style={{ fontSize: 12, color: T.text3 }}>+2 kg from last session</div>
          </div>
        </div>
      )}

      <button onClick={onDone} style={{
        width: '100%', background: accent.primary, color: '#fff',
        border: 'none', borderRadius: 14, padding: 14, fontSize: 16,
        fontWeight: 600, marginTop: 24, cursor: 'pointer', fontFamily: T.font,
      }}>Save & close</button>
    </div>
  );
}

// ─── History screen (list) ────────────────────────────────────────────────
function HistoryScreen({ accent, onSelect }) {
  const byDay = GT_HISTORY;
  return (
    <div style={{ paddingBottom: 100 }}>
      <div style={{ padding: '60px 20px 12px' }}>
        <div style={{ fontSize: 13, color: T.text3, marginBottom: 4 }}>{byDay.length} sessions · all-time</div>
        <div style={{ fontSize: 34, fontWeight: 700, color: T.text, letterSpacing: -0.6 }}>History</div>
      </div>

      {/* This week summary */}
      <div style={{ padding: '4px 20px 16px' }}>
        <div style={{ background: T.bg1, border: `1px solid ${T.bord}`, borderRadius: 16, padding: 16 }}>
          <div style={{ fontSize: 11, color: T.text3, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 10 }}>This week</div>
          <div style={{ display: 'flex', gap: 18 }}>
            <div><div style={{ fontSize: 24, fontWeight: 700, color: T.text }}>3</div><div style={{ fontSize: 11, color: T.text3 }}>sessions</div></div>
            <div><div style={{ fontSize: 24, fontWeight: 700, color: T.text }}>3h 8m</div><div style={{ fontSize: 11, color: T.text3 }}>time</div></div>
            <div><div style={{ fontSize: 24, fontWeight: 700, color: accent.primary }}>1</div><div style={{ fontSize: 11, color: T.text3 }}>PR</div></div>
          </div>
        </div>
      </div>

      <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {byDay.map(h => {
          const w = GT_SAMPLE_WORKOUTS.find(x => x.id === h.workoutId);
          return (
            <button key={h.id} onClick={() => onSelect && onSelect(h)} style={{
              background: T.bg1, border: `1px solid ${T.bord}`, borderRadius: 14,
              padding: 14, display: 'flex', alignItems: 'center', gap: 12,
              cursor: 'pointer', textAlign: 'left', width: '100%', color: 'inherit',
              fontFamily: T.font,
            }}>
              <div style={{
                width: 40, textAlign: 'center', flexShrink: 0,
              }}>
                <div style={{ fontSize: 11, color: T.text3, textTransform: 'uppercase' }}>{new Date(h.date).toLocaleDateString('en', { month: 'short' })}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: T.text, lineHeight: 1 }}>{new Date(h.date).getDate()}</div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: T.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{w?.title || 'Workout'}</div>
                <div style={{ fontSize: 12, color: T.text3, marginTop: 2 }}>
                  {h.durationMin} min · {h.volume.toLocaleString()} kg
                </div>
              </div>
              {h.prs > 0 && (
                <div style={{
                  fontSize: 10, fontWeight: 700, padding: '4px 8px',
                  background: 'rgba(48,209,88,0.18)', color: T.success,
                  borderRadius: 999, letterSpacing: 0.5,
                }}>PR</div>
              )}
              <div style={{ color: T.text4, marginLeft: 4 }}><I.chev /></div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Progress / charts screen ─────────────────────────────────────────────
function ProgressScreen({ accent }) {
  return (
    <div style={{ paddingBottom: 100 }}>
      <div style={{ padding: '60px 20px 12px' }}>
        <div style={{ fontSize: 13, color: T.text3, marginBottom: 4 }}>Last 8 weeks</div>
        <div style={{ fontSize: 34, fontWeight: 700, color: T.text, letterSpacing: -0.6 }}>Progress</div>
      </div>

      {/* Weekly volume bars */}
      <div style={{ padding: '8px 20px 0' }}>
        <div style={{ background: T.bg1, border: `1px solid ${T.bord}`, borderRadius: 16, padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <div>
              <div style={{ fontSize: 11, color: T.text3, letterSpacing: 0.5, textTransform: 'uppercase' }}>Weekly volume</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: T.text, marginTop: 2 }}>18,450 <span style={{ fontSize: 13, fontWeight: 500, color: T.text3 }}>kg</span></div>
            </div>
            <div style={{
              fontSize: 11, fontWeight: 600, padding: '4px 8px', borderRadius: 999,
              background: 'rgba(48,209,88,0.18)', color: T.success,
              alignSelf: 'flex-start',
            }}>+8% vs last</div>
          </div>
          <BarChart data={GT_WEEKLY_VOLUME} accent={accent} />
        </div>
      </div>

      {/* Press Militar e1RM */}
      <div style={{ padding: '12px 20px 0' }}>
        <div style={{ background: T.bg1, border: `1px solid ${T.bord}`, borderRadius: 16, padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
            <div>
              <div style={{ fontSize: 11, color: T.text3, letterSpacing: 0.5, textTransform: 'uppercase' }}>Press Militar · est. 1RM</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: T.text, marginTop: 2 }}>52 <span style={{ fontSize: 13, fontWeight: 500, color: T.text3 }}>kg</span></div>
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: accent.primary }}>+14 kg ·  3mo</div>
          </div>
          <LineChart data={GT_PR_PRESS} accent={accent} />
        </div>
      </div>

      {/* PR list */}
      <div style={{ padding: '12px 20px 0' }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: T.text3, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8, padding: '0 4px' }}>Recent PRs</div>
        <div style={{ background: T.bg1, border: `1px solid ${T.bord}`, borderRadius: 16, overflow: 'hidden' }}>
          {[
            { ex: 'Press Militar', val: '52 kg × 1', date: 'May 2', delta: '+2 kg' },
            { ex: 'Back Squat', val: '80 kg × 5', date: 'Apr 23', delta: '+5 kg' },
            { ex: 'Press Banca', val: '70 kg × 5', date: 'Apr 12', delta: '+2.5 kg' },
          ].map((pr, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', padding: '12px 14px',
              borderTop: i ? `0.5px solid ${T.sep}` : 'none', gap: 12,
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: T.text }}>{pr.ex}</div>
                <div style={{ fontSize: 12, color: T.text3 }}>{pr.date}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: T.text, fontFamily: T.mono }}>{pr.val}</div>
                <div style={{ fontSize: 11, color: T.success }}>{pr.delta}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BarChart({ data, accent }) {
  const max = Math.max(...data.map(d => d.v));
  const W = 320, H = 90, n = data.length, gap = 6;
  const bw = (W - gap * (n - 1)) / n;
  return (
    <svg viewBox={`0 0 ${W} ${H + 18}`} style={{ width: '100%', display: 'block' }}>
      {data.map((d, i) => {
        const h = (d.v / max) * H;
        const x = i * (bw + gap);
        const isLast = i === data.length - 1;
        return (
          <g key={i}>
            <rect x={x} y={H - h} width={bw} height={h} rx={3}
              fill={isLast ? accent.primary : T.bg3} />
            <text x={x + bw/2} y={H + 12} textAnchor="middle" fontSize="9" fill={T.text3} fontFamily={T.font}>{d.w}</text>
          </g>
        );
      })}
    </svg>
  );
}

function LineChart({ data, accent }) {
  const W = 320, H = 110, P = 8;
  const max = Math.max(...data.map(d => d.est1rm));
  const min = Math.min(...data.map(d => d.est1rm));
  const range = max - min || 1;
  const pts = data.map((d, i) => {
    const x = P + (i / (data.length - 1)) * (W - 2*P);
    const y = P + (1 - (d.est1rm - min) / range) * (H - 2*P);
    return [x, y, d];
  });
  const path = pts.map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const fill = `${path} L ${pts[pts.length-1][0]} ${H} L ${pts[0][0]} ${H} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H + 18}`} style={{ width: '100%', display: 'block' }}>
      <defs>
        <linearGradient id="lcg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={accent.primary} stopOpacity="0.35"/>
          <stop offset="100%" stopColor={accent.primary} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d={fill} fill="url(#lcg)" />
      <path d={path} fill="none" stroke={accent.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === pts.length-1 ? 4 : 2}
          fill={i === pts.length-1 ? accent.primary : T.bg1}
          stroke={accent.primary} strokeWidth="1.5"/>
      ))}
      <text x={pts[0][0]} y={H + 12} fontSize="9" fill={T.text3} fontFamily={T.font}>{data[0].date}</text>
      <text x={pts[pts.length-1][0]} y={H + 12} fontSize="9" fill={T.text3} fontFamily={T.font} textAnchor="end">{data[data.length-1].date}</text>
    </svg>
  );
}

// ─── Session detail (a single past training session) ─────────────────────
function fabricateSessionSets(history, workout) {
  if (!workout) return [];
  const seed = history.id.charCodeAt(history.id.length - 1);
  const rnd = (i) => ((seed * 9301 + i * 49297) % 233280) / 233280;
  return workout.sections.map(s => ({
    ...s,
    exercises: s.exercises.map((e, ei) => ({
      ...e,
      setRows: Array.from({ length: e.sets || 3 }, (_, i) => {
        const r = rnd(ei * 7 + i);
        const wDelta = e.ramping ? Math.round(i * 5) : 0;
        return {
          weight: Math.max(0, (e.weight || 0) + wDelta - (r < 0.15 ? 2.5 : 0)),
          reps: Math.max(1, (e.reps || 8) - (r < 0.2 ? 1 : 0)),
        };
      }),
    })),
  }));
}

function SessionDetailScreen({ history, accent, onBack }) {
  const workout = GT_SAMPLE_WORKOUTS.find(w => w.id === history.workoutId);
  const sections = React.useMemo(() => fabricateSessionSets(history, workout), [history, workout]);
  const dateStr = new Date(history.date).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' });
  return (
    <div style={{ paddingBottom: 30 }}>
      <div style={{
        position: 'sticky', top: 0, zIndex: 10,
        padding: '54px 16px 12px',
        background: 'linear-gradient(to bottom, rgba(18,18,18,1) 70%, rgba(18,18,18,0))',
      }}>
        <button onClick={onBack} style={{
          background: T.bg2, border: `1px solid ${T.bord}`, borderRadius: 999,
          padding: '8px 14px 8px 10px', display: 'flex', alignItems: 'center',
          gap: 4, color: accent.primary, fontSize: 14, cursor: 'pointer',
          fontFamily: T.font, fontWeight: 500,
        }}><I.chevL /> History</button>
      </div>

      <div style={{ padding: '0 20px 16px' }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: accent.primary, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 6 }}>
          {dateStr}
        </div>
        <div style={{ fontSize: 26, fontWeight: 700, color: T.text, lineHeight: 1.1, letterSpacing: -0.5, marginBottom: 12 }}>
          {workout?.title || 'Workout'}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
          {[
            { k: 'Duration', v: history.durationMin + 'm' },
            { k: 'Volume', v: history.volume.toLocaleString() + ' kg' },
            { k: 'PRs', v: history.prs, hl: history.prs > 0 },
          ].map(s => (
            <div key={s.k} style={{
              background: s.hl ? `linear-gradient(135deg, ${accent.soft}, ${T.bg1})` : T.bg1,
              border: `1px solid ${s.hl ? accent.primary+'66' : T.bord}`,
              borderRadius: 12, padding: 10,
            }}>
              <div style={{ fontSize: 10, color: T.text3, letterSpacing: 0.4, textTransform: 'uppercase' }}>{s.k}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: s.hl ? accent.primary : T.text, marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>{s.v}</div>
            </div>
          ))}
        </div>
      </div>

      {history.prs > 0 && history.prExercise && (
        <div style={{ padding: '0 20px 16px' }}>
          <div style={{
            background: T.bg1, border: `1px solid ${T.bord}`, borderRadius: 14,
            padding: 12, display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 999,
              background: 'rgba(48,209,88,0.18)', color: T.success,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}><I.trophy /></div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, color: T.success, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' }}>New PR</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>{history.prExercise} — {history.prValue}</div>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '0 20px' }}>
        {sections.map(s => (
          <div key={s.id} style={{
            background: T.bg1, border: `1px solid ${T.bord}`, borderRadius: 16,
            padding: '12px 14px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 14 }}>{sectionEmoji(s.kind)}</span>
              <span style={{ fontSize: 11, fontWeight: 600, color: T.text3, letterSpacing: 0.5, textTransform: 'uppercase' }}>{s.name}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {s.exercises.map(e => (
                <div key={e.id}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: T.text, marginBottom: 4 }}>{e.name}</div>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {e.setRows.map((r, i) => (
                      <div key={i} style={{
                        padding: '4px 8px', background: T.bg2, borderRadius: 6,
                        fontSize: 11, color: T.text2, fontFamily: T.mono, fontVariantNumeric: 'tabular-nums',
                        border: `0.5px solid ${T.sep}`,
                      }}>
                        <span style={{ color: T.text4 }}>{i+1}</span> · {r.weight}<span style={{ color: T.text4 }}>kg</span> × {r.reps}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

Object.assign(window, {
  TabBar, HomeScreen, DetailScreen, UploadScreen, SummaryScreen, HistoryScreen, ProgressScreen,
  SessionDetailScreen,
});
