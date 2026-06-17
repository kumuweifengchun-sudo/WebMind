from rest_framework.decorators import api_view
from rest_framework.response import Response

from .ai_actions import ActionPlanError
from .deepseek_planner import create_ai_action_plan


@api_view(["GET"])
def health_check(_request):
    return Response({"status": "ok", "service": "webmind-api"})


@api_view(["POST"])
def ai_plan(request):
    message = str(request.data.get("message", "")).strip()
    current_path = str(request.data.get("current_path", "/")).strip() or "/"

    if not message:
        return Response({"error": "message_required", "detail": "message is required."}, status=400)

    try:
        plan = create_ai_action_plan(message, current_path)
    except ActionPlanError as error:
        if error.code == "ai_not_configured":
            status_code = 503
        elif error.code == "ai_provider_error":
            status_code = 502
        else:
            status_code = 422
        return Response({"error": error.code, "detail": error.detail}, status=status_code)

    return Response({"reply": plan["reply"], "plan": {"actions": plan["actions"]}})
