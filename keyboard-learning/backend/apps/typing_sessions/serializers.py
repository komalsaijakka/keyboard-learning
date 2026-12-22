from rest_framework import serializers
from .models import TypingSession, KeyPerformance


class KeyPerformanceSerializer(serializers.ModelSerializer):
    class Meta:
        model = KeyPerformance
        fields = [
            "key",
            "total_attempts",
            "correct_attempts",
            "errors",
        ]

    def validate_key(self, value):
        if len(value) != 1 or not value.isalpha():
            raise serializers.ValidationError(
                "Key must be a single alphabetic character."
            )
        return value.upper()

    def validate(self, data):
        total = data.get("total_attempts", 0)
        correct = data.get("correct_attempts", 0)
        errors = data.get("errors", 0)

        if correct > total:
            raise serializers.ValidationError(
                "Correct attempts cannot exceed total attempts."
            )

        if errors != total - correct:
            raise serializers.ValidationError(
                "Errors must equal total attempts minus correct attempts."
            )

        return data


class TypingSessionSerializer(serializers.ModelSerializer):
    key_performance = KeyPerformanceSerializer(
        many=True,
        required=False,
    )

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
            "key_performance",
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
        key_data = validated_data.pop("key_performance", [])

        validated_data["user"] = self.context["request"].user

        session = TypingSession.objects.create(**validated_data)

        for item in key_data:
            KeyPerformance.objects.create(
                session=session,
                **item,
            )

        return session