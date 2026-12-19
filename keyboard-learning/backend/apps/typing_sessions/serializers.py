from rest_framework import serializers
from .models import TypingSession


class TypingSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = TypingSession
        fields = [
            "id",
            "duration_seconds",
            "gross_wpm",
            "net_wpm",
            "accuracy",
            "errors",
            "correct_chars",
            "total_chars",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def validate_duration_seconds(self, value):
        allowed_durations = [15, 30, 60, 300, 600]

        if value not in allowed_durations:
            raise serializers.ValidationError(
                "Duration must be 15, 30, 60, 300, or 600 seconds."
            )

        return value

    def validate_accuracy(self, value):
        if value < 0 or value > 100:
            raise serializers.ValidationError(
                "Accuracy must be between 0 and 100."
            )

        return value

    def validate(self, data):
        correct = data.get("correct_chars", 0)
        total = data.get("total_chars", 0)
        errors = data.get("errors", 0)

        if correct > total:
            raise serializers.ValidationError(
                "Correct characters cannot exceed total characters."
            )

        if errors > total:
            raise serializers.ValidationError(
                "Errors cannot exceed total characters."
            )

        return data

    def create(self, validated_data):
        validated_data["user"] = self.context["request"].user
        return super().create(validated_data)