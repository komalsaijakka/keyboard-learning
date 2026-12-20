
from rest_framework import serializers

from .models import GameResult


class GameResultSerializer(serializers.ModelSerializer):
    player_name = serializers.SerializerMethodField()

    class Meta:
        model = GameResult
        fields = [
            "id",
            "game_type",
            "player_name",
            "score",
            "wpm",
            "accuracy",
            "duration_seconds",
            "played_at",
        ]
        read_only_fields = [
            "id",
            "played_at",
            "player_name",
        ]

    def get_player_name(self, obj):
        profile = getattr(obj.user, "profile", None)

        if profile and profile.display_name:
            return profile.display_name

        return obj.user.email

    def validate_accuracy(self, value):
        if value < 0 or value > 100:
            raise serializers.ValidationError(
                "Accuracy must be between 0 and 100."
            )
        return value

    def validate_wpm(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "WPM cannot be negative."
            )
        return value
