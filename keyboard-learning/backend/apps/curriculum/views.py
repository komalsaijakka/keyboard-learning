from django.http import FileResponse
from .certificate_generator import generate_certificate
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import (
    Lesson,
    LessonProgress,
    Achievement,
    UserAchievement,
    Certificate,
)
from .serializers import (
    LessonSerializer,
    LessonProgressSerializer,
    AchievementSerializer,
    CertificateSerializer,
)


ACHIEVEMENTS = [
    {
        "key": "first_steps",
        "title": "First Steps",
        "description": "Complete your first typing lesson.",
    },
    {
        "key": "getting_started",
        "title": "Getting Started",
        "description": "Complete all Beginner lessons.",
    },
    {
        "key": "intermediate_master",
        "title": "Intermediate Master",
        "description": "Complete all Intermediate lessons.",
    },
    {
        "key": "advanced_typist",
        "title": "Advanced Typist",
        "description": "Complete all Advanced lessons.",
    },
    {
        "key": "typing_champion",
        "title": "Typing Champion",
        "description": "Complete all 18 curriculum lessons.",
    },
]


def is_level_unlocked(user, level):
    """
    Beginner is always unlocked.
    Intermediate requires all Beginner lessons to be completed.
    Advanced requires all Intermediate lessons to be completed.
    """

    if level == "Beginner":
        return True

    required_level = {
        "Intermediate": "Beginner",
        "Advanced": "Intermediate",
    }.get(level)

    if not required_level:
        return False

    required_lessons = Lesson.objects.filter(
        level=required_level,
        is_active=True,
    )

    total_lessons = required_lessons.count()

    if total_lessons == 0:
        return False

    completed_lessons = LessonProgress.objects.filter(
        user=user,
        lesson__in=required_lessons,
        is_completed=True,
    ).count()

    return completed_lessons >= total_lessons

def award_achievement(user, key):
    achievement_data = next(
        (
            item for item in ACHIEVEMENTS
            if item["key"] == key
        ),
        None,
    )

    if not achievement_data:
        return

    achievement, created = Achievement.objects.get_or_create(
        key=key,
        defaults={
            "title": achievement_data["title"],
            "description": achievement_data["description"],
        },
    )

    UserAchievement.objects.get_or_create(
        user=user,
        achievement=achievement,
    )


def check_achievements(user):
    completed = LessonProgress.objects.filter(
        user=user,
        is_completed=True,
        lesson__is_active=True,
    )

    total_completed = completed.count()

    if total_completed >= 1:
        award_achievement(user, "first_steps")

    for level, achievement_key in [
        ("Beginner", "getting_started"),
        ("Intermediate", "intermediate_master"),
        ("Advanced", "advanced_typist"),
    ]:
        total_lessons = Lesson.objects.filter(
            level=level,
            is_active=True,
        ).count()

        completed_lessons = completed.filter(
            lesson__level=level,
        ).count()

        if total_lessons > 0 and completed_lessons >= total_lessons:
            award_achievement(user, achievement_key)

    total_lessons = Lesson.objects.filter(
        is_active=True,
    ).count()

    if total_lessons > 0 and total_completed >= total_lessons:
        award_achievement(user, "typing_champion")

        Certificate.objects.get_or_create(user=user)


class LessonListView(generics.ListAPIView):
    serializer_class = LessonSerializer
    permission_classes = [IsAuthenticated]

    def list(self, request, *args, **kwargs):
        level = request.query_params.get("level", "Beginner").capitalize()

        if level not in ["Beginner", "Intermediate", "Advanced"]:
            return Response(
                {"detail": "Invalid learning level."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not is_level_unlocked(request.user, level):
            return Response(
                {
                    "detail": (
                        f"{level} level is locked. "
                        "Complete the previous level first."
                    )
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        return super().list(request, *args, **kwargs)

    def get_queryset(self):
        queryset = Lesson.objects.filter(is_active=True)

        level = self.request.query_params.get(
            "level",
            "Beginner",
        )

        return queryset.filter(
            level__iexact=level
        ).order_by("order")


class LessonProgressListView(generics.ListAPIView):
    serializer_class = LessonProgressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return LessonProgress.objects.filter(
            user=self.request.user
        ).select_related("lesson")


class CompleteLessonView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, lesson_id):
        try:
            lesson = Lesson.objects.get(
                id=lesson_id,
                is_active=True,
            )
        except Lesson.DoesNotExist:
            return Response(
                {"detail": "Lesson not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if not is_level_unlocked(request.user, lesson.level):
            return Response(
                {
                    "detail": (
                        f"{lesson.level} level is locked. "
                        "Complete the previous level first."
                    )
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        accuracy = request.data.get("best_accuracy", 0)

        try:
            accuracy = float(accuracy)

            if not 0 <= accuracy <= 100:
                raise ValueError

        except (TypeError, ValueError):
            return Response(
                {
                    "best_accuracy": (
                        "Enter a number between 0 and 100."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        progress, created = LessonProgress.objects.get_or_create(
            user=request.user,
            lesson=lesson,
        )

        progress.is_completed = True
        progress.completed_at = timezone.now()
        progress.best_accuracy = max(
            float(progress.best_accuracy),
            accuracy,
        )
        progress.save()
        check_achievements(request.user)

        return Response(
            LessonProgressSerializer(progress).data,
            status=status.HTTP_200_OK,
        )

class AchievementListView(generics.ListAPIView):
    serializer_class = AchievementSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return UserAchievement.objects.filter(
            user=self.request.user
        ).select_related("achievement")


class CertificateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            certificate = Certificate.objects.get(
                user=request.user
            )
        except Certificate.DoesNotExist:
            return Response(
                {"detail": "You have not earned a certificate yet."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if request.query_params.get("download") == "pdf":
            pdf_buffer = generate_certificate(certificate)

            return FileResponse(
                pdf_buffer,
                as_attachment=True,
                filename="keypath-certificate.pdf",
                content_type="application/pdf",
            )

        serializer = CertificateSerializer(certificate)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )