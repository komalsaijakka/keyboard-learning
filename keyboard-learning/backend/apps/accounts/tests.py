from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from .models import User

class AccountApiTests(APITestCase):
    def test_register_creates_user_and_profile(self):
        response = self.client.post("/api/v1/auth/register/", {
            "username": "learner", "email": "learner@example.com",
            "password": "StrongPass!9382"
        }, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(email="learner@example.com").exists())

    def test_profile_requires_authentication(self):
        response = self.client.get("/api/v1/profile/")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
