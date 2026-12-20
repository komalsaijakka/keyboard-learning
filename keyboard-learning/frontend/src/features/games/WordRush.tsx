
import { useEffect, useState } from "react";
import { saveGameResult } from "../../services/auth";
import "./games.css";

const WORDS = [
  "keyboard", "practice", "typing", "focus",
  "speed", "accuracy", "computer", "learning",
  "screen", "challenge", "student", "success",
];

export default function WordRush() {
  const [word, setWord] = useState("keyboard");
  const [answer, setAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [mistakes, setMistakes] = useState(0);
  const [running, setRunning] = useState(false);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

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

  const elapsed = 60 - timeLeft;
  const accuracy =
    totalAttempts === 0
      ? 100
      : Math.round((score / totalAttempts) * 100);

  const wpm =
    elapsed > 0
      ? Math.round(score / (elapsed / 60))
      : 0;

  setSaveStatus("Saving result...");

  saveGameResult({
    game_type: "word_rush",
    score,
    wpm,
    accuracy,
    duration_seconds: elapsed,
  })
    .then(() => setSaveStatus("Result saved successfully!"))
    .catch(() => setSaveStatus("Could not save result. Please log in and try again."));
  }, [finished]);

  function startGame() {
    setWord(WORDS[Math.floor(Math.random() * WORDS.length)]);
    setAnswer("");
    setTotalAttempts(0);
    setScore(0);
    setMistakes(0);
    setTimeLeft(60);
    setFinished(false);
    setRunning(true);
  }

  function handleInput(value: string) {
    setAnswer(value);

    if (value.trim().toLowerCase() === word) {
      setScore((current) => current + 1);
      setWord(WORDS[Math.floor(Math.random() * WORDS.length)]);
      setAnswer("");
    }
  }

  return (
    <div className="word-rush-page">
      <div className="word-rush-card">
        <h1>Word Rush</h1>
        <p>Type each word correctly before time runs out!</p>

        <div className="word-rush-stats">
          <div>
            <span>Score</span>
            <strong>{score}</strong>
          </div>
          <div>
            <span>Time Left</span>
            <strong>{timeLeft}s</strong>
          </div>
          <div>
            <span>Mistakes</span>
            <strong>{mistakes}</strong>
          </div>
        </div>

        {!running && !finished && (
          <button onClick={startGame}>Start Game</button>
        )}

        {running && (
          <>
            <div className="word-rush-target">{word}</div>

            <input
              autoFocus
              value={answer}
              onChange={(event) => {
                const value = event.target.value;

                if (value.length > word.length) {
                  setMistakes((current) => current + 1);
                  setAnswer("");
                  return;
                }

                handleInput(value);
              }}
              placeholder="Type the word here..."
              aria-label="Type the displayed word"
            />
          </>
        )}

        {finished && (
          <div className="word-rush-result">
            <h2>Time's Up!</h2>
            <p>{saveStatus}</p>
            <p>Your final score: {score}</p>
            <button onClick={startGame}>Play Again</button>
          </div>
        )}
      </div>
    </div>
  );
}
