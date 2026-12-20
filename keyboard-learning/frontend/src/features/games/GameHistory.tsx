
import { useEffect, useState } from "react";
import { getGameResults, GameResult } from "../../services/auth";
import "./games.css";

export default function GameHistory() {
  const [results, setResults] = useState<GameResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getGameResults()
      .then(setResults)
      .catch(() => setError("Could not load game history."))
      .finally(() => setLoading(false));
  }, []);

  const gameNames: Record<string, string> = {
    word_rush: "Word Rush",
    accuracy: "Accuracy Challenge",
    time_attack: "Time Attack",
  };

  if (loading) {
    return <div className="game-history-page">Loading game history...</div>;
  }

  if (error) {
    return <div className="game-history-page">{error}</div>;
  }

  return (
    <div className="game-history-page">
      <h1>Game History</h1>
      <p>Review your previous typing game results.</p>

      {results.length === 0 ? (
        <p>No games played yet. Start playing to see your results!</p>
      ) : (
        <div className="game-history-list">
          {results.map((result) => (
            <div className="game-history-card" key={result.id}>
              <div>
                <h3>{gameNames[result.game_type] ?? result.game_type}</h3>
                <span>
                  {new Date(result.played_at).toLocaleString()}
                </span>
              </div>

              <div className="game-history-stats">
                <div>
                  <span>Score</span>
                  <strong>{result.score}</strong>
                </div>
                <div>
                  <span>WPM</span>
                  <strong>{Math.round(result.wpm)}</strong>
                </div>
                <div>
                  <span>Accuracy</span>
                  <strong>{result.accuracy}%</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
