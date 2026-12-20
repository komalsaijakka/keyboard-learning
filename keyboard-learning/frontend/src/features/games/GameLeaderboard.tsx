
import { useEffect, useState } from "react";
import {
  getGameLeaderboard,
  GameResult,
} from "../../services/auth";
import "./games.css";

export default function GameLeaderboard() {
  const [results, setResults] = useState<GameResult[]>([]);
  const [gameType, setGameType] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");

    getGameLeaderboard(gameType || undefined)
      .then(setResults)
      .catch(() => setError("Could not load leaderboard."))
      .finally(() => setLoading(false));
  }, [gameType]);

  const gameNames: Record<string, string> = {
    word_rush: "Word Rush",
    accuracy: "Accuracy Challenge",
    time_attack: "Time Attack",
  };

  return (
    <div className="game-history-page">
      <h1>Game Leaderboard</h1>
      <p>Compare game scores and rankings.</p>

      <select
        value={gameType}
        onChange={(event) => setGameType(event.target.value)}
      >
        <option value="">All Games</option>
        <option value="word_rush">Word Rush</option>
        <option value="accuracy">Accuracy Challenge</option>
        <option value="time_attack">Time Attack</option>
      </select>

      {loading ? (
        <p>Loading leaderboard...</p>
      ) : error ? (
        <p>{error}</p>
      ) : results.length === 0 ? (
        <p>No leaderboard results yet.</p>
      ) : (
        <div className="game-history-list">
          {results.map((result, index) => (
            <div className="game-history-card" key={result.id}>
              <div>
                <h3>
                  <span className="game-leaderboard-rank">#{index + 1}</span>
                  {" — "}
                  {result.player_name || "Player"}
                </h3>

                <p>{gameNames[result.game_type]}</p>

                <span>{new Date(result.played_at).toLocaleString()}</span>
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
