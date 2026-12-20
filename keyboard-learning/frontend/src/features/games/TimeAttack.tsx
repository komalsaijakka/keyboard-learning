
import { useEffect, useState } from "react";
import { saveGameResult } from "../../services/auth";
import "./games.css";

const PASSAGE =
  "Typing is an important computer skill. Regular practice improves speed, accuracy, confidence and productivity.";

export default function TimeAttack() {
  const [typed, setTyped] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!running) return;

    const timer = window.setInterval(() => {
      setTimeLeft((time) => {
        if (time <= 1) {
          setRunning(false);
          setFinished(true);
          return 0;
        }
        return time - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
  if (!finished) return;

  const duration = Math.max(
    1,
    Math.round((Date.now() - (startTime ?? Date.now())) / 1000)
  );

  const correctCharacters = typed
    .split("")
    .filter((character, index) => character === PASSAGE[index]).length;

  const accuracy =
    typed.length === 0
      ? 100
      : Math.round((correctCharacters / typed.length) * 100);

  const wpm = Math.round(correctCharacters / 5 / (duration / 60));

  setSaveStatus("Saving result...");

  saveGameResult({
    game_type: "time_attack",
    score: correctCharacters,
    wpm,
    accuracy,
    duration_seconds: duration,
  })
    .then(() => setSaveStatus("Result saved successfully!"))
    .catch(() => setSaveStatus("Could not save result."));
}, [finished]);

  const correctCharacters = typed
    .split("")
    .filter((character, index) => character === PASSAGE[index]).length;

  const accuracy =
    typed.length === 0
      ? 100
      : Math.round((correctCharacters / typed.length) * 100);

  const wpm = Math.round(correctCharacters / 5 / 0.5);

  function startGame() {
    setTyped("");
    setStartTime(Date.now());
    setSaveStatus("");
    setTimeLeft(30);
    setFinished(false);
    setRunning(true);
  }

  function handleTyping(value: string) {
    if (!running) return;

    const updated = value.slice(0, PASSAGE.length);
    setTyped(updated);

    if (updated.length === PASSAGE.length) {
      setRunning(false);
      setFinished(true);
    }
  }

  return (
    <div className="word-rush-page">
      <div className="word-rush-card">
        <h1>Time Attack</h1>
        <p>Type as much as possible before the timer reaches zero!</p>

        <div className="word-rush-stats">
          <div>
            <span>Time</span>
            <strong>{timeLeft}s</strong>
          </div>
          <div>
            <span>WPM</span>
            <strong>{wpm}</strong>
          </div>
          <div>
            <span>Accuracy</span>
            <strong>{accuracy}%</strong>
          </div>
        </div>

        {!running && !finished && (
          <button onClick={startGame}>Start Time Attack</button>
        )}

        {running && (
          <>
            <div className="accuracy-passage">{PASSAGE}</div>
            <textarea
              value={typed}
              onChange={(event) => handleTyping(event.target.value)}
              placeholder="Start typing..."
              rows={4}
              autoFocus
            />
          </>
        )}

        {finished && (
          <div className="word-rush-result">
            <h2>Time's Up!</h2>
            <p>{saveStatus}</p>
            <p>Words per minute: {wpm}</p>
            <p>Accuracy: {accuracy}%</p>
            <button onClick={startGame}>Play Again</button>
          </div>
        )}
      </div>
    </div>
  );
}
