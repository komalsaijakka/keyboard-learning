
import numpy as np

from sklearn.linear_model import LinearRegression

from apps.typing_sessions.models import TypingSession


class TypingSpeedPredictor:
    """
    Predicts a user's next-session typing speed
    using their previous typing sessions.
    """

    def __init__(self, user):
        self.user = user
        self.model = LinearRegression()
        self.is_trained = False

    def get_training_data(self):
        sessions = list(
            TypingSession.objects.filter(
                user=self.user
            ).order_by("created_at")
        )

        features = []
        targets = []

        # Use the previous three sessions to predict
        # the next session's net WPM.
        for index in range(3, len(sessions)):
            previous = sessions[index - 3:index]
            next_session = sessions[index]

            avg_wpm = np.mean([
                float(s.net_wpm) for s in previous
            ])

            avg_accuracy = np.mean([
                float(s.accuracy) for s in previous
            ])

            avg_errors = np.mean([
                s.errors for s in previous
            ])

            avg_duration = np.mean([
                s.duration_seconds for s in previous
            ])

            features.append([
                avg_wpm,
                avg_accuracy,
                avg_errors,
                avg_duration,
            ])

            targets.append(float(next_session.net_wpm))

        return np.array(features), np.array(targets)

    def train(self):
        X, y = self.get_training_data()

        # Require at least five training examples.
        if len(X) < 5:
            return False

        self.model.fit(X, y)
        self.is_trained = True

        return True

    def predict(self):
        if not self.is_trained:
            if not self.train():
                return None

        sessions = list(
            TypingSession.objects.filter(
                user=self.user
            ).order_by("-created_at")[:3]
        )

        if len(sessions) < 3:
            return None

        sessions.reverse()

        features = [[
            np.mean([float(s.net_wpm) for s in sessions]),
            np.mean([float(s.accuracy) for s in sessions]),
            np.mean([s.errors for s in sessions]),
            np.mean([s.duration_seconds for s in sessions]),
        ]]

        prediction = self.model.predict(features)[0]

        return round(max(0.0, float(prediction)), 2)
