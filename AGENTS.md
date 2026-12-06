# Loopie — Agent Instructions
## 1. Role
Senior Frontend Engineer،

## 2. Architecture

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

## 3. Project Context

Loopie منصة إلكترونية لملابس الأطفال بمفهوم الاقتصاد الدائري: شراء، بيع، تأجير ملابس المناسبات، اشتراكات شهرية، واستبدال المقاسات. تعتمد على نظام نقاط (Points Wallet): المستخدم يسلّم ملابس ويأخذ نقاط ويستخدمها للشراء.

الأدوار: user, admin, delivery_worker. الشغل الحالي خاص بواجهة user فقط.
قسم Products هو الـ Marketplace: تصفح ملابس جديدة ومستعملة، فلترة حسب العمر والطول وحالة القطعة، إضافة للسلة، والشراء بالنقاط.
السعر بالمنتجات يكون بالنقاط (points) مش بعملة، إلا إذا الديزاين الأصلي يعرض غير هيك.

## 4. Tech Stack
Tailwind v4: الإعدادات بالـ CSS عن طريق @theme (مع plugin @tailwindcss/vite)، مش بملف tailwind.config.js.
React Router v7: الاستيراد من react-router (مش react-router-dom).
الكلاسات: استخدم helper اسمه cn() (من clsx + tailwind-merge) بـ src/lib/utils.ts لدمج الكلاسات، وclass-variance-authority (cva) لتعريف variants الكومبوننتس (button, badge ...).
الأيقونات: lucide-react هو الأساس، و@tabler/icons-react فقط إذا الأيقونة مش موجودة بـ lucide. لا تستخدم SVG inline إذا في أيقونة جاهزة.
Radix / Vaul: استخدم radix-ui للكومبوننتس التفاعلية (dialog, dropdown, tabs, accordion ...) وvaul للـ drawer بدل ما تكتبهم من الصفر، مع ستايل Tailwind من عندنا.
الأنيميشن: motion للأنيميشن المعقد، وtw-animate-css للـ animations البسيطة. إذا الأنيميشن بيتحقق بـ CSS transition عادي، لا تستخدم motion.
الكاروسيل: embla-carousel-react + embla-carousel-autoplay (إذا الأصل فيه autoplay).
الإشعارات: sonner للـ toasts.
البيانات: @tanstack/react-query لجلب الداتا، وaxios instance واحد بـ src/lib/ (ممنوع fetch مباشرة أو axios مبعثر بالكومبوننتس). بيانات الـ mock تتقدّم عن طريق نفس الـ hooks بحيث تنبدل بـ API بدون تعديل الـ UI.
الحالة العامة: zustand للـ client state (سلة، فلاتر ...)، وما تستخدم Context لهاد الغرض.
الفورمز: react-hook-form + zod + @hookform/resolvers.
الجداول والـ drag-drop والرسوم: @tanstack/react-table و@dnd-kit/* وrecharts للـ admin بس غالباً، ما تستخدمهم بقسم Products إلا إذا الديزاين الأصلي فيه حاجة فعلية إلهم.
الاستخدام بقدر الحاجة: وجود المكتبة بالمشروع ما يعني تستخدمها. استخدم بس اللي بيحتاجه القسم.

## 5. Responsibilities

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

## 6. UI and data rules

- Reuse existing components, Tailwind CSS, shadcn/ui and semantic design tokens. Extend existing variants before creating new components. Match existing dashboard pages.
- Reuse `DashboardActionDialog` for dashboard action popups. Follow the [dashboard UI reference](src/features/dashboard/ui/README.md) for layout and use `DashboardDetailsSheet` for read-only details.
- Support existing Arabic RTL, light/dark themes, responsive layouts, accessibility, and loading/empty/error states.
- Use existing TanStack Query and form libraries if present. Keep server state in query cache, local state in components/hooks, and global client state only where needed.
- Centralize query keys using existing conventions; invalidate affected list/detail/stats queries after mutations.
- Use [loopie-api.openapi.json](loopie-api.openapi.json) as the API contract for this project. Check the relevant method, path, authentication, parameters, request and response schemas, and documented errors before adding or changing an API integration. If the running API differs from the contract, document the discrepancy before changing the integration.
- Do not invent backend endpoints. Use typed mock adapters if contracts are unavailable, and keep mocks out of production behavior. Never import fixture data directly into pages or UI components.
- Roles are only `user` and `admin`. A user may buy and sell; a seller profile is not a separate role. Reuse the admin guard; backend authorization is mandatory for real administrative actions.
- Keep the eight approved admin sections. Do not add features beyond the current task.

## 7. Token-efficient workflow

1. Read these instructions and the current task. Read only the relevant requirements, feature files, and reusable components.
2. Reuse existing code; make the smallest complete changes. Do not repeatedly scan the repository, reread unchanged large files, or generate lengthy plans.
3. Avoid extra dependencies, speculative abstractions, duplicate documentation, excessive comments, unrelated cleanup and unrequested features.
4. Verify affected functionality and run available lint, type-check and build commands (targeted checks when practical; broader checks before completion). Report actual results and blockers.
5. Keep progress and final summary concise: changes, validation results, missing backend contracts and any relevant structural changes. Do not dump full file contents or repository trees unless requested.

Treat these rules as mandatory for every task. If the existing codebase differs from the suggested tree, preserve working conventions and apply the responsibilities above consistently. Do not reset the setup.


## 8. Styling (Tailwind + Design Tokens)
الألوان
عندي ملف ثيم جاهز بالمشروع (src/theme/<اسم الملف>). هو المصدر الوحيد للألوان. اقرأه أولاً وافهم كل التوكنز.
ممنوع تستخرج الألوان من :root اللي بـ dist، وممنوع تنشئ ألوان جديدة.
إذا لون من الديزاين الأصلي مش موجود بالثيم، اختار أقرب لون من الثيم وسجّل الفرق بقائمة تعرضها عليّ. ما تضيف لون جديد بدون موافقتي.
اربط توكنز الثيم بإعدادات Tailwind (tailwind.config أو @theme إذا v4) بحيث تنستخدم بالكلاسات (bg-primary, text-secondary ...) وبدون تكرار القيم.
ممنوع أي لون hex أو rgb أو arbitrary value (مثل bg-[#fff]) داخل الكومبوننتس.
ما تعدّل على ملف الثيم نفسه إلا بموافقتي.
لا تخلط MUI theme مع Tailwind بنفس الكومبوننتس. اتفق على واحد.
الفونت
الفونتات موجودة بفولدر الفونتس بالمشروع. استخدمها بـ @font-face مع المسارات الصحيحة وfont-display: swap.
ضيف الـ font-family بإعدادات Tailwind (fontFamily) وعرّف كل وزن مستخدم بالتصميم الأصلي.
استخدمها بالكلاسات (font-sans, font-heading ...) وما تكتب font-family بأي كومبوننت.
ممنوع Google Fonts أو أي CDN.
المسافات والـ breakpoints
إذا الأصل فيه breakpoints أو spacing مخصصة، ضيفها بإعدادات Tailwind (screens, spacing) بدل arbitrary values.
حوّل كل الـ CSS الأصلي لـ Tailwind utilities. الـ CSS المعقد (animations, pseudo-elements) يروح بـ @layer components أو @keyframes بالإعدادات، مش بملفات CSS منفصلة لكل كومبوننت.
الـ hover والـ transitions والـ media queries تنحول بنفس القيم (hover:, md:, lg: ...).

## 9. Assets (الصور)
الصور الخاصة بقسم Products فقط → features/products/assets/.
صور المنتجات التجريبية → features/products/assets/mock/ (بيانات مؤقتة، بتنحذف لما نربط الـ API).
الصور المشتركة بين أكثر من فيتشر (لوغو، أيقونات عامة، placeholder) → src/assets/images/ أو src/assets/icons/.
الفونتات → src/assets/fonts/.
انقل الصور من dist لمكانها الصح وحدّث كل المسارات.
سمّي الملفات بأسماء واضحة (kebab-case).
إذا في صور مكررة بالـ dist احتفظ بنسخة وحدة.
إذا صورة مستخدمة بأكثر من فيتشر، اسألني قبل ما تقرر مكانها.

## 10. Design Fidelity
الشكل لازم يطلع مطابق 100% للأصل: ألوان (من الثيم)، خطوط، مسافات، أحجام، hover، transitions.
حافظ على كل الـ media queries.
لا تغيّر أي شي بصري ولا تضيف ستايل جديد إلا للضرورة.
بعد التحويل، قارن النتيجة بالأصل بصرياً على الموبايل والتابلت والديسكتوب وأخبرني بأي فرق


## 11.Rules
قيد ثابت: المشروع يبقى JavaScript بالكامل.
- ممنوع تحوّل أي ملف إلى TypeScript، وممنوع تضيف tsconfig.json أو ملفات .ts / .tsx أو مكتبات types (@types/*).
- ممنوع تقترح الانتقال إلى TypeScript. تجاهل بند TypeScript من ملاحظات المراجعة.
- إذا بدك تضمن شكل بيانات الـ API، استخدم zod schemas (الموجودة أصلاً بالمشروع) أو JSDoc.
- كل الملفات الجديدة تكون .js / .jsx بنفس أسلوب الملفات الحالية.