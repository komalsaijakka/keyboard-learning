import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ClipboardEvent, type ReactNode } from "react";
import { ArrowLeft, CheckCircle2, Clock3, Keyboard, RotateCcw, Target, Zap } from "lucide-react";
import { calculateMetrics, getFinger, type KeystrokeRecord, type TypingMetrics } from "./typingEngine";
import {
  saveTypingSession,
  getTypingPerformanceReview,
  type TypingPerformanceReview,
} from "../../services/auth";

import englishWords from "./data/englishWords";

function generateRandomWords(count: number): string {
  const words: string[] = [];

  for (let i = 0; i < count; i++) {
    const randomIndex = Math.floor(Math.random() * englishWords.length);
    words.push(englishWords[randomIndex]);
  }

  return words.join(" ");
}

type KeyStat = {
  key: string;
  total_attempts: number;
  correct_attempts: number;
  errors: number;
};

function buildKeyPerformance(
  events: KeystrokeRecord[]
): KeyStat[] {
  const stats = new Map<string, KeyStat>();

  events.forEach((event) => {
    const key = event.expected.toUpperCase();

    if (!/^[A-Z]$/.test(key)) return;

    const current = stats.get(key) ?? {
      key,
      total_attempts: 0,
      correct_attempts: 0,
      errors: 0,
    };

    current.total_attempts += 1;

    if (event.correct) {
      current.correct_attempts += 1;
    } else {
      current.errors += 1;
    }

    stats.set(key, current);
  });

  return Array.from(stats.values());
}

const WORD_COUNT = 5000;
const WORDS_PER_LINE = 10;
const VISIBLE_LINES = 3;
const DURATIONS = [{label:"15 sec",seconds:15},{label:"30 sec",seconds:30},{label:"1 min",seconds:60},{label:"5 min",seconds:300},{label:"10 min",seconds:600}];
const ROWS = ["QWERTYUIOP","ASDFGHJKL","ZXCVBNM"];

export default function TypingWorkspace({onBack}:{onBack?:()=>void}) {
  const [duration,setDuration] = useState(60);
  const [targetText, setTargetText] = useState(() => generateRandomWords(WORD_COUNT));
  const targetRef = useRef(targetText);
  const [typed,setTyped] = useState("");
  const [running,setRunning] = useState(false);
  const [completed,setCompleted] = useState(false);
  const [metrics,setMetrics] = useState(()=>calculateMetrics(targetText,"",0,60));
  const [hintMode,setHintMode] = useState(true);
  const [showKeyboard,setShowKeyboard] = useState(true);
  const [lastKey,setLastKey] = useState("");
  const [report,setReport] = useState<TypingMetrics|null>(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [aiReview, setAiReview] = useState<TypingPerformanceReview | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [detailedReview, setDetailedReview] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const typedRef = useRef("");
  const startRef = useRef<number|null>(null);
  const lastKeyRef = useRef<number|null>(null);
  const eventsRef = useRef<KeystrokeRecord[]>([]);
  const runningRef = useRef(false);
  const rows = useMemo(()=>ROWS.map(r=>r.split("")),[]);
  const next = targetText[typed.length] ?? "";

  const words = targetText.split(" ");

  const currentWordIndex = typed.split(" ").length - 1;

  const firstVisibleWord =
    Math.floor(currentWordIndex / WORDS_PER_LINE) * WORDS_PER_LINE;

  const visibleWords = words.slice(
    firstVisibleWord,
    firstVisibleWord + WORDS_PER_LINE * VISIBLE_LINES
  );

  const visibleLines = Array.from(
  { length: VISIBLE_LINES },
  (_, lineIndex) => {
    const startWord = firstVisibleWord + lineIndex * WORDS_PER_LINE;

    const lineWords = words.slice(
      startWord,
      startWord + WORDS_PER_LINE
    );

    const startIndex =
      words.slice(0, startWord).join(" ").length +
      (startWord > 0 ? 1 : 0);

    return {
      text: lineWords.join(" "),
      startIndex,
    };
    }
  );

  const reset = useCallback((d = duration) => {
    const newTarget = generateRandomWords(WORD_COUNT);
    targetRef.current = newTarget;
    setTargetText(newTarget);
    typedRef.current = "";
    eventsRef.current = [];
    startRef.current = null;
    lastKeyRef.current = null;
    runningRef.current = false;

    setTyped("");
    setRunning(false);
    setCompleted(false);
    setReport(null);
    setLastKey("");

    setSaving(false);
    setSaveSuccess(false);
    setSaveError("");

    // Clear previous AI review
    setSessionId(null);
    setAiReview(null);
    setReviewLoading(false);
    setReviewError("");
    setDetailedReview(false);

    setMetrics(calculateMetrics(targetText, "", 0, d));
  }, [duration]);

  const finish = useCallback(() => {
    if (!runningRef.current) return;

    const elapsed = Math.min(
      Date.now() - (startRef.current ?? Date.now()),
      duration * 1000
    );

    const final = calculateMetrics(
      targetRef.current,
      typedRef.current,
      elapsed,
      duration
    );

    runningRef.current = false;

    setRunning(false);
    setCompleted(true);
    setMetrics(final);
    setReport(final);

    setSaving(true);
    setSaveSuccess(false);
    setSaveError("");

    saveTypingSession({
      duration_seconds: duration,
      gross_wpm: Number(final.grossWpm.toFixed(2)),
      net_wpm: Number(final.netWpm.toFixed(2)),
      accuracy: Number(final.accuracy.toFixed(2)),
      errors: final.errors,
      correct_chars: final.correctCharacters,
      total_chars: final.totalCharacters,
      key_performance: buildKeyPerformance(eventsRef.current),
    })
     .then(async (savedSession: { id: string }) => {
        setSaveSuccess(true);
        setSessionId(savedSession.id);
        setReviewLoading(true);
        setReviewError("");

        try {
          const review = await getTypingPerformanceReview(
            savedSession.id
          );
          setAiReview(review);
        } catch (error: unknown) {
          setReviewError(
            error instanceof Error
              ? error.message
              : "Could not generate your AI review."
          );
        } finally {
          setReviewLoading(false);
        }
      })
      .catch((error: unknown) => {
        setSaveError(
          error instanceof Error
            ? error.message
            : "Could not save your typing session."
        );
      })
      .finally(() => {
        setSaving(false);
      });
  }, [duration]);

  const begin = useCallback(()=>{
    reset(duration);
    const now=Date.now(); startRef.current=now; lastKeyRef.current=now; runningRef.current=true; setRunning(true);
    window.setTimeout(()=>inputRef.current?.focus(),0);
  },[duration,reset]);

  useEffect(()=>{
    if(!running) return;
    const id=window.setInterval(()=>{
      if(startRef.current===null) return;
      const elapsed=Date.now()-startRef.current;
      setMetrics(calculateMetrics(targetRef.current, typedRef.current, elapsed, duration));
      if (elapsed >= duration * 1000 || typedRef.current.length >= targetRef.current.length) finish();
    },120);
    return ()=>window.clearInterval(id);
  },[running,duration,finish]);

  function onKeyDown(e:KeyboardEvent<HTMLTextAreaElement>){
    if(e.ctrlKey||e.metaKey||e.altKey||e.nativeEvent.isComposing) return;
    if(["Tab","Escape","Enter"].includes(e.key)||e.key.startsWith("Arrow")) { if(e.key==="Enter")e.preventDefault(); return; }
    if(e.key==="Backspace"){
      e.preventDefault(); if(!runningRef.current)return;
      const value=typedRef.current.slice(0,-1); typedRef.current=value; setTyped(value); setLastKey("BACKSPACE"); return;
    }
    if(e.key.length!==1)return;
    e.preventDefault();
      if (!runningRef.current || typedRef.current.length >= targetRef.current.length) return;

      const now = Date.now();
      const expected = targetRef.current[typedRef.current.length];
    eventsRef.current.push({key:e.key,expected,correct:e.key===expected,timestamp:now,latencyMs:lastKeyRef.current===null?null:now-lastKeyRef.current});
    lastKeyRef.current=now;
    const value=typedRef.current+e.key; typedRef.current=value; setTyped(value); setLastKey(e.key.toUpperCase());
  }
  function onPaste(e:ClipboardEvent<HTMLTextAreaElement>){e.preventDefault();}

  return <div className="typing-page">
    <div className="typing-page-head">
      <div><div className="typing-eyebrow"><span/> PRACTICE STUDIO</div><h1>Find your typing rhythm.</h1><p>Focus on accuracy first. Speed will follow.</p></div>
      <button className="typing-back" onClick={onBack}><ArrowLeft size={15}/> Dashboard</button>
    </div>
    <div className="typing-toolbar">
      <div className="duration-picker" aria-label="Test duration">{DURATIONS.map(o=><button key={o.seconds} disabled={running} className={duration===o.seconds?"active":""} onClick={()=>{setDuration(o.seconds);reset(o.seconds);}}>{o.label}</button>)}</div>
      <div className="typing-options"><label><input type="checkbox" checked={hintMode} onChange={e=>setHintMode(e.target.checked)}/> Ghost hint</label><label><input type="checkbox" checked={showKeyboard} onChange={e=>setShowKeyboard(e.target.checked)}/> Keyboard</label></div>
    </div>
    <div className="typing-metrics">
      <Metric icon={<Zap size={17}/>} label="NET SPEED" value={metrics.netWpm.toFixed(0)} unit="WPM"/>
      <Metric icon={<Target size={17}/>} label="ACCURACY" value={`${metrics.accuracy.toFixed(1)}%`} unit=""/>
      <Metric icon={<Clock3 size={17}/>} label="TIME LEFT" value={Math.ceil(metrics.remainingSeconds).toString()} unit="SEC"/>
      <Metric icon={<CheckCircle2 size={17}/>} label="CORRECT" value={metrics.correctCharacters.toString()} unit="CHARS"/>
    </div>
    <section className="typing-card">
      <div className="typing-card-top"><div><span className="typing-card-label">RANDOM WORDS</span><span className="typing-card-sub"> · GENERAL ENGLISH</span></div><span className={`typing-status ${running?"live":completed?"done":""}`}>{running?"● LIVE SESSION":completed?"SESSION COMPLETE":"READY WHEN YOU ARE"}</span></div>
      <button className="passage-focus" onClick={()=>inputRef.current?.focus()} aria-label="Focus typing input"><span className="passage-text" aria-hidden="true">{visibleLines.map((line, lineIndex) => (
  <div className="typing-word-line" key={lineIndex}>
    {line.text.split("").map((ch, i) => {
      const globalIndex = line.startIndex + i;

      return (
        <span
          key={globalIndex}
          className={
            globalIndex < typed.length
              ? typed[globalIndex] === ch
                ? "char-correct"
                : "char-error"
              : globalIndex === typed.length
                ? "char-next"
                : "char-pending"
          }
        >
          {ch}
        </span>
      );
    })}
  </div>
))}
</span></button>
      <textarea ref={inputRef} className="typing-capture" aria-label="Typing input. Type the passage shown above." value="" onChange={()=>undefined} onKeyDown={onKeyDown} onPaste={onPaste} spellCheck={false} autoCapitalize="off" autoCorrect="off"/>
      <div className="typing-card-bottom"><span>{typed.length} / {targetText.length} characters entered</span><span>{hintMode?`Next key: ${next===" "?"SPACE":next||"—"} · ${getFinger(next).replace("-"," ")}`:"Hints hidden"}</span></div>
    </section>
    {showKeyboard&&<section className="virtual-keyboard-card">
      <div className="keyboard-heading"><div><Keyboard size={17}/><strong>ON-SCREEN KEYBOARD</strong></div><span>QWERTY · FINGER GUIDE</span></div>
      <div className="virtual-keys">{rows.map((row,ri)=><div className={`virtual-key-row row-${ri}`} key={ri}>{row.map(key=><div key={key} className={`virtual-key ${getFinger(key)} ${hintMode&&key===next.toUpperCase()?"key-next":""} ${lastKey===key?"key-pressed":""}`}>{key}</div>)}</div>)}<div className="virtual-key-row space-row"><div className={`virtual-key space-key ${next===" "&&hintMode?"key-next":""}`}>SPACE</div></div></div>
      <div className="finger-legend">{["left-pinky","left-ring","left-middle","left-index","right-index","right-middle","right-ring","right-pinky"].map((f,i)=><span key={f}><i className={f}/>{["Left pinky","Left ring","Left middle","Left index","Right index","Right middle","Right ring","Right pinky"][i]}</span>)}</div>
    </section>}
    {!running&&!completed&&<div className="typing-start-row"><div><strong>Ready to begin?</strong><span>Click start, then type the randomly generated words.</span></div><button className="typing-start" onClick={begin}><Zap size={16}/> Start practice</button></div>}
    {running&&<div className="typing-start-row"><div><strong>You're doing great. Keep going.</strong><span>Stay relaxed and prioritize accuracy.</span></div><button className="typing-reset" onClick={()=>reset()}><RotateCcw size={15}/> Restart</button></div>}
    {completed&&report&&<section className="typing-report"><div className="report-title"><div><span className="typing-eyebrow"><span/> SESSION REPORT</span><h2>Practice complete.</h2></div><CheckCircle2 size={24}/></div><div className="report-grid">
      <Metric icon={<Zap size={17}/>} label="NET WPM" value={report.netWpm.toFixed(1)} unit=""/><Metric icon={<Target size={17}/>} label="ACCURACY" value={`${report.accuracy.toFixed(1)}%`} unit=""/><Metric icon={<CheckCircle2 size={17}/>} label="CORRECT" value={report.correctCharacters.toString()} unit=""/><Metric icon={<Clock3 size={17}/>} label="ERRORS" value={report.errors.toString()} unit=""/>
    </div><p className="report-note">
            {saving && "Saving your typing session..."}
            {saveSuccess && "Your typing session was saved successfully!"}
            {saveError && `Session could not be saved: ${saveError}`}
          </p>
          {reviewLoading && (
  <div className="ai-review">
    <h3>AI Performance Review</h3>
    <p>Analyzing your typing performance...</p>
  </div>
)}

{reviewError && (
  <div className="ai-review">
    <p>{reviewError}</p>
  </div>
)}

{aiReview && (
  <div className="ai-review">
    <h3>AI Performance Review</h3>

    <p>{aiReview.feedback}</p>
    <p>{aiReview.speed_feedback}</p>

    <div className="ai-review-stats">
      <span>Speed: {aiReview.net_wpm} WPM</span>
      <span>Accuracy: {aiReview.accuracy}%</span>
      <span>Errors: {aiReview.errors}</span>
    </div>
  </div>
)}
{aiReview && !detailedReview && (
  <button
    className="typing-start"
    disabled={reviewLoading}
    onClick={async () => {
      if (!sessionId) return;

      setReviewLoading(true);
      setReviewError("");

      try {
        const review = await getTypingPerformanceReview(
          sessionId,
          true
        );

        setAiReview(review);
        setDetailedReview(true);
      } catch (error: unknown) {
        setReviewError(
          error instanceof Error
            ? error.message
            : "Could not load detailed analysis."
        );
      } finally {
        setReviewLoading(false);
      }
    }}
  >
    {reviewLoading ? "Analyzing..." : "Analyze My Performance"}
  </button>
)}

{aiReview?.detailed_analysis && (
  <div className="ai-review">
    <h3>Your Detailed Analysis</h3>

    <p>Sessions analyzed: {aiReview.detailed_analysis.total_sessions}</p>

    <h4>Keys that need more practice</h4>

    {aiReview.detailed_analysis.weak_keys.length === 0 ? (
      <p>No consistent weak keys identified yet. Keep practicing!</p>
    ) : (
      <ul>
        {aiReview.detailed_analysis.weak_keys.map((item) => (
          <li key={item.key}>
            <strong>{item.key}</strong>: {item.errors} errors
            out of {item.attempts} attempts
            ({item.error_rate}% error rate)
          </li>
        ))}
      </ul>
    )}

    <h4>Key Improvement Tracking</h4>

{aiReview.detailed_analysis.key_improvement.length === 0 ? (
  <p>
    Complete at least 6 practice sessions with enough
    attempts per key to see your improvement trends.
  </p>
) : (
  <div className="key-improvement-list">
    {aiReview.detailed_analysis.key_improvement.map((item) => (
      <div className="key-improvement-item" key={item.key}>
        <strong>{item.key}</strong>

        <span>
          Previous: {item.previous_error_rate}%
        </span>

        <span>
          Recent: {item.recent_error_rate}%
        </span>

        <span
          className={`improvement-status ${item.status}`}
        >
          {item.status === "improving"
            ? "↓ Improving"
            : item.status === "worsening"
              ? "↑ Needs practice"
              : "→ Stable"}
        </span>
      </div>
    ))}
  </div>
)}

    <h4>Personalized recommendations</h4>

    <ul>
      {aiReview.detailed_analysis.recommendations.map(
        (recommendation, index) => (
          <li key={index}>{recommendation}</li>
        )
      )}
    </ul>
  </div>
)}

          <button
                className="typing-start"
                onClick={() => reset()}
                disabled={saving}
              ><RotateCcw size={16}/> Practice again</button></section>}
    <div className="typing-accessibility">Tip: Press Backspace to correct your last character. Pasting text is disabled during practice.</div>
  </div>;
}

function Metric({icon,label,value,unit}:{icon:ReactNode;label:string;value:string;unit:string}){
  return <div className="typing-metric"><div className="typing-metric-top"><span>{label}</span><span>{icon}</span></div><div className="typing-metric-value">{value}<small>{unit}</small></div></div>;
}
