from django.db.models import Avg, Max, Sum, Count
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import TypingSession
from .serializers import TypingSessionSerializer


class TypingSessionListCreateView(generics.ListCreateAPIView):
    serializer_class = TypingSessionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return TypingSession.objects.filter(
            user=self.request.user
        ).order_by("-created_at")


class TypingSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        sessions = TypingSession.objects.filter(
            user=request.user
        )

        stats = sessions.aggregate(
            total_sessions=Count("id"),
            average_wpm=Avg("net_wpm"),
            best_wpm=Max("net_wpm"),
            average_accuracy=Avg("accuracy"),
            total_practice_seconds=Sum("duration_seconds"),
        )

        recent = sessions.order_by("-created_at")[:10]

        trend = sessions.order_by("-created_at")[:10]
        trend = list(reversed(trend))

        return Response({
            "total_sessions": stats["total_sessions"],
            "average_wpm": round(float(stats["average_wpm"] or 0), 2),
            "best_wpm": round(float(stats["best_wpm"] or 0), 2),
            "average_accuracy": round(
                float(stats["average_accuracy"] or 0), 2
            ),
            "total_practice_seconds": (
                stats["total_practice_seconds"] or 0
            ),
            "recent_sessions": TypingSessionSerializer(
                recent, many=True
            ).data,
            "wpm_trend": [
                {
                    "date": session.created_at.isoformat(),
                    "net_wpm": float(session.net_wpm),
                }
                for session in trend
            ],
        })