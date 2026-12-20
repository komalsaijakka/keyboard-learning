
import { useState } from "react";
import { saveGameResult } from "../../services/auth";
import "./games.css";

const PASSAGE =
  "Practice makes progress. Focus on accuracy before increasing your typing speed. Keep your fingers relaxed and use the correct keys.";

export default function AccuracyChallenge() {
  const [typed, setTyped] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);

  const correctCharacters = typed
    .split("")
    .filter((character, index) => character === PASSAGE[index]).length;

  const accuracy =
    typed.length === 0
      ? 100
      : Math.round((correctCharacters / typed.length) * 100);

  function handleTyping(value: string) {
    if (!started) {
        setStarted(true);
        setStartTime(Date.now());
      }

    const updated = value.slice(0, PASSAGE.length);
    setTyped(updated);

    if (updated === PASSAGE) {
  setFinished(true);

  const duration = startTime
    ? Math.max(1, Math.round((Date.now() - startTime) / 1000))
    : 1;

  const finalCorrect = updated
    .split("")
    .filter((character, index) => character === PASSAGE[index]).length;

  const finalAccuracy = Math.round(
    (finalCorrect / updated.length) * 100
  );

  const finalWpm = Math.round(
    finalCorrect / 5 / (duration / 60)
  );

  setSaveStatus("Saving result...");

  saveGameResult({
    game_type: "accuracy",
    score: finalCorrect,
    wpm: finalWpm,
    accuracy: finalAccuracy,
    duration_seconds: duration,
  })
    .then(() => setSaveStatus("Result saved successfully!"))
    .catch(() => setSaveStatus("Could not save result."));
  }
  }

  function restart() {
    setTyped("");
    setStarted(false);
    setFinished(false);
  }

  return (
    <div className="word-rush-page">
      <div className="word-rush-card">
        <h1>Accuracy Challenge</h1>
        <p>Type the passage carefully. Accuracy matters more than speed!</p>

        <div className="word-rush-stats">
          <div>
            <span>Accuracy</span>
            <strong>{accuracy}%</strong>
          </div>
          <div>
            <span>Characters</span>
            <strong>{typed.length}/{PASSAGE.length}</strong>
          </div>
        </div>

        <div className="accuracy-passage">
          {PASSAGE.split("").map((character, index) => {
            let className = "";

            if (index < typed.length) {
              className =
                typed[index] === character ? "correct" : "incorrect";
            }

            return (
              <span key={index} className={className}>
                {character === " " ? "\u00A0" : character}
              </span>
            );
          })}
        </div>

        {!finished && (
          <textarea
            value={typed}
            onChange={(event) => handleTyping(event.target.value)}
            placeholder="Start typing the passage here..."
            rows={4}
            autoFocus
            aria-label="Type the passage"
          />
        )}

        {finished && (
          <div className="word-rush-result">
            <h2>Challenge Completed!</h2>
            <p>{saveStatus}</p>
            <p>Your final accuracy: {accuracy}%</p>
            <button onClick={restart}>Try Again</button>
          </div>
        )}

        {started && !finished && (
          <button onClick={restart}>Restart Challenge</button>
        )}
      </div>
    </div>
  );
}
