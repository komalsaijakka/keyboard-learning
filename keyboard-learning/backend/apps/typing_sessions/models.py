from django.conf import settings
from django.db import models


class TypingSession(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="typing_sessions",
    )

    # Session duration in seconds
    duration_seconds = models.PositiveIntegerField()

    # Typing performance
    gross_wpm = models.DecimalField(max_digits=7, decimal_places=2)
    net_wpm = models.DecimalField(max_digits=7, decimal_places=2)
    accuracy = models.DecimalField(max_digits=5, decimal_places=2)

    # Typing activity
    errors = models.PositiveIntegerField(default=0)
    correct_chars = models.PositiveIntegerField(default=0)
    total_chars = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return (
            f"{self.user.email} - "
            f"{self.net_wpm} WPM - "
            f"{self.created_at}"
        )

class KeyPerformance(models.Model):
    session = models.ForeignKey(
        TypingSession,
        on_delete=models.CASCADE,
        related_name="key_performance",
    )

    key = models.CharField(max_length=1)
    total_attempts = models.PositiveIntegerField(default=0)
    correct_attempts = models.PositiveIntegerField(default=0)
    errors = models.PositiveIntegerField(default=0)

    class Meta:
        unique_together = ("session", "key")
        ordering = ["key"]

    def __str__(self):
        return (
            f"{self.key} - "
            f"{self.correct_attempts}/{self.total_attempts} correct"
        )