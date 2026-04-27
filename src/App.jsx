import { useState, useEffect, useCallback } from "react";

// ─── DATA ────────────────────────────────────────────────────────────────────

const WEEKS_META = [
  // Week 1
  {
    phase: 1, phaseLabel: "Phase 1 — Build the Habit",
    notes: [
      "Focus on form and learning the movements — weight is secondary",
      "Hit all 5 active days before moving on",
      "Aim for 2,100 cal and 170g protein every day",
    ],
    peloton: { duration: "20 min intervals + 10 min cooldown", effort: "Moderate–Hard", heartRate: "150–165 BPM" },
  },
  // Week 2
  {
    phase: 1, phaseLabel: "Phase 1 — Build the Habit",
    notes: [
      "Add 5 lbs to any lift that felt easy last week",
      "Push the Peloton pace slightly — aim for a PR output",
      "Sleep 7–8 hrs — recovery is where you improve",
    ],
    peloton: { duration: "20 min intervals + 10 min cooldown", effort: "Moderate–Hard", heartRate: "150–165 BPM" },
  },
  // Week 3
  {
    phase: 1, phaseLabel: "Phase 1 — Build the Habit",
    notes: [
      "End of Phase 1 — take a progress photo today",
      "Add weight if all sets felt comfortable last week",
      "You should feel the habit forming — keep the streak alive",
    ],
    peloton: { duration: "25 min intervals + 10 min cooldown", effort: "Hard", heartRate: "155–170 BPM" },
  },
  // Week 4
  {
    phase: 2, phaseLabel: "Phase 2 — Push Harder",
    notes: [
      "Bump Peloton to 25 min HIIT rides — increase resistance",
      "Add 5–10 lbs on squats and deadlifts if form is solid",
      "Cut processed carbs — keep calories at 2,100 max",
    ],
    peloton: { duration: "25 min HIIT + 10 min cooldown", effort: "Hard", heartRate: "155–170 BPM" },
  },
  // Week 5
  {
    phase: 2, phaseLabel: "Phase 2 — Push Harder",
    notes: [
      "Midpoint — take another progress photo and measurements",
      "Stay strict on nutrition this week — it compounds",
      "Focus on mind-muscle connection on every rep",
    ],
    peloton: { duration: "25 min HIIT + 10 min cooldown", effort: "Hard", heartRate: "160–172 BPM" },
  },
  // Week 6
  {
    phase: 2, phaseLabel: "Phase 2 — Push Harder",
    notes: [
      "Upper abs may start showing clearly — stay the course",
      "Increase plank hold to 60 sec if you haven't already",
      "Protein is non-negotiable — 170g minimum every day",
    ],
    peloton: { duration: "30 min HIIT + 5 min cooldown", effort: "Very Hard", heartRate: "162–175 BPM" },
  },
  // Week 7
  {
    phase: 3, phaseLabel: "Phase 3 — Final Push",
    notes: [
      "Max effort Peloton — Power Zone or 30 min HIIT",
      "Lift as heavy as form allows — these are your peak weeks",
      "Tighten diet — minimize alcohol and extra snacks",
    ],
    peloton: { duration: "30 min Power Zone + 5 min cooldown", effort: "Max", heartRate: "165–178 BPM" },
  },
  // Week 8
  {
    phase: 3, phaseLabel: "Phase 3 — Final Push",
    notes: [
      "Stay strict — the finish line is close",
      "Push PRs on bench, squat, and row this week",
      "Sleep and hydration matter as much as the workout",
    ],
    peloton: { duration: "30 min HIIT + 5 min cooldown", effort: "Max", heartRate: "165–178 BPM" },
  },
  // Week 9
  {
    phase: 3, phaseLabel: "Phase 3 — Final Push",
    notes: [
      "Final week — give it everything you have",
      "Take final photos and measurements on Sunday",
      "You built this habit — decide what comes next",
    ],
    peloton: { duration: "30 min Power Zone + 5 min cooldown", effort: "Max", heartRate: "165–180 BPM" },
  },
];

const DAYS = [
  {
    name: "Monday", short: "MON", type: "lift", label: "Push + Arms",
    exercises: ["Bench Press", "Overhead Press (DB or Bar)", "Skullcrushers / Tricep Pushdown", "Barbell / DB Curl", "Hammer Curls"],
    sets: ["3 × 8", "3 × 8", "3 × 10", "3 × 10", "2 × 12"],
  },
  {
    name: "Tuesday", short: "TUE", type: "cardio", label: "Peloton",
  },
  {
    name: "Wednesday", short: "WED", type: "lift", label: "Lower + Core",
    exercises: ["Squat or Romanian Deadlift", "Back Extension", "Leg Raises", "Plank", "Ab Wheel / Crunches"],
    sets: ["3 × 8", "3 × 12", "3 × 15", "2 × 45s", "2 × 15"],
  },
  {
    name: "Thursday", short: "THU", type: "cardio", label: "Peloton",
  },
  {
    name: "Friday", short: "FRI", type: "lift", label: "Pull + Arms",
    exercises: ["Barbell Row", "Dumbbell Row", "Barbell / DB Curl", "Incline DB Curl", "Tricep Overhead Extension"],
    sets: ["3 × 8", "3 × 10", "3 × 10", "2 × 12", "2 × 12"],
  },
  { name: "Saturday", short: "SAT", type: "rest", label: "Rest" },
  { name: "Sunday",   short: "SUN", type: "rest", label: "Rest"  },
];

const EMPTY_STATE = {
  currentWeek: 0,
  days:      Array(9).fill(null).map(() => Array(7).fill(false)),
  exercises: Array(9).fill(null).map(() => Array(7).fill(null).map(() => Array(5).fill(false))),
};

const STORAGE_KEY = "shred9wk_v1";

// ─── APP ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [st, setSt]         = useState(null);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Load from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      setSt(raw ? JSON.parse(raw) : EMPTY_STATE);
    } catch {
      setSt(EMPTY_STATE);
    }
    setLoaded(true);
  }, []);

  // Save to localStorage
  const save = useCallback((newSt) => {
    setSaving(true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newSt));
    } catch {}
    // Brief flash so user knows it saved
    setTimeout(() => setSaving(false), 600);
  }, []);

  const update = useCallback((updater) => {
    setSt(prev => {
      const next = updater(JSON.parse(JSON.stringify(prev)));
      save(next);
      return next;
    });
  }, [save]);

  if (!loaded || !st) {
    return (
      <div style={{ background: "#0a0a0a", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "#f05a28", fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, letterSpacing: 4 }}>
          LOADING…
        </div>
      </div>
    );
  }

  const w      = st.currentWeek;
  const wMeta  = WEEKS_META[w];

  const phaseColors = ["#4caf7d", "#e8c44a", "#f05a28"];
  const phaseBgs    = ["#1e3a2a", "#3a2a0a", "#3a1410"];
  const phaseColor  = phaseColors[wMeta.phase - 1];
  const phaseBg     = phaseBgs[wMeta.phase - 1];

  // Progress: active days (Mon–Fri) completed across all weeks
  let doneDays = 0;
  const totalActive = 9 * 5;
  st.days.forEach((wk, wi) => wk.forEach((d, di) => { if (d && di < 5) doneDays++; }));
  const pct = Math.round((doneDays / totalActive) * 100);

  const toggleDay = (wi, di) => update(s => { s.days[wi][di] = !s.days[wi][di]; return s; });
  const toggleEx  = (wi, di, ei) => update(s => { s.exercises[wi][di][ei] = !s.exercises[wi][di][ei]; return s; });
  const setWeek   = (wi) => update(s => { s.currentWeek = wi; return s; });

  // ─── STYLES ──────────────────────────────────────────────────────────────

  const S = {
    app: {
      background: "#0a0a0a", minHeight: "100vh", color: "#f0ede8",
      fontFamily: "'DM Sans', sans-serif", padding: "32px 20px 60px",
      maxWidth: 900, margin: "0 auto",
    },
    eyebrow: {
      fontSize: 11, letterSpacing: 4, textTransform: "uppercase",
      color: "#f05a28", marginBottom: 6,
    },
    h1: {
      fontFamily: "'Bebas Neue', sans-serif",
      fontSize: "clamp(48px, 10vw, 80px)",
      letterSpacing: 2, margin: 0, lineHeight: 1,
    },
    statsRow: {
      display: "flex", justifyContent: "center", gap: 32,
      marginTop: 16, flexWrap: "wrap",
    },
    statBox: { textAlign: "center" },
    statVal: {
      fontFamily: "'Bebas Neue', sans-serif", fontSize: 28,
      color: "#e8c44a", lineHeight: 1,
    },
    statLabel: {
      fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
      color: "#666", marginTop: 3,
    },
    divider: { border: "none", borderTop: "1px solid #2a2a2a", margin: "24px 0" },
    dietPanel: {
      background: "#1c1c1c", border: "1px solid #2a2a2a",
      borderRadius: 8, padding: "16px 20px", marginBottom: 24,
    },
    dietTitle: {
      fontFamily: "'Bebas Neue', sans-serif", fontSize: 22,
      letterSpacing: 1, marginBottom: 12,
    },
    dietGrid: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 },
    dietItem: {
      textAlign: "center", padding: 10, background: "#0a0a0a",
      borderRadius: 6, border: "1px solid #2a2a2a",
    },
    dietVal: {
      fontFamily: "'Bebas Neue', sans-serif", fontSize: 26,
      color: "#f05a28", lineHeight: 1,
    },
    dietLabel: {
      fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
      color: "#666", marginTop: 4,
    },
    progressLabel: {
      display: "flex", justifyContent: "space-between",
      fontSize: 11, letterSpacing: 2, textTransform: "uppercase",
      color: "#666", marginBottom: 8,
    },
    track: {
      height: 6, background: "#2a2a2a", borderRadius: 3,
      overflow: "hidden", marginBottom: 12,
    },
    fill: {
      height: "100%",
      background: "linear-gradient(90deg, #f05a28, #e8c44a)",
      borderRadius: 3,
      width: `${pct}%`,
      transition: "width 0.4s ease",
    },
    dotsRow: { display: "flex", justifyContent: "space-between", marginBottom: 24 },
    tabsRow: { display: "flex", gap: 6, marginBottom: 24, flexWrap: "wrap" },
    phaseBadge: {
      display: "inline-block", fontSize: 10, letterSpacing: 3,
      textTransform: "uppercase", padding: "4px 10px", borderRadius: 3,
      background: phaseBg, color: phaseColor, border: `1px solid ${phaseColor}`,
      marginBottom: 12,
    },
    notesBox: {
      background: "#1c1c1c", border: "1px solid #2a2a2a",
      borderRadius: 8, padding: "14px 18px", marginBottom: 24,
    },
    notesTitle: {
      fontFamily: "'Bebas Neue', sans-serif", fontSize: 18,
      letterSpacing: 1, color: phaseColor, marginBottom: 6,
    },
    daysGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
      gap: 12,
    },
    card: (done, isRest) => ({
      background: "#1c1c1c",
      border: `1px solid ${done ? "#4caf7d" : isRest ? "#1c1c1c" : "#2a2a2a"}`,
      borderRadius: 8,
      opacity: isRest ? 0.5 : 1,
      transition: "border-color 0.2s",
    }),
    cardHeader: {
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "12px 14px", borderBottom: "1px solid #2a2a2a",
    },
    dayName: { fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: 1 },
    exRow: {
      display: "flex", alignItems: "center", gap: 10,
      padding: "7px 0",
    },
    exName: { flex: 1, color: "#f0ede8", fontSize: 13 },
    exSets: { fontSize: 11, color: "#666", whiteSpace: "nowrap" },
    savingDot: {
      position: "fixed", top: 12, right: 16, fontSize: 10,
      letterSpacing: 2, textTransform: "uppercase", color: "#f05a28",
    },
    footer: {
      textAlign: "center", fontSize: 11, color: "#444",
      letterSpacing: 2, textTransform: "uppercase", marginTop: 48,
    },
  };

  // ─── RENDER ──────────────────────────────────────────────────────────────

  return (
    <div style={S.app}>
      {saving && <div style={S.savingDot}>saving…</div>}

      {/* Header */}
      <div style={S.eyebrow}>9-Week Transformation Plan</div>
      <h1 style={S.h1}>BUILD &amp; <span style={{ color: "#f05a28" }}>SHRED</span></h1>

      <div style={S.statsRow}>
        {[
          ["180", "Start Weight (lbs)"],
          ['32"', "Waist"],
          ["5'10\"", "Height"],
          ["MID-JUNE", "Goal Date"],
        ].map(([v, l]) => (
          <div key={l} style={S.statBox}>
            <div style={S.statVal}>{v}</div>
            <div style={S.statLabel}>{l}</div>
          </div>
        ))}
      </div>

      <hr style={S.divider} />

      {/* Diet */}
      <div style={S.dietPanel}>
        <div style={S.dietTitle}>⚡ Daily Nutrition Targets</div>
        <div style={S.dietGrid}>
          {[
            ["2,100",  "Calories"],
            ["170g",   "Protein"],
            ["1–1.5",  "lbs lost / week"],
          ].map(([v, l]) => (
            <div key={l} style={S.dietItem}>
              <div style={S.dietVal}>{v}</div>
              <div style={S.dietLabel}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Progress bar */}
      <div style={S.progressLabel}>
        <span>Overall Progress</span>
        <span>{pct}% — {doneDays} / {totalActive} active days</span>
      </div>
      <div style={S.track}><div style={S.fill} /></div>

      {/* Week dots */}
      <div style={S.dotsRow}>
        {Array(9).fill(0).map((_, i) => {
          const isDone = st.days[i].filter((d, di) => d && di < 5).length >= 5;
          const isCur  = i === w;
          return (
            <div
              key={i}
              onClick={() => setWeek(i)}
              title={`Week ${i + 1}`}
              style={{
                width: 10, height: 10, borderRadius: "50%", cursor: "pointer",
                background: isDone ? "#4caf7d" : isCur ? "#f05a28" : "#2a2a2a",
                border: isCur ? "2px solid #f05a28" : "2px solid transparent",
                transition: "background 0.2s",
              }}
            />
          );
        })}
      </div>

      {/* Week tabs */}
      <div style={S.tabsRow}>
        {Array(9).fill(0).map((_, i) => {
          const isActive   = i === w;
          const isComplete = st.days[i].filter((d, di) => d && di < 5).length >= 5;
          return (
            <button
              key={i}
              onClick={() => setWeek(i)}
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: 15, letterSpacing: 1,
                padding: "6px 12px", borderRadius: 4, cursor: "pointer",
                border: isActive ? "1px solid #f05a28" : "1px solid #2a2a2a",
                background: isActive ? "#f05a28" : isComplete ? "#1e3a1e" : "#1c1c1c",
                color: isActive ? "#fff" : isComplete ? "#4caf7d" : "#888",
                transition: "all 0.15s",
              }}
            >
              W{i + 1}
            </button>
          );
        })}
      </div>

      {/* Phase badge */}
      <div style={S.phaseBadge}>{wMeta.phaseLabel}</div>

      {/* Week notes */}
      <div style={S.notesBox}>
        <div style={S.notesTitle}>Week {w + 1} Focus</div>
        <ul style={{ color: "#999", lineHeight: 1.8, paddingLeft: 18, fontSize: 13, margin: 0 }}>
          {wMeta.notes.map((n, i) => <li key={i}>{n}</li>)}
        </ul>
      </div>

      {/* Day cards */}
      <div style={S.daysGrid}>
        {DAYS.map((day, di) => {
          const isDone = st.days[w][di];
          const isRest = day.type === "rest";
          return (
            <div key={di} style={S.card(isDone, isRest)}>
              {/* Card header */}
              <div style={S.cardHeader}>
                <div>
                  <div style={S.dayName}>{day.name}</div>
                  <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: "#666", marginTop: 2 }}>
                    {day.label}
                  </div>
                </div>
                {!isRest && (
                  <button
                    onClick={() => toggleDay(w, di)}
                    style={{
                      width: 30, height: 30, borderRadius: "50%", cursor: "pointer",
                      border: `2px solid ${isDone ? "#4caf7d" : "#444"}`,
                      background: isDone ? "#4caf7d" : "transparent",
                      color: isDone ? "#fff" : "#444",
                      fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.2s",
                    }}
                    title="Mark day complete"
                  >
                    {isDone ? "✓" : ""}
                  </button>
                )}
              </div>

              {/* Lift exercises */}
              {day.type === "lift" && (
                <div style={{ padding: "10px 14px 14px" }}>
                  {day.exercises.map((ex, ei) => (
                    <div
                      key={ei}
                      style={{
                        ...S.exRow,
                        borderBottom: ei < day.exercises.length - 1 ? "1px solid #222" : "none",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={st.exercises[w][di][ei] || false}
                        onChange={() => toggleEx(w, di, ei)}
                        style={{ width: 16, height: 16, cursor: "pointer", flexShrink: 0 }}
                      />
                      <span style={{
                        ...S.exName,
                        textDecoration: st.exercises[w][di][ei] ? "line-through" : "none",
                        color: st.exercises[w][di][ei] ? "#555" : "#f0ede8",
                      }}>
                        {ex}
                      </span>
                      <span style={S.exSets}>{day.sets[ei]}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Cardio */}
              {day.type === "cardio" && (
                <div style={{ padding: "10px 14px 14px" }}>
                  {[
                    ["Ride Type",   wMeta.peloton.duration],
                    ["Effort",      wMeta.peloton.effort],
                    ["Heart Rate",  wMeta.peloton.heartRate],
                  ].map(([label, val]) => (
                    <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", fontSize: 12.5 }}>
                      <span style={{ color: "#666" }}>{label}</span>
                      <span style={{ color: "#4ab8f0", fontWeight: 500 }}>{val}</span>
                    </div>
                  ))}
                  <button
                    onClick={() => toggleDay(w, di)}
                    style={{
                      marginTop: 10, width: "100%", padding: "7px 0",
                      borderRadius: 4, cursor: "pointer", fontSize: 11,
                      letterSpacing: 2, textTransform: "uppercase",
                      border: `1px solid ${isDone ? "#4caf7d" : "#333"}`,
                      background: isDone ? "#1e3a1e" : "#111",
                      color: isDone ? "#4caf7d" : "#666",
                      transition: "all 0.2s",
                    }}
                  >
                    {st.days[w][di] ? "✓ Ride Done" : "Mark Ride Done"}
                  </button>
                </div>
              )}

              {/* Rest */}
              {isRest && (
                <div style={{ padding: "12px 14px", fontSize: 12, color: "#444", fontStyle: "italic" }}>
                  Recover, sleep well, hit your protein.
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={S.footer}>Track daily · Stay consistent · Mid-June goal 💪</div>
    </div>
  );
}
