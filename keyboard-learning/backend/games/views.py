
from rest_framework import generics, permissions

from .models import GameResult
from .serializers import GameResultSerializer
from django.db.models import F, Window
from django.db.models.functions import RowNumber


class GameResultListCreateView(generics.ListCreateAPIView):
    serializer_class = GameResultSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return GameResult.objects.filter(
            user=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class GameLeaderboardView(generics.ListAPIView):
    serializer_class = GameResultSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        game_type = self.request.query_params.get("game_type")

        queryset = GameResult.objects.select_related(
            "user",
            "user__profile",
        )

        if game_type:
            queryset = queryset.filter(game_type=game_type)

        queryset = queryset.annotate(
            player_rank=Window(
                expression=RowNumber(),
                partition_by=[F("user")],
                order_by=[
                    F("score").desc(),
                    F("accuracy").desc(),
                    F("played_at").desc(),
                ],
            )
        ).filter(player_rank=1)

        return queryset.order_by("-score", "-accuracy")[:50]
