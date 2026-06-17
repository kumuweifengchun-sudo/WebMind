from django.urls import path

from .views import ai_plan, health_check

urlpatterns = [
    path("health/", health_check, name="health-check"),
    path("ai/plan/", ai_plan, name="ai-plan"),
]
