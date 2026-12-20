
import uuid

from django.conf import settings
from django.db import models


class GameResult(models.Model):
    GAME_CHOICES = [
        ("word_rush", "Word Rush"),
        ("accuracy", "Accuracy Challenge"),
        ("time_attack", "Time Attack"),
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="game_results",
    )

    game_type = models.CharField(
        max_length=30,
        choices=GAME_CHOICES,
    )

    score = models.PositiveIntegerField(default=0)
    wpm = models.FloatField(default=0)
    accuracy = models.FloatField(default=0)
    duration_seconds = models.PositiveIntegerField(default=0)

    played_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-played_at"]

    def __str__(self):
        return f"{self.user} - {self.game_type} - {self.score}"
