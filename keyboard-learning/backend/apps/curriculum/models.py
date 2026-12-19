import uuid
from django.conf import settings
from django.db import models


class Lesson(models.Model):

    LEVELS = [
        ("Beginner", "Beginner"),
        ("Intermediate", "Intermediate"),
        ("Advanced", "Advanced"),
    ]

    level = models.CharField(
        max_length=20,
        choices=LEVELS,
        default="Beginner",
    )

    title = models.CharField(max_length=150)

    description = models.TextField()

    instructions = models.TextField()

    practice_text = models.TextField()

    estimated_minutes = models.PositiveIntegerField(default=5)

    order = models.PositiveIntegerField(default=1)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["level", "order"]
        constraints = [
            models.UniqueConstraint(
                fields=["level", "order"],
                name="unique_lesson_order_per_level",
            )
        ]

    def __str__(self):
        return f"{self.level} - {self.title}"


class LessonProgress(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="lesson_progress",
    )

    lesson = models.ForeignKey(
        Lesson,
        on_delete=models.CASCADE,
        related_name="progress_records",
    )

    is_completed = models.BooleanField(default=False)

    completed_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    best_accuracy = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0,
    )

    class Meta:
        ordering = ["-completed_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "lesson"],
                name="unique_user_lesson_progress",
            )
        ]

    def __str__(self):
        return f"{self.user.email} - {self.lesson.title}"

class Achievement(models.Model):
    key = models.SlugField(max_length=50, unique=True)

    title = models.CharField(max_length=100)

    description = models.TextField()

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class UserAchievement(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="achievements",
    )

    achievement = models.ForeignKey(
        Achievement,
        on_delete=models.CASCADE,
        related_name="earned_by",
    )

    earned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "achievement"],
                name="unique_user_achievement",
            )
        ]
        ordering = ["-earned_at"]

    def __str__(self):
        return f"{self.user.email} - {self.achievement.title}"


class Certificate(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="typing_certificate",
    )

    certificate_id = models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        editable=False,
    )

    issued_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Certificate - {self.user.email}"