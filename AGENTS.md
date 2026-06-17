# AGENTS.md

## Project Environment

- Project: WebMind
- Current Node.js version: v22.11.0
- Current Bun version: 1.3.14
- Current Python version: 3.12.9
- Current uv version: 0.11.7

## Runtime Policy

- This machine has multiple Node.js versions installed.
- This project must use Node.js `v22.11.0`.
- If the current Node.js version is not `v22.11.0`, switch versions first:

```powershell
nvm use 22.11.0
```

- Other local projects may use Node.js `v14.21.3`; do not carry that default into WebMind.
- Use Bun for all frontend dependency and script commands.
- Use uv for all Python backend dependency and script commands.

## Service Startup Policy

- Do not start frontend or backend services unless the user explicitly asks for it.
- In most cases, services are started by the user; agents should provide accurate commands and necessary notes only.
- If the user explicitly asks to start services, check port usage first and report the service URL, startup method, and any issues in the final response.

## Common Commands

Frontend:

```powershell
cd web
bun install
bun run dev
bun run build
```

Backend:

```powershell
cd backend
uv sync
uv run python manage.py check
uv run python manage.py runserver
```

## Testing Requirements

- For feature additions, removals, or changes, the development order must be: define the user requirement boundaries and constraints, write the corresponding test file, write the feature code, then try to pass the tests. Documentation-only changes do not require tests.
- When adding, removing, or changing a feature, add or update the corresponding test file at the same time.
- After completing a feature change, run the relevant tests and make sure they pass.
- If the current module does not have a configured test framework, state in the plan or implementation notes whether the test framework should be added, or explain that only existing checks can be run.
- Frontend changes should run the relevant type check, build, or configured test command.
- Backend changes should run Django check, relevant unit tests, or configured test commands.
- Do not change implementation without adding or updating tests unless the user explicitly asks to skip tests.

## Documentation Priority

- `README.md` is the project entry point. Keep it concise and focused on positioning, startup, and documentation navigation.
- The root goals document is the original product-goal source. Do not delete or rewrite it unless explicitly requested.
- `docs/PROJECT_OVERVIEW.md` records product positioning, MVP scope, and out-of-scope items.
- `docs/RESPONSIBILITIES.md` explains module responsibilities and collaboration boundaries.
- `docs/ROADMAP.md` explains development phases and delivery priorities.

## Phase 1 Development Boundary

Phase 1 focuses on a controlled demo:

- Page navigation
- Feature entry discovery
- Opening modals or drawers
- Highlighting feature entry points
- Natural-language filtering
- Current-list analysis
- Chart display
- Summary generation
- Simple confirmation and operation-log structure

Avoid implementing these in Phase 1:

- High-risk automatic operations such as delete, batch edit, approval, or payment
- Sensitive data export
- AI-generated direct SQL
- Free-form AI DOM clicking
- Cross-system automation
- Complex multi-step workflow creation

## Security Principles

- AI may only call registered Actions; it must not freely operate on the page DOM.
- Page capabilities must be explicitly declared through Page Manifest.
- Data analysis must use controlled data structures exposed through Dataset API. Do not pass DOM tables directly to AI.
- Charts must be rendered from controlled Chart Specs. Do not allow AI to generate arbitrary executable frontend code.
- Medium-risk and high-risk operations must reserve permission checks, second confirmation, and operation logs.

## Design Quality Requirements

- When designing a feature or page, consider performance, security, maintainability, and testability.
- Frontend pages should avoid unnecessary global state, repeated rendering, and oversized component files.
- Backend APIs should clearly define input, output, permission, error-handling, and logging boundaries.
- When user data, business operations, or analysis results are involved, prioritize permission control, data masking, and audit records.
- Feature design should follow standard project design patterns and avoid temporary-script style, tightly coupled, or hard-to-extend implementations.
- Pages and features should reuse existing patterns first; new patterns must have a clear reason.

## File and Directory Responsibilities

- Every file must have a clear and single responsibility.
- Do not put multiple features, pages, or business domains into one file.
- Do not mix unrelated pages, components, services, types, utilities, and tests in the same folder.
- New functionality should live under the correct business domain or technical boundary, such as components, pages, hooks, services, types, utils, and tests.
- Folder names should express responsibility clearly. Avoid vague temporary directory names.

## Single-File Size Control

- Do not put too much content into a single file.
- If a file handles page rendering, state management, data requests, type definitions, and utility logic at the same time, split it by responsibility.
- When content grows too large, split it into components, hooks, services, types, utils, tests, or other responsibility-based files.
- Page files should mainly compose smaller modules. Complex business logic should move into dedicated modules.
- Test files should match the responsibility of the module under test. Avoid one test file covering too many unrelated features.

## Project Structure Policy

- Keep the overall working directory structure and file locations clear.
- Frontend pages, shared components, feature components, API calls, type definitions, and tests should be separated by responsibility.
- Backend apps, views, serializers, services, tests, and configuration should follow Django project conventions.
- Before adding a cross-module capability, clarify whether it belongs to the Web frontend, Django backend, AI orchestration layer, data analysis layer, or security audit layer.
- If a directory starts carrying multiple responsibilities, split it or add a clear subdirectory explanation.

## Collaboration Rules

- Before implementation, define the user requirement boundaries, constraints, inputs, outputs, risks, and acceptance criteria.
- New features should update the relevant documentation before implementation.
- When a change touches WebMind capability boundaries, confirm whether it belongs to Phase 1 scope.
- Use Bun for frontend commands.
- Use uv for backend commands.
- Keep `README.md` concise and move long-form explanations into `docs/`.
- When modifying, deleting, or adding functionality, maintain tests and documentation together.
- Do not start services just for verification. Start services only when the user explicitly asks for it.

