from django.db.models import Sum

from apps.typing_sessions.models import TypingSession, KeyPerformance


class TypingPerformanceReview:

    def __init__(self, user, session):
        self.user = user
        self.session = session

    def get_weak_keys(self):
        stats = (
            KeyPerformance.objects.filter(
                session__user=self.user
            )
            .values("key")
            .annotate(
                attempts=Sum("total_attempts"),
                errors=Sum("errors"),
            )
            .order_by("-errors")
        )

        weak_keys = []

        for item in stats:
            attempts = item["attempts"] or 0
            errors = item["errors"] or 0

            # Require at least three attempts before
            # identifying a key as a possible weakness.
            if attempts < 3 or errors == 0:
                continue

            error_rate = (errors / attempts) * 100

            weak_keys.append({
                "key": item["key"],
                "attempts": attempts,
                "errors": errors,
                "error_rate": round(error_rate, 2),
            })

        return weak_keys

    def get_review(self, detailed=False):
        session = self.session

        accuracy = float(session.accuracy)
        wpm = float(session.net_wpm)

        if accuracy >= 98:
            feedback = "Excellent accuracy. Keep building your speed."
        elif accuracy >= 90:
            feedback = "Good accuracy. Continue practicing consistently."
        else:
            feedback = "Focus on accuracy before increasing your speed."

        if wpm < 20:
            speed_feedback = "Build a steady rhythm with regular practice."
        elif wpm < 40:
            speed_feedback = "Your speed is developing. Keep practicing."
        else:
            speed_feedback = "Good typing speed. Continue refining accuracy."

        result = {
            "session_id": str(session.id),
            "net_wpm": round(wpm, 2),
            "accuracy": round(accuracy, 2),
            "errors": session.errors,
            "feedback": feedback,
            "speed_feedback": speed_feedback,
        }

        if detailed:
            sessions = TypingSession.objects.filter(user=self.user)

            weak_keys = self.get_weak_keys()

            result["detailed_analysis"] = {
                "total_sessions": sessions.count(),
                "weak_keys": weak_keys[:10],
                "recommendations": [
                    (
                        f"Practice the {item['key']} key "
                        f"with short, repeated exercises."
                    )
                    for item in weak_keys[:5]
                ],
            }

        return result