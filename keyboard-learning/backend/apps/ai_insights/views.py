from django.shortcuts import get_object_or_404

from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.typing_sessions.models import TypingSession

from .services.typing_prediction import TypingSpeedPredictor
from .services.performance_review import TypingPerformanceReview


class TypingPredictionView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        predictor = TypingSpeedPredictor(request.user)
        predicted_wpm = predictor.predict()

        if predicted_wpm is None:
            return Response({
                "predicted_wpm": None,
                "status": "insufficient_data",
                "message": (
                    "Complete more typing sessions "
                    "to receive a prediction."
                ),
            })

        return Response({
            "predicted_wpm": predicted_wpm,
            "status": "success",
            "message": (
                "Your typing speed prediction "
                "was generated successfully."
            ),
        })


class TypingPerformanceReviewView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, session_id):
        session = get_object_or_404(
            TypingSession,
            id=session_id,
            user=request.user,
        )

        detailed = (
            request.query_params.get("detailed", "false").lower()
            == "true"
        )

        review = TypingPerformanceReview(
            request.user,
            session,
        )

        return Response(
            review.get_review(detailed=detailed)
        )