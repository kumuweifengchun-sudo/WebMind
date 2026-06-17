import os
import json
from types import SimpleNamespace
from unittest.mock import patch

import httpx
from openai import BadRequestError
from django.test import TestCase
from rest_framework.test import APIClient

from .ai_actions import ActionPlanError, normalize_action_plan
from .deepseek_planner import create_ai_action_plan


class AIActionPlanTests(TestCase):
    def test_normalizes_valid_action_plan(self):
        plan = normalize_action_plan(
            {
                "reply": "我会打开博客并预览精选文章。",
                "actions": [
                    {"type": "navigate", "target": "/blog"},
                    {"type": "openBlogPreview", "postId": "intent-aware-navigation"},
                ],
            }
        )

        self.assertEqual(plan["actions"][0], {"type": "navigate", "target": "/blog"})
        self.assertEqual(plan["actions"][1]["postId"], "intent-aware-navigation")

    def test_rejects_unknown_route(self):
        with self.assertRaises(ActionPlanError):
            normalize_action_plan({"reply": "x", "actions": [{"type": "navigate", "target": "/admin"}]})

    def test_rejects_unknown_action(self):
        with self.assertRaises(ActionPlanError):
            normalize_action_plan({"reply": "x", "actions": [{"type": "deleteEverything"}]})

    @patch.dict(os.environ, {"DEEPSEEK_API_KEY": "test-key"}, clear=True)
    @patch("core.deepseek_planner.OpenAI")
    def test_deepseek_json_response_is_normalized(self, openai_cls):
        openai_cls.return_value.chat.completions.create.return_value = SimpleNamespace(
            choices=[
                SimpleNamespace(
                    message=SimpleNamespace(
                        content=json.dumps(
                            {
                                "reply": "我会打开登录页。",
                                "actions": [{"type": "navigate", "target": "/login"}],
                            }
                        )
                    )
                )
            ]
        )

        plan = create_ai_action_plan("打开登录页", "/")

        self.assertEqual(plan["reply"], "我会打开登录页。")
        self.assertEqual(plan["actions"], [{"type": "navigate", "target": "/login"}])
        openai_cls.assert_called_once_with(api_key="test-key", base_url="https://api.deepseek.com")
        call_kwargs = openai_cls.return_value.chat.completions.create.call_args.kwargs
        self.assertEqual(call_kwargs["response_format"], {"type": "json_object"})
        self.assertIn("json", call_kwargs["messages"][0]["content"].lower())

    @patch.dict(os.environ, {"ANTHROPIC_API_KEY": "legacy-key"}, clear=True)
    @patch("core.deepseek_planner.OpenAI")
    def test_legacy_anthropic_key_is_supported_as_fallback(self, openai_cls):
        openai_cls.return_value.chat.completions.create.return_value = SimpleNamespace(
            choices=[
                SimpleNamespace(
                    message=SimpleNamespace(
                        content=json.dumps(
                            {
                                "reply": "我会打开登录页。",
                                "actions": [{"type": "navigate", "target": "/login"}],
                            }
                        )
                    )
                )
            ]
        )

        create_ai_action_plan("打开登录页", "/")

        openai_cls.assert_called_once_with(api_key="legacy-key", base_url="https://api.deepseek.com")

    @patch.dict(os.environ, {"DEEPSEEK_API_KEY": "test-key"}, clear=True)
    @patch("core.deepseek_planner.OpenAI")
    def test_deepseek_empty_content_is_safe_error(self, openai_cls):
        openai_cls.return_value.chat.completions.create.return_value = SimpleNamespace(
            choices=[SimpleNamespace(message=SimpleNamespace(content=""))]
        )

        with self.assertRaises(ActionPlanError):
            create_ai_action_plan("打开登录页", "/")

    @patch.dict(os.environ, {"DEEPSEEK_API_KEY": "test-key"}, clear=True)
    @patch("core.deepseek_planner.OpenAI")
    def test_invalid_json_content_is_safe_error(self, openai_cls):
        openai_cls.return_value.chat.completions.create.return_value = SimpleNamespace(
            choices=[SimpleNamespace(message=SimpleNamespace(content="{not json"))]
        )

        with self.assertRaises(ActionPlanError) as context:
            create_ai_action_plan("打开登录页", "/")

        self.assertEqual(context.exception.code, "invalid_ai_json")

    @patch.dict(os.environ, {"DEEPSEEK_API_KEY": "test-key"}, clear=True)
    @patch("core.deepseek_planner.OpenAI")
    def test_provider_bad_request_is_safe_error(self, openai_cls):
        request = httpx.Request("POST", "https://api.deepseek.com/chat/completions")
        response = httpx.Response(
            400,
            request=request,
            json={"error": {"message": "response_format error"}},
        )
        openai_cls.return_value.chat.completions.create.side_effect = BadRequestError(
            "bad request",
            response=response,
            body=response.json(),
        )

        with self.assertRaises(ActionPlanError) as context:
            create_ai_action_plan("打开登录页", "/")

        self.assertEqual(context.exception.code, "ai_provider_error")
        self.assertEqual(context.exception.detail, "response_format error")

    @patch.dict(os.environ, {"DEEPSEEK_API_KEY": "test-key"}, clear=True)
    @patch("core.deepseek_planner.OpenAI")
    def test_json_content_still_passes_action_whitelist(self, openai_cls):
        openai_cls.return_value.chat.completions.create.return_value = SimpleNamespace(
            choices=[
                SimpleNamespace(
                    message=SimpleNamespace(
                        content=json.dumps(
                            {
                                "reply": "危险动作已拒绝。",
                                "actions": [{"type": "deleteEverything"}],
                            }
                        )
                    )
                )
            ]
        )

        with self.assertRaises(ActionPlanError) as context:
            create_ai_action_plan("删除所有数据", "/")

        self.assertEqual(context.exception.code, "unknown_action")


class AIPlanEndpointTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_rejects_empty_message(self):
        response = self.client.post("/api/ai/plan/", {"message": "", "current_path": "/"}, format="json")

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["error"], "message_required")

    @patch.dict(os.environ, {}, clear=True)
    def test_missing_api_key_returns_safe_configuration_error(self):
        response = self.client.post("/api/ai/plan/", {"message": "打开博客", "current_path": "/"}, format="json")

        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.data["error"], "ai_not_configured")

    @patch("core.views.create_ai_action_plan")
    def test_returns_valid_plan_from_service(self, create_plan):
        create_plan.return_value = {
            "reply": "我会打开博客。",
            "actions": [{"type": "navigate", "target": "/blog"}],
        }

        response = self.client.post("/api/ai/plan/", {"message": "打开博客", "current_path": "/"}, format="json")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["plan"]["actions"][0]["target"], "/blog")

    @patch("core.views.create_ai_action_plan")
    def test_provider_error_returns_bad_gateway(self, create_plan):
        create_plan.side_effect = ActionPlanError("ai_provider_error", "provider rejected request")

        response = self.client.post("/api/ai/plan/", {"message": "打开博客", "current_path": "/"}, format="json")

        self.assertEqual(response.status_code, 502)
        self.assertEqual(response.data["error"], "ai_provider_error")
