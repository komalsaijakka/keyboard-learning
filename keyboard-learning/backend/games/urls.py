from django.urls import path

from .views import (
    GameLeaderboardView,
    GameResultListCreateView,
)

urlpatterns = [
    path(
        "results/",
        GameResultListCreateView.as_view(),
        name="game-results",
    ),
    path(
        "leaderboard/",
        GameLeaderboardView.as_view(),
        name="game-leaderboard",
    ),
]