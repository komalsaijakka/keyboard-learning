
import { useEffect, useState } from "react";
import { getGameResults, GameResult } from "../../services/auth";
import "./games.css";

export default function GameStats() {
  const [results, setResults] = useState<GameResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getGameResults()
      .then(setResults)
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, []);

  const totalGames = results.length;

  const averageAccuracy = totalGames
    ? results.reduce((sum, item) => sum + item.accuracy, 0) / totalGames
    : 0;

  const bestWpm = totalGames
    ? Math.max(...results.map((item) => item.wpm))
    : 0;

  const highestScore = totalGames
    ? Math.max(...results.map((item) => item.score))
    : 0;

  const bestByGame = {
    word_rush: Math.max(
      0,
      ...results
        .filter((item) => item.game_type === "word_rush")
        .map((item) => item.score)
    ),
    accuracy: Math.max(
      0,
      ...results
        .filter((item) => item.game_type === "accuracy")
        .map((item) => item.score)
    ),
    time_attack: Math.max(
      0,
      ...results
        .filter((item) => item.game_type === "time_attack")
        .map((item) => item.score)
    ),
  };

  const chartData = [...results]
  .reverse()
  .map((item, index) => ({
    game: `Game ${index + 1}`,
    wpm: item.wpm,
    accuracy: item.accuracy,
  }));

  if (loading) return <p>Loading game statistics...</p>;

  return (
    <div className="game-history-page">
      <h1>Game Statistics</h1>
      <p>Your typing game performance overview.</p>

      <div className="game-stat-grid">
        <div className="game-stat-card">
          <span>Total Games</span>
          <strong>{totalGames}</strong>
        </div>

        <div className="game-stat-card">
          <span>Average Accuracy</span>
          <strong>{averageAccuracy.toFixed(1)}%</strong>
        </div>

        <div className="game-stat-card">
          <span>Best WPM</span>
          <strong>{bestWpm.toFixed(1)}</strong>
        </div>

        <div className="game-stat-card">
          <span>Highest Score</span>
          <strong>{highestScore}</strong>
        </div>
      </div>

      <div className="game-performance-chart">
        <div className="game-best-records">
          <h2>Personal Best Scores</h2>

          <p>Word Rush: {bestByGame.word_rush}</p>
          <p>Accuracy Challenge: {bestByGame.accuracy}</p>
          <p>Time Attack: {bestByGame.time_attack}</p>
        </div>
        <h2>Performance History</h2>

        {chartData.length === 0 ? (
          <p>Play some games to see your performance chart.</p>
        ) : (
          <div className="performance-list">
            {chartData.map((item, index) => (
              <div className="performance-item" key={index}>
                <span>{item.game}</span>
                <span>{item.wpm.toFixed(1)} WPM</span>
                <span>{item.accuracy}% accuracy</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
