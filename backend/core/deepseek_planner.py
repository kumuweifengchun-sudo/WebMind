from __future__ import annotations

import json
import os
from typing import Any

from openai import APIStatusError, OpenAI, OpenAIError

from .ai_actions import ActionPlanError, build_system_prompt, build_user_prompt, normalize_action_plan


def create_ai_action_plan(message: str, current_path: str) -> dict[str, Any]:
    api_key = _get_api_key()
    if not api_key:
        raise ActionPlanError("ai_not_configured", "DEEPSEEK_API_KEY is not configured.")

    client = OpenAI(
        api_key=api_key,
        base_url=os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com"),
    )
    try:
        response = client.chat.completions.create(
            model=os.getenv("DEEPSEEK_MODEL", "deepseek-v4-pro"),
            max_tokens=int(os.getenv("DEEPSEEK_MAX_TOKENS", "1200")),
            temperature=float(os.getenv("DEEPSEEK_TEMPERATURE", "0.1")),
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": build_system_prompt()},
                {"role": "user", "content": build_user_prompt(message, current_path)},
            ],
        )
    except APIStatusError as error:
        raise ActionPlanError("ai_provider_error", _format_provider_error(error)) from error
    except OpenAIError as error:
        raise ActionPlanError("ai_provider_error", str(error)) from error

    raw_plan = _extract_json_content(response)
    return normalize_action_plan(raw_plan)


def _get_api_key() -> str | None:
    return os.getenv("DEEPSEEK_API_KEY") or os.getenv("ANTHROPIC_API_KEY")


def _extract_json_content(response: Any) -> dict[str, Any]:
    choices = getattr(response, "choices", None)
    if not choices:
        raise ActionPlanError("empty_ai_content", "DeepSeek returned no choices.")

    message = getattr(choices[0], "message", None)
    content = getattr(message, "content", None) if message is not None else None
    if isinstance(message, dict):
        content = message.get("content")

    if not isinstance(content, str) or not content.strip():
        raise ActionPlanError("empty_ai_content", "DeepSeek returned empty content.")

    try:
        raw_plan = json.loads(content)
    except json.JSONDecodeError as error:
        raise ActionPlanError("invalid_ai_json", "DeepSeek returned invalid JSON content.") from error

    if not isinstance(raw_plan, dict):
        raise ActionPlanError("invalid_ai_json", "DeepSeek JSON content must be an object.")

    return raw_plan


def _format_provider_error(error: APIStatusError) -> str:
    body = getattr(error, "body", None)
    if isinstance(body, dict):
        provider_error = body.get("error")
        if isinstance(provider_error, dict) and provider_error.get("message"):
            return str(provider_error["message"])

    return str(error)
