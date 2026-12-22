from django.urls import path

from .views import (
    TypingPredictionView,
    TypingPerformanceReviewView,
)

urlpatterns = [
    path(
        "typing-prediction/",
        TypingPredictionView.as_view(),
        name="typing-prediction",
    ),
    path(
        "performance-review/<int:session_id>/",
        TypingPerformanceReviewView.as_view(),
        name="performance-review",
    ),
]