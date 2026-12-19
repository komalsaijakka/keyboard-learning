from django.contrib import admin
from .models import TypingSession


@admin.register(TypingSession)
class TypingSessionAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "duration_seconds",
        "net_wpm",
        "accuracy",
        "errors",
        "created_at",
    )
    list_filter = ("duration_seconds", "created_at")
    search_fields = ("user__email",)
    readonly_fields = ("created_at",)