from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path("admin/", admin.site.urls),

    path(
        "api/v1/auth/login/",
        TokenObtainPairView.as_view(),
        name="token_obtain_pair",
    ),
    path(
        "api/v1/auth/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh",
    ),

    path("api/v1/", include("apps.accounts.urls")),
    path("api/v1/typing/", include("apps.typing_sessions.urls")),
    path("api/v1/curriculum/", include("apps.curriculum.urls")),
    path("api/v1/games/", include("games.urls")),
    path("api/v1/ai/",include("apps.ai_insights.urls"),),
]