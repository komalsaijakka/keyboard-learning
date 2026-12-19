from django.urls import path

from .views import (
    TypingSessionListCreateView,
    TypingSummaryView,
)

urlpatterns = [
    path(
        "sessions/",
        TypingSessionListCreateView.as_view(),
        name="typing-sessions",
    ),
    path(
        "summary/",
        TypingSummaryView.as_view(),
        name="typing-summary",
    ),
]