
import { useEffect, useState } from "react";
import {
  getTypingPrediction,
  TypingPrediction as PredictionData,
} from "../../services/auth";

export default function TypingPrediction() {
  const [prediction, setPrediction] =
    useState<PredictionData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getTypingPrediction()
      .then(setPrediction)
      .catch(() => setError("Unable to load your typing prediction."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="game-history-page">
      <h1>AI Typing Insights</h1>
      <p>Machine learning analysis of your typing performance.</p>

      {loading && <p>Analyzing your typing sessions...</p>}

      {error && <p>{error}</p>}

      {prediction && (
        <div className="game-stat-grid">
          <div className="game-stat-card">
            <span>Predicted Next WPM</span>

            <strong>
              {prediction.predicted_wpm === null
                ? "--"
                : prediction.predicted_wpm}
            </strong>

            <p>{prediction.message}</p>
          </div>
        </div>
      )}
    </div>
  );
}
