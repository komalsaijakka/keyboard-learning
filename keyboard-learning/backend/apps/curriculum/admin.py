from django.contrib import admin
from .models import Lesson, LessonProgress


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "level",
        "order",
        "estimated_minutes",
        "is_active",
    )
    list_filter = ("level", "is_active")
    search_fields = ("title", "description")
    ordering = ("level", "order")


@admin.register(LessonProgress)
class LessonProgressAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "lesson",
        "is_completed",
        "best_accuracy",
        "completed_at",
    )
    list_filter = ("is_completed", "lesson__level")
    search_fields = ("user__email", "lesson__title")