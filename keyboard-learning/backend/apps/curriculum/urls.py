from django.urls import path

from .views import (
    LessonListView,
    LessonProgressListView,
    CompleteLessonView,
    AchievementListView,
    CertificateView,
)

urlpatterns = [
    path("lessons/", LessonListView.as_view(), name="lesson-list"),

    path(
        "progress/",
        LessonProgressListView.as_view(),
        name="lesson-progress",
    ),

    path(
        "lessons/<int:lesson_id>/complete/",
        CompleteLessonView.as_view(),
        name="complete-lesson",
    ),

    path(
        "achievements/",
        AchievementListView.as_view(),
        name="achievement-list",
    ),

    path(
        "certificate/",
        CertificateView.as_view(),
        name="certificate",
    ),
]