from rest_framework import serializers

from .models import (
    Lesson,
    LessonProgress,
    Achievement,
    UserAchievement,
    Certificate,
)


class LessonSerializer(serializers.ModelSerializer):
    is_completed = serializers.SerializerMethodField()

    class Meta:
        model = Lesson
        fields = [
            "id",
            "level",
            "title",
            "description",
            "instructions",
            "practice_text",
            "estimated_minutes",
            "order",
            "is_completed",
        ]

    def get_is_completed(self, obj):
        user = self.context["request"].user

        return LessonProgress.objects.filter(
            user=user,
            lesson=obj,
            is_completed=True,
        ).exists()


class LessonProgressSerializer(serializers.ModelSerializer):
    lesson_title = serializers.CharField(
        source="lesson.title",
        read_only=True,
    )

    class Meta:
        model = LessonProgress
        fields = [
            "id",
            "lesson",
            "lesson_title",
            "is_completed",
            "completed_at",
            "best_accuracy",
        ]
        read_only_fields = fields


class AchievementSerializer(serializers.ModelSerializer):
    key = serializers.CharField(source="achievement.key")
    title = serializers.CharField(source="achievement.title")
    description = serializers.CharField(
        source="achievement.description"
    )

    class Meta:
        model = UserAchievement
        fields = [
            "id",
            "key",
            "title",
            "description",
            "earned_at",
        ]


class CertificateSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(
        source="user.email",
        read_only=True,
    )

    class Meta:
        model = Certificate
        fields = [
            "certificate_id",
            "student_name",
            "issued_at",
        ]
        read_only_fields = fields