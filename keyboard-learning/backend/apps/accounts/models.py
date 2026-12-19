import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser
from django.conf import settings

class User(AbstractUser):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    def __str__(self):
        return self.email

class UserProfile(models.Model):
    LAYOUTS = [(x, x) for x in ("QWERTY", "Dvorak", "Colemak", "QWERTZ", "AZERTY")]
    THEMES = [("light", "Light"), ("dark", "Dark"), ("system", "System")]
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                                related_name="profile")
    display_name = models.CharField(max_length=80, blank=True)
    keyboard_layout = models.CharField(max_length=16, choices=LAYOUTS, default="QWERTY")
    language = models.CharField(max_length=12, default="en")
    difficulty = models.CharField(max_length=20, default="Beginner")
    theme = models.CharField(max_length=10, choices=THEMES, default="system")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Profile: {self.user.email}"
