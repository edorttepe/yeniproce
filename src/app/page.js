"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, LineChart, Line } from "recharts";

const PROFILE = { calories: 1810, protein: 180, fat: 90, carbs: 45, goal: "Lose 2kg in 1 month" };
const C = {
  sand: "#F5EFE0", cream: "#FBF7EE", terra: "#C0603A", terraLt: "#F0D5C8",
  sea: "#1B6B8A", seaLt: "#D0E9F2", olive: "#6B7A3A", oliveLt: "#E4EAC8",
  stone: "#8A7F72", ink: "#2C2416", warn: "#B85C00", warnLt: "#FDF5E8",
  border: "#E5DDD0", bg: "#EDE8DC",
};
const todayKey = () => new Date().toISOString().slice(0, 10);
const fmt = n => Math.round(n || 0);
const pct = (v, max) => Math.min(100, Math.round(((v || 0) / max) * 100));

function Card({ children, style = {} }) {
  return <div style={{ background: C.cream, border: `1px solid ${C.border}`, borderRadius: 20, padding: 16, boxShadow: "0 2px 10px rgba(44,36,22,.05)", ...style }}>{children}</div>;
}
function Btn({ children, onClick, disabled, style = {}, bg = C.terra }) {
  return <button onClick={onClick} disabled={disabled} style={{ background: disabled ? "#ccc" : `linear-gradient(135deg,${bg},${bg}cc)`, color: "#fff", border: "none", borderRadius: 14, padding: "13px 20px", fontSize: 14, fontWeight: 700, width: "100%", boxShadow: disabled ? "none" : "0 4px 14px rgba(0,0,0,.15)", ...style }}>{children}</button>;
}
function SecTitle({ children }) {
  return <div style={{ fontSize: 10, color: C.stone, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>{children}</div>;
}
function MacroBar({ value, max, color, height = 7 }) {
  return <div style={{ height, background: C.bg, borderRadius: 99, overflow: "hidden" }}><div style={{ width: `${pct(value, max)}%`, height: "100%", background: color, borderRadius: 99, transition: "width .4s" }} /></div>;
}
function Ring({ eaten, goal }) {
  const r = 54, circ = 2 * Math.PI * r, filled = Math.min(1, (eaten || 0) / goal);
  return (
    <svg width={124} height={124} style={{ transform: "rotate(-90deg)" }}>
      <defs><linearGradient id="rg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor={C.terra} /><stop offset="100%" stopColor="#E07A55" /></linearGradient></defs>
      <circle cx={62} cy={62} r={r} fill="none" stroke={C.bg} strokeWidth={10} />
      <circle cx={62} cy={62} r={r} fill="none" stroke="url(#rg)" strokeWidth={10} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - filled)} style={{ transition: "stroke-dashoffset .6s ease" }} />
    </svg>
  );
}

function Dashboard({ log, onAddMeal }) {
  const meals = (log[todayKey()] || {}).meals || [];
  const eaten = meals.reduce((s, m) => s + (m.calories || 0), 0);
  const prot = meals.reduce((s, m) => s + (m.protein || 0), 0);
  const fat = meals.reduce((s, m) => s + (m.fat || 0), 0);
  const carbs = meals.reduce((s, m) => s + (m.carbs || 0), 0);
  const fiber = meals.reduce((s, m) => s + (m.fiber || 0), 0);
  const netCarbs = Math.max(0, carbs - fiber);
  const left = PROFILE.calories - eaten;
  const isOver = eaten > PROFILE.calories;

  return (
    <div style={{ padding: "0 16px 120px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 0 12px" }}>
        <div>
          <div style={{ fontSize: 11, color: C.stone, fontWeight: 600 }}>{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }).toUpperCase()}</div>
          <div style={{ fontFamily: "Georgia,serif", fontSize: 21, fontWeight: 700, marginTop: 2 }}>{eaten === 0 ? "Fresh start 🌅" : isOver ? "Watch out ⚠️" : "On track 💪"}</div>
        </div>
        <div style={{ background: C.terraLt, color: C.terra, borderRadius: 20, padding: "3px 10px", fontSize: 10, fontWeight: 700 }}>🎯 {PROFILE.goal}</div>
      </div>

      <Card style={{ marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ position: "relative", flexShrink: 0 }}>
            <Ring eaten={eaten} goal={PROFILE.calories} />
            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", textAlign: "center" }}>
              <div style={{ fontFamily: "Georgia,serif", fontSize: 22, fontWeight: 700, lineHeight: 1 }}>{fmt(eaten)}</div>
              <div style={{ fontSize: 9, color: C.stone, fontWeight: 600, marginTop: 2 }}>kcal eaten</div>
              <div style={{ fontSize: 10, color: isOver ? "#C03A3A" : C.terra, fontWeight: 700, marginTop: 3 }}>{isOver ? `${fmt(eaten - PROFILE.calories)} over` : `${fmt(left)} left`}</div>
            </div>
          </div>
          <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
            {[{ label: "Target", val: PROFILE.calories, color: C.ink }, { label: "Eaten", val: fmt(eaten), color: C.terra }, { label: "Remaining", val: fmt(Math.max(0, left)), color: C.sea }, { label: "Meals", val: meals.length, color: C.olive }].map(s => (
              <div key={s.label} style={{ background: C.sand, borderRadius: 11, padding: "9px 8px", textAlign: "center" }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: s.color }}>{s.val}</div>
                <div style={{ fontSize: 8, color: C.stone, fontWeight: 600, textTransform: "uppercase", marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card style={{ marginBottom: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <SecTitle>Macros Today</SecTitle>
          <div style={{ background: C.oliveLt, color: C.olive, borderRadius: 20, padding: "2px 10px", fontSize: 10, fontWeight: 700 }}>Net carbs: {fmt(netCarbs)}g</div>
        </div>
        <div style={{ background: C.oliveLt, border: `1.5px solid #C8D898`, borderRadius: 13, padding: "11px 13px", marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}>
            <span style={{ fontSize: 13, fontWeight: 800, color: "#4A5A1A" }}>🥦 Carbs</span>
            <span style={{ fontSize: 12, color: C.olive, fontWeight: 700 }}><span style={{ color: C.ink, fontSize: 15, fontWeight: 800 }}>{fmt(netCarbs)}g</span> net / {PROFILE.carbs}g</span>
          </div>
          <MacroBar value={netCarbs} max={PROFILE.carbs} color={`linear-gradient(90deg,${C.olive},#8AA050)`} height={9} />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, fontSize: 10 }}>
            <span style={{ color: C.olive, fontWeight: 600 }}>{fmt(fiber)}g fiber · {fmt(carbs)}g total</span>
            <span style={{ background: "#C8D898", color: "#3A4A1A", borderRadius: 20, padding: "1px 8px", fontWeight: 700 }}>{fmt(PROFILE.carbs - netCarbs)}g remaining</span>
          </div>
        </div>
        {[{ label: "🥩 Protein", val: prot, max: PROFILE.protein, color: `linear-gradient(90deg,${C.terra},#E07A55)` }, { label: "🥑 Fat", val: fat, max: PROFILE.fat, color: `linear-gradient(90deg,${C.sea},#2A8AAD)` }].map(m => (
          <div key={m.label} style={{ marginBottom: 9 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ fontSize: 12, fontWeight: 700 }}>{m.label}</span>
              <span style={{ fontSize: 10, color: C.stone }}><span style={{ color: C.ink, fontWeight: 700 }}>{fmt(m.val)}g</span> / {m.max}g</span>
            </div>
            <MacroBar value={m.val} max={m.max} color={m.color} />
          </div>
        ))}
      </Card>

      <Card style={{ marginBottom: 10 }}>
        <SecTitle>Today's Meals</SecTitle>
        {meals.length === 0 ? (
          <div style={{ textAlign: "center", padding: "20px 0", color: C.stone }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🍽️</div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Nothing logged yet</div>
            <div style={{ fontSize: 11, marginTop: 4 }}>Tap the button below to log your first meal</div>
          </div>
        ) : meals.map((m, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: i < meals.length - 1 ? `1px solid ${C.border}` : "none" }}>
            <div style={{ fontSize: 24, width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", background: C.sand, borderRadius: 9 }}>{m.emoji || "🍽️"}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 700 }}>{m.name}</div>
              <div style={{ fontSize: 10, color: C.stone, marginTop: 1 }}>{m.time} · P:{fmt(m.protein)}g F:{fmt(m.fat)}g C:{fmt(m.carbs)}g</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: "Georgia,serif", fontSize: 15, fontWeight: 700, color: C.terra }}>{fmt(m.calories)}</div>
              <div style={{ fontSize: 9, color: C.stone }}>kcal</div>
            </div>
          </div>
        ))}
      </Card>

      <div style={{ position: "fixed", bottom: 88, left: "50%", transform: "translateX(-50%)", zIndex: 20, width: "calc(100% - 32px)", maxWidth: 398 }}>
        <Btn onClick={onAddMeal}>📷 &nbsp;Log a Meal</Btn>
      </div>
    </div>
  );
}

function LogMeal({ onSave, onBack }) {
  const [step, setStep] = useState("capture");
  const [imgData, setImgData] = useState(null);
  const [mediaType, setMediaType] = useState("image/jpeg");
  const [result, setResult] = useState(null);
  const [answers, setAnswers] = useState({});
  const [hunger, setHunger] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("");
  const fileRef = useRef();

  const resizeImage = (dataUrl, mt) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const MAX = 1024;
      let { width, height } = img;
      if (width > MAX || height > MAX) {
        if (width > height) { height = Math.round(height * MAX / width); width = MAX; }
        else { width = Math.round(width * MAX / height); height = MAX; }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width; canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.src = dataUrl;
  });

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError(null);
    setStatus("Processing photo...");
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const resized = await resizeImage(ev.target.result, file.type);
      const base64 = resized.split(",")[1];
      setImgData(base64);
      setMediaType("image/jpeg");
      setStep("analyzing");
      setStatus("AI is analysing your meal...");
      try {
        setLoading(true);
        const res = await fetch("/api/analyse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64, mediaType: "image/jpeg" }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        if (!data.identified) { setError("Couldn't identify food. Try better lighting or move closer."); setStep("capture"); return; }
        setResult(data);
        setStep(data.questions?.length > 0 ? "questions" : "confirm");
      } catch (err) {
        setError("Analysis failed: " + err.message);
        setStep("capture");
      } finally {
        setLoading(false);
        setStatus("");
      }
    };
    reader.readAsDataURL(file);
  };

  const refine = async () => {
    setStep("analyzing");
    setLoading(true);
    try {
      const answerText = result.questions.map((q, i) => `Q: ${q}\nA: ${answers[i] || "not specified"}`).join("\n");
      const res = await fetch("/api/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: imgData, mediaType, answers: answerText }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(prev => ({ ...prev, ...data }));
      setStep("confirm");
    } catch (err) {
      setError("Refinement failed: " + err.message);
      setStep("confirm");
    } finally { setLoading(false); }
  };

  const save = () => {
    onSave({
      name: (result.foods || []).map(f => f.name).join(", ") || "Meal",
      emoji: result.foods?.[0]?.emoji || "🍽️",
      calories: result.totalCalories || 0,
      protein: result.totalProtein || 0,
      fat: result.totalFat || 0,
      carbs: result.totalCarbs || 0,
      fiber: result.totalFiber || 0,
      hunger,
      time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
    });
    onBack();
  };

  const netCarbs = result ? Math.max(0, (result.totalCarbs || 0) - (result.totalFiber || 0)) : 0;

  return (
    <div style={{ padding: "0 16px 40px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 0 14px", borderBottom: `1px solid ${C.border}` }}>
        <button onClick={step === "capture" ? onBack : () => { setStep("capture"); setResult(null); setError(null); }} style={{ background: "none", border: "none", fontSize: 20, color: C.stone }}>←</button>
        <div style={{ fontFamily: "Georgia,serif", fontSize: 18, fontWeight: 700 }}>Log a Meal</div>
      </div>

      {step === "capture" && (
        <>
          <div onClick={() => { setError(null); fileRef.current?.click(); }}
            style={{ margin: "14px 0", background: C.cream, border: `2px dashed ${C.border}`, borderRadius: 20, height: 200, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, cursor: "pointer" }}>
            <div style={{ fontSize: 52 }}>📷</div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>Take or upload a photo</div>
            <div style={{ fontSize: 11, color: C.stone }}>AI identifies food & calculates calories</div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={handleFile} style={{ display: "none" }} />
          {error && <div style={{ background: C.warnLt, border: `1px solid #E8C080`, borderLeft: `3px solid ${C.warn}`, borderRadius: 12, padding: "12px 14px", fontSize: 12, color: "#7A3800", marginBottom: 10, lineHeight: 1.6 }}>⚠️ {error}</div>}
          <div style={{ background: C.sand, borderRadius: 12, padding: "12px 14px", fontSize: 11, color: C.stone, lineHeight: 1.6 }}>
            <strong style={{ color: C.ink }}>Tips for best results:</strong> Good lighting · food fills the frame · clear photo
          </div>
        </>
      )}

      {step === "analyzing" && (
        <div style={{ textAlign: "center", padding: "50px 20px" }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>🔍</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: C.sea }}>Analysing your meal…</div>
          <div style={{ fontSize: 12, color: C.stone, marginTop: 8 }}>{status || "Identifying foods & calculating macros"}</div>
          <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 20 }}>
            {[0,1,2].map(i => <div key={i} style={{ width: 9, height: 9, borderRadius: "50%", background: C.sea, animation: `pulse 1.2s ${i*.3}s infinite` }} />)}
          </div>
          <style>{`@keyframes pulse{0%,100%{opacity:.2}50%{opacity:1}}`}</style>
        </div>
      )}

      {step === "questions" && result?.questions?.length > 0 && (
        <>
          <Card style={{ marginTop: 14, marginBottom: 10, borderLeft: `3px solid ${C.sea}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
              <div style={{ width: 7, height: 7, background: C.sea, borderRadius: "50%" }} />
              <span style={{ fontSize: 11, color: C.sea, fontWeight: 700 }}>Quick questions for accuracy</span>
            </div>
            {result.questions.map((q, qi) => (
              <div key={qi} style={{ marginBottom: qi < result.questions.length - 1 ? 14 : 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>{q}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {(result.questionOptions?.[qi] || []).map(opt => (
                    <button key={opt} onClick={() => setAnswers(a => ({ ...a, [qi]: opt }))}
                      style={{ background: answers[qi] === opt ? C.seaLt : C.sand, border: `1.5px solid ${answers[qi] === opt ? C.sea : C.border}`, borderRadius: 20, padding: "7px 14px", fontSize: 12, fontWeight: 700, color: answers[qi] === opt ? C.sea : C.stone }}>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </Card>
          <Btn onClick={refine}>Get Accurate Estimate →</Btn>
        </>
      )}

      {step === "confirm" && result && (
        <>
          {result.carbWarning && (
            <div style={{ background: C.warnLt, border: `1px solid #E8C080`, borderLeft: `3px solid ${C.warn}`, borderRadius: 12, padding: "10px 12px", fontSize: 11, color: "#7A3800", margin: "14px 0 10px", lineHeight: 1.5 }}>
              ⚠️ {result.carbWarningMsg || "High-carb meal — may exceed your daily carb limit."}
            </div>
          )}
          <Card style={{ marginTop: result.carbWarning ? 0 : 14, marginBottom: 10 }}>
            <SecTitle>Detected Foods</SecTitle>
            {(result.foods || []).map((f, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: i < result.foods.length - 1 ? `1px solid ${C.border}` : "none" }}>
                <span style={{ fontSize: 22 }}>{f.emoji}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700 }}>{f.name}{f.highCarb && <span style={{ fontSize: 9, background: C.terraLt, color: C.terra, borderRadius: 3, padding: "1px 5px", fontWeight: 700, marginLeft: 5 }}>HIGH CARB</span>}</div>
                  <div style={{ fontSize: 10, color: C.stone, marginTop: 1 }}>{f.portionDesc}</div>
                </div>
                <div style={{ fontFamily: "Georgia,serif", fontSize: 14, fontWeight: 700, color: C.terra }}>{fmt(f.calories)} kcal</div>
              </div>
            ))}
          </Card>
          <Card style={{ marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-around" }}>
              {[{ l: "Calories", v: fmt(result.totalCalories), c: C.terra }, { l: "Protein", v: `${fmt(result.totalProtein)}g`, c: C.terra }, { l: "Fat", v: `${fmt(result.totalFat)}g`, c: C.sea }, { l: "Net carbs", v: `${fmt(netCarbs)}g`, c: C.olive }].map(s => (
                <div key={s.l} style={{ textAlign: "center" }}>
                  <div style={{ fontFamily: "Georgia,serif", fontSize: 16, fontWeight: 700, color: s.c }}>{s.v}</div>
                  <div style={{ fontSize: 9, color: C.stone, fontWeight: 600, textTransform: "uppercase", marginTop: 2 }}>{s.l}</div>
                </div>
              ))}
            </div>
          </Card>
          <Card style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 10 }}>How full did this make you?</div>
            <div style={{ display: "flex", gap: 5 }}>
              {[["😫","Still\nhungry"],["😐","A bit\nfull"],["😊","Just\nright"],["😮","Very\nfull"],["🥵","Too\nfull"]].map(([e, l], i) => (
                <button key={i} onClick={() => setHunger(i)} style={{ flex: 1, background: hunger === i ? C.terraLt : C.sand, border: `1.5px solid ${hunger === i ? C.terra : C.border}`, borderRadius: 10, padding: "7px 3px", textAlign: "center" }}>
                  <div style={{ fontSize: 18 }}>{e}</div>
                  <div style={{ fontSize: 7, color: hunger === i ? C.terra : C.stone, fontWeight: 600, marginTop: 2, whiteSpace: "pre-line", lineHeight: 1.2 }}>{l}</div>
                </button>
              ))}
            </div>
          </Card>
          <Btn onClick={save}>✓ Save Meal</Btn>
        </>
      )}
    </div>
  );
}

function Progress({ log, onSaveWeight }) {
  const [activeChart, setActiveChart] = useState("calories");
  const [weightVal, setWeightVal] = useState("");
  const [saved, setSaved] = useState(false);

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const entry = log[key] || {};
    const meals = entry.meals || [];
    const cal = meals.reduce((s, m) => s + (m.calories || 0), 0);
    const carbs = meals.reduce((s, m) => s + Math.max(0, (m.carbs || 0) - (m.fiber || 0)), 0);
    days.push({ day: d.toLocaleDateString("en-GB", { weekday: "short" }), calories: cal || null, carbs: carbs || null, weight: entry.weight || null });
  }

  const weightDays = days.filter(d => d.weight);
  const logged = days.filter(d => d.calories > 0).length;
  const avgCal = logged > 0 ? Math.round(days.filter(d => d.calories).reduce((s, d) => s + d.calories, 0) / logged) : 0;
  const underDays = days.filter(d => d.calories > 0 && d.calories <= PROFILE.calories).length;

  const saveWeight = async () => {
    const w = parseFloat(weightVal);
    if (!w || w < 30 || w > 300) return;
    await onSaveWeight(w);
    setSaved(true); setWeightVal("");
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ padding: "0 16px 120px" }}>
      <div style={{ padding: "16px 0 14px" }}>
        <div style={{ fontFamily: "Georgia,serif", fontSize: 22, fontWeight: 700 }}>Progress</div>
        <div style={{ fontSize: 12, color: C.stone, marginTop: 3 }}>Last 7 days</div>
      </div>

      <Card style={{ marginBottom: 10 }}>
        <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
          {[["calories","Calories"],["carbs","Net Carbs"],["weight","Weight"]].map(([k,l]) => (
            <button key={k} onClick={() => setActiveChart(k)} style={{ padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: activeChart === k ? C.terra : C.sand, color: activeChart === k ? "#fff" : C.stone, border: `1px solid ${activeChart === k ? C.terra : C.border}` }}>{l}</button>
          ))}
        </div>
        {activeChart === "calories" && <>
          <SecTitle>Daily Calories vs 1,810 kcal target</SecTitle>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={days} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: C.stone }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 9, fill: C.stone }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: C.cream, border: `1px solid ${C.border}`, borderRadius: 10, fontSize: 11 }} />
              <ReferenceLine y={PROFILE.calories} stroke={C.terra} strokeDasharray="4 3" strokeWidth={1.5} />
              <Bar dataKey="calories" name="Calories" radius={[5,5,0,0]} fill={C.sea} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </>}
        {activeChart === "carbs" && <>
          <SecTitle>Net Carbs vs 45g target</SecTitle>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={days} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: C.stone }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 9, fill: C.stone }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: C.cream, border: `1px solid ${C.border}`, borderRadius: 10, fontSize: 11 }} />
              <ReferenceLine y={PROFILE.carbs} stroke={C.olive} strokeDasharray="4 3" strokeWidth={1.5} />
              <Bar dataKey="carbs" name="Net Carbs (g)" radius={[5,5,0,0]} fill={C.olive} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </>}
        {activeChart === "weight" && <>
          <SecTitle>Weight trend (kg)</SecTitle>
          {weightDays.length < 2 ? (
            <div style={{ textAlign: "center", padding: "24px 0", color: C.stone }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>⚖️</div>
              <div style={{ fontSize: 12, fontWeight: 600 }}>Log your weight below — need 2+ entries</div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={weightDays} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: C.stone }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: C.stone }} axisLine={false} tickLine={false} domain={["auto","auto"]} />
                <Tooltip contentStyle={{ background: C.cream, border: `1px solid ${C.border}`, borderRadius: 10, fontSize: 11 }} />
                <Line type="monotone" dataKey="weight" name="Weight (kg)" stroke={C.sea} strokeWidth={2.5} dot={{ fill: C.sea, r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </>}
      </Card>

      <Card style={{ marginBottom: 10 }}>
        <SecTitle>Log Today's Weight</SecTitle>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input type="number" value={weightVal} onChange={e => setWeightVal(e.target.value)} placeholder="e.g. 67.2" step="0.1"
            style={{ flex: 1, padding: "11px 14px", borderRadius: 12, border: `1.5px solid ${C.border}`, fontSize: 15, fontWeight: 700, background: C.sand, color: C.ink, outline: "none" }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: C.stone }}>kg</span>
          <button onClick={saveWeight} style={{ background: C.sea, color: "#fff", border: "none", borderRadius: 12, padding: "11px 18px", fontSize: 13, fontWeight: 700 }}>
            {saved ? "✓ Saved!" : "Save"}
          </button>
        </div>
      </Card>

      <Card>
        <SecTitle>This Week</SecTitle>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          {[{ v: `${logged}/7`, l: "Days logged", c: C.sea }, { v: avgCal || "—", l: "Avg kcal", c: C.terra }, { v: `${underDays}/${logged || 1}`, l: "Under target", c: C.olive }].map(s => (
            <div key={s.l} style={{ background: C.sand, borderRadius: 12, padding: "11px 8px", textAlign: "center" }}>
              <div style={{ fontFamily: "Georgia,serif", fontSize: 18, fontWeight: 700, color: s.c }}>{s.v}</div>
              <div style={{ fontSize: 9, color: C.stone, fontWeight: 600, textTransform: "uppercase", marginTop: 3 }}>{s.l}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("dashboard");
  const [log, setLog] = useState({});

  useEffect(() => {
    const saved = localStorage.getItem("caloriai_log");
    if (saved) { try { setLog(JSON.parse(saved)); } catch (_) {} }
  }, []);

  const persist = useCallback((newLog) => {
    setLog(newLog);
    localStorage.setItem("caloriai_log", JSON.stringify(newLog));
  }, []);

  const saveMeal = useCallback((meal) => {
    const key = todayKey();
    const entry = { ...(log[key] || { meals: [] }), meals: [...(log[key]?.meals || []), meal] };
    persist({ ...log, [key]: entry });
  }, [log, persist]);

  const saveWeight = useCallback((weight) => {
    const key = todayKey();
    const entry = { ...(log[key] || { meals: [] }), weight };
    persist({ ...log, [key]: entry });
  }, [log, persist]);

  return (
    <div style={{ maxWidth: 430, margin: "0 auto", minHeight: "100vh", background: C.sand, position: "relative" }}>
      {screen !== "log" && (
        <div style={{ position: "sticky", top: 0, zIndex: 30, background: C.cream, borderBottom: `1px solid ${C.border}`, padding: "12px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: "Georgia,serif", fontSize: 18, fontWeight: 700, color: C.terra }}>CalorAI 🌊</div>
          <div style={{ fontSize: 11, color: C.stone, fontWeight: 600 }}>{new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</div>
        </div>
      )}
      {screen === "dashboard" && <Dashboard log={log} onAddMeal={() => setScreen("log")} />}
      {screen === "log" && <LogMeal onSave={saveMeal} onBack={() => setScreen("dashboard")} />}
      {screen === "progress" && <Progress log={log} onSaveWeight={saveWeight} />}
      {screen !== "log" && (
        <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, background: C.cream, borderTop: `1px solid ${C.border}`, display: "flex", justifyContent: "space-around", alignItems: "center", padding: "10px 0 18px", zIndex: 30 }}>
          {[["🏠","Home","dashboard"],["📷","Log","log"],["📈","Progress","progress"]].map(([icon, label, id]) => (
            <button key={id} onClick={() => setScreen(id)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, background: "none", border: "none", opacity: screen === id ? 1 : .35 }}>
              <span style={{ fontSize: 22 }}>{icon}</span>
              <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: .5, color: screen === id ? C.terra : C.stone }}>{label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
