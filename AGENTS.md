# Loopie — Agent Instructions

## 1. Architecture

Use one consistent **feature-based architecture**. Inspect the current project first and reuse its established conventions, aliases, dependencies and working code. Do not introduce a second architecture or reorganize unrelated features.

Target structure (adapt existing paths; create directories only when needed):

```text
src/
├── app/                       # router, providers, route guards, query client
├── shared/
│   ├── api/
│   ├── components/
│   ├── constants/
│   ├── hooks/
│   ├── mocks/
│   ├── stors/
│   ├── utils/
├── layouts/                   # storefront and admin layouts
├── features/
│   ├── auth/
│   ├── shop/
│   ├── cart/
│   ├── checkout/
│   ├── account/
│   ├── admin/
│   │   ├── overview/
│   │   ├── orders/
│   │   ├── products/
│   │   ├── users/
│   │   ├── services/
│   │   ├── analytics/
│   │   ├── notifications/
│   │   └── settings/
│   └── ...                    # other existing storefront/
```

Use the same internal structure for dashboard features, for example:

```text
features/dashboard/notifications/
├── pages/
│   └── NotificationsPage.tsx
├── components/
│   ├── NotificationList.tsx
│   ├── NotificationItem.tsx
│   └── TasksList.tsx
├── hooks/
│   ├── useNotifications.ts
│   └── useNotificationMutations.ts
├── api/
│   └── notifications.api.ts
├── types/
│   └── notification.types.ts
└── mocks/
    └── notifications.mock.ts
```

Optional folders: `schemas/`, `utils/`, `constants/`, `store/`, `tests/`. Add them only for actual needs. A small feature does not need every folder. Keep existing test and localization conventions; do not create parallel systems.

## 2. Responsibilities

| Location             | Responsibility                                                                                     |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| `pages/`             | Route-level composition and coordination; no large inline forms, tables or network implementation. |
| `components/`        | Feature-specific UI, forms, dialogs, tables and presentation.                                      |
| `hooks/`             | Queries, mutations, filter state and reusable feature logic.                                       |
| `api/`               | Typed request/service functions; no React components or UI state.                                  |
| `types/`             | Feature-specific types and DTOs; reuse canonical domain types.                                     |
| `schemas/`           | Form validation schemas.                                                                           |
| `utils/`             | Pure feature-specific helpers.                                                                     |
| `mocks/`             | Typed fixtures and mock services, isolated from UI.                                                |
| `store/`             | Feature client state only when justified; never duplicate server cache.                            |
| `components/ui/`     | Generic UI primitives, including existing shadcn components.                                       |
| `components/shared/` | Reusable cross-feature components (e.g. StatCard, DataTable, PageHeader, ConfirmDialog).           |
| `lib/`               | Common infrastructure and helpers, not feature-specific business logic.                            |

- Use PascalCase for React components/pages, `useX` for hooks, and the established naming convention for other files.
- Keep related code together. Do not create one file per tiny helper or split small components unnecessarily.
- Avoid oversized page components, duplicated types/services/styles, circular imports and deep cross-feature imports. Expose a small public interface only where needed.
- Feature code can depend on shared UI and infrastructure; shared code must not depend on admin features. Reuse canonical domain types instead of creating conflicting admin copies.
- Keep routes and providers centralized. Do not put feature logic into layouts.
- If touching a misplaced file, correct only the relevant structure, update imports and verify behavior. Do not perform project-wide refactors without a request.

## 3. UI and data rules

- Reuse existing components, Tailwind CSS, shadcn/ui and semantic design tokens. Extend existing variants before creating new components. Match existing dashboard pages.
- Support existing Arabic RTL, light/dark themes, responsive layouts, accessibility, and loading/empty/error states.
- Use existing TanStack Query and form libraries if present. Keep server state in query cache, local state in components/hooks, and global client state only where needed.
- Centralize query keys using existing conventions; invalidate affected list/detail/stats queries after mutations.
- Do not invent backend endpoints. Use typed mock adapters if contracts are unavailable, and keep mocks out of production behavior. Never import fixture data directly into pages or UI components.
- Roles are only `user` and `admin`. A user may buy and sell; a seller profile is not a separate role. Reuse the admin guard; backend authorization is mandatory for real administrative actions.
- Keep the eight approved admin sections. Do not add features beyond the current task.

## 4. Token-efficient workflow

1. Read these instructions and the current task. Read only the relevant requirements, feature files, and reusable components.
2. Reuse existing code; make the smallest complete changes. Do not repeatedly scan the repository, reread unchanged large files, or generate lengthy plans.
3. Avoid extra dependencies, speculative abstractions, duplicate documentation, excessive comments, unrelated cleanup and unrequested features.
4. Verify affected functionality and run available lint, type-check and build commands (targeted checks when practical; broader checks before completion). Report actual results and blockers.
5. Keep progress and final summary concise: changes, validation results, missing backend contracts and any relevant structural changes. Do not dump full file contents or repository trees unless requested.

Treat these rules as mandatory for every task. If the existing codebase differs from the suggested tree, preserve working conventions and apply the responsibilities above consistently. Do not reset the setup.
