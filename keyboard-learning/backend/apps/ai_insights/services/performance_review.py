
from django.db.models import Sum

from apps.typing_sessions.models import TypingSession, KeyPerformance


class TypingPerformanceReview:

    def __init__(self, user, session):
        self.user = user
        self.session = session

    def get_weak_keys(self):
        # Analyze only the 10 most recent sessions.
        recent_sessions = TypingSession.objects.filter(
            user=self.user
        ).order_by("-created_at")[:10]

        stats = (
            KeyPerformance.objects.filter(
                session__in=recent_sessions
            )
            .values("key")
            .annotate(
                attempts=Sum("total_attempts"),
                errors=Sum("errors"),
            )
        )

        weak_keys = []

        for item in stats:
            attempts = item["attempts"] or 0
            errors = item["errors"] or 0

            if attempts < 3 or errors == 0:
                continue

            error_rate = (errors / attempts) * 100

            weak_keys.append({
                "key": item["key"],
                "attempts": attempts,
                "errors": errors,
                "error_rate": round(error_rate, 2),
            })

        # Show the keys with the highest error rates first.
        weak_keys.sort(
            key=lambda item: (
                item["error_rate"],
                item["errors"],
            ),
            reverse=True,
        )

        return weak_keys

    
    def get_key_improvement(self):
        # Get the 10 most recent sessions.
        recent_sessions = list(
            TypingSession.objects.filter(
                user=self.user
            ).order_by("-created_at")[:10]
        )

        # Need at least 6 sessions for a useful comparison.
        if len(recent_sessions) < 6:
            return []

        # Compare the latest 5 against the previous 5.
        current_sessions = recent_sessions[:5]
        previous_sessions = recent_sessions[5:10]

        def calculate_key_rates(sessions):
            stats = (
                KeyPerformance.objects.filter(
                    session__in=sessions
                )
                .values("key")
                .annotate(
                    attempts=Sum("total_attempts"),
                    errors=Sum("errors"),
                )
            )

            rates = {}

            for item in stats:
                attempts = item["attempts"] or 0
                errors = item["errors"] or 0

                if attempts < 3:
                    continue

                rates[item["key"]] = {
                    "attempts": attempts,
                    "errors": errors,
                    "error_rate": round(
                        (errors / attempts) * 100, 2
                    ),
                }

            return rates

        current_rates = calculate_key_rates(current_sessions)
        previous_rates = calculate_key_rates(previous_sessions)

        trends = []

        for key in current_rates:
            if key not in previous_rates:
                continue

            current = current_rates[key]
            previous = previous_rates[key]

            difference = round(
                current["error_rate"] - previous["error_rate"],
                2,
            )

            if difference <= -2:
                status = "improving"
            elif difference >= 2:
                status = "worsening"
            else:
                status = "stable"

            trends.append({
                "key": key,
                "previous_error_rate": previous["error_rate"],
                "recent_error_rate": current["error_rate"],
                "change": difference,
                "status": status,
            })

        trends.sort(
            key=lambda item: abs(item["change"]),
            reverse=True,
        )

        return trends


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
            key_improvement = self.get_key_improvement()

            recommendations = []

            for item in weak_keys[:5]:
                key = item["key"]

                recommendations.append(
                    f"Practice the {key} key. "
                    f"You made {item['errors']} errors in "
                    f"{item['attempts']} attempts "
                    f"({item['error_rate']}% error rate) "
                    f"across your 10 most recent sessions."
                )

            if not recommendations:
                recommendations.append(
                    "No consistent weak keys identified yet. "
                    "Continue practicing to collect more typing data."
                )

            result["detailed_analysis"] = {
                    "total_sessions": sessions.count(),
                    "weak_keys": weak_keys[:10],
                    "key_improvement": key_improvement,
                    "recommendations": recommendations,
                }

        return result
