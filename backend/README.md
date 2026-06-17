# WebMind Backend

Django + Django REST Framework API for WebMind, managed with uv.

## Commands

```powershell
uv sync
uv run python manage.py check
uv run python manage.py runserver
```

## Health Check

```text
GET /api/health/
```

```json
{"status":"ok","service":"webmind-api"}
```

