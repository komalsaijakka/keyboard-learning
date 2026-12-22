from rest_framework import serializers


class TypingPredictionSerializer(serializers.Serializer):
    predicted_wpm = serializers.FloatField(
        allow_null=True
    )
    status = serializers.CharField()
    message = serializers.CharField()