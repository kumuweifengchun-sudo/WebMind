from __future__ import annotations

from typing import Any


class ActionPlanError(ValueError):
    def __init__(self, code: str, detail: str):
        super().__init__(detail)
        self.code = code
        self.detail = detail


ALLOWED_ROUTES = {"/", "/login", "/blog"}
ALLOWED_BLOG_POST_IDS = {
    "intent-aware-navigation",
    "controlled-actions",
    "dataset-first-analysis",
    "demo-dashboard-rhythm",
    "phase-one-boundary",
    "chart-spec-contract",
}
REGISTERED_HIGHLIGHT_TARGETS = {
    "home-hero",
    "capability-understand-goals",
    "capability-controlled-actions",
    "capability-data-analysis",
    "login-card",
    "blog-toolbar",
    "blog-featured-post",
}
ACTION_TYPES = {
    "navigate",
    "highlightElement",
    "openBlogPreview",
    "openForgotPasswordModal",
    "focusLoginAccount",
}


def normalize_action_plan(raw_plan: dict[str, Any]) -> dict[str, Any]:
    if not isinstance(raw_plan, dict):
        raise ActionPlanError("invalid_plan", "AI response must be a JSON object.")

    reply = raw_plan.get("reply")
    actions = raw_plan.get("actions")
    if not isinstance(reply, str) or not reply.strip():
        raise ActionPlanError("invalid_reply", "AI response must include a non-empty reply.")
    if not isinstance(actions, list):
        raise ActionPlanError("invalid_actions", "AI response must include an actions array.")
    if len(actions) > 5:
        raise ActionPlanError("too_many_actions", "AI response may include at most five actions.")

    normalized_actions = [_normalize_action(action) for action in actions]
    return {"reply": reply.strip(), "actions": normalized_actions}


def _normalize_action(action: Any) -> dict[str, Any]:
    if not isinstance(action, dict):
        raise ActionPlanError("invalid_action", "Every action must be a JSON object.")

    action_type = action.get("type")
    if action_type not in ACTION_TYPES:
        raise ActionPlanError("unknown_action", f"Unsupported action type: {action_type}")

    if action_type == "navigate":
        target = action.get("target")
        if target not in ALLOWED_ROUTES:
            raise ActionPlanError("unknown_route", f"Unsupported route: {target}")
        return {"type": "navigate", "target": target}

    if action_type == "highlightElement":
        target = action.get("target")
        if target not in REGISTERED_HIGHLIGHT_TARGETS:
            raise ActionPlanError("unknown_target", f"Unsupported highlight target: {target}")
        return {"type": "highlightElement", "target": target}

    if action_type == "openBlogPreview":
        post_id = action.get("postId")
        if post_id not in ALLOWED_BLOG_POST_IDS:
            raise ActionPlanError("unknown_blog_post", f"Unsupported blog post id: {post_id}")
        return {"type": "openBlogPreview", "postId": post_id}

    return {"type": action_type}


def build_system_prompt() -> str:
    return """
你是 WebMind 的页面动作编排器。你必须只输出合法 json object，不要输出 Markdown，不要输出代码块，不要输出额外解释。

规则：
1. 只能使用已注册的低风险动作，不能自由点击 DOM，不能删除、编辑、导出、审批、支付或生成 SQL。
2. navigate 的 target 只能是 "/", "/login", "/blog"。
3. openBlogPreview 的 postId 必须来自已注册博客文章。
4. highlightElement 的 target 必须来自已注册页面目标。
5. 如果用户请求超出能力范围，reply 中解释限制，并返回空 actions。

可用页面：
- / 首页：产品定位、能力卡片、API 状态。
- /login 登录页：账号输入、密码输入、忘记密码弹窗。
- /blog 个人博客页：文章搜索、筛选、精选文章预览抽屉。

EXAMPLE JSON OUTPUT:
{
  "reply": "我会打开个人博客并预览精选文章。",
  "actions": [
    {"type": "navigate", "target": "/blog"},
    {"type": "openBlogPreview", "postId": "intent-aware-navigation"}
  ]
}
""".strip()


def build_user_prompt(message: str, current_path: str) -> str:
    return f"当前路径：{current_path}\n用户请求：{message}\n请返回 json 动作计划。"
