# بنية Loopie

المشروع منظّم حسب الميزة. كل ميزة تملك صفحاتها وبياناتها، والمكوّنات العامة والبنية التحتية لها مصادر مشتركة.

```text
src/
  app/
    providers/            React Router, QueryClientProvider, session lifecycle
    router/
      guards/             GuestAccess, AuthGuard, StorefrontAccess
      AppRoutes.jsx       Route composition and lazy loading
      paths.js            Shared URL constants
  layouts/                Storefront navigation and footer
  features/
    auth/
    home/sections/
    products/
    cart/
    favorites/
    profile/
    account/
    rental/
    seller/
    contact/
    story/
    dashboard/
      features/           Dashboard domains such as orders and inventory
      layouts/
      pages/
      ui/                 Dashboard-specific compositions
  shared/
    api/                  Common request helpers and storefront query keys
    components/ui/        Shared UI primitives
    mocks/                Shared fixtures and mock utilities
  lib/
    api/                  Axios instance, configuration, errors, mock adapter
    query/                Shared query client
  assets/                 Cross-feature assets
  styles/theme.css        Tailwind theme and font tokens
```

## حدود الميزات

- `pages/` للصفحات المرتبطة بالمسارات. أقسام الهوم التي تُعرض ضمن الصفحة موجودة في `home/sections/`.
- `components/` للعرض والفورمات التابعة للميزة. استورد مكوّنات مثل Button وDialog وInput مباشرة من `@/shared/components/ui` حسب اسم الملف.
- `api/` لعقود الطلبات والتحويلات وقراءة بيانات المحاكاة. `hooks/` يربطها بـReact Query، و`store/` لحالة العميل التي تحتاج مشاركة بين الشاشات.
- أضف `schemas/` و`utils/` و`constants/` و`mocks/` و`tests/` و`assets/` عندما يوجد محتوى فعلي لها. ضع أصول الميزة بجانبها، والملفات التي تستخدمها أكثر من ميزة ضمن `src/assets/`.
- استخدم PascalCase لمكوّنات React وصفحاتها، و`useX` للـHooks، وkebab-case للمجلدات والأصول والأدوات العامة الجديدة. حافظ على أسماء العقود والمفاتيح الموجودة عند النقل.
- عند مشاركة تفاصيل منتج بين الهوم والمفضلة والبروفايل، استورد من ميزة `products`. إذا كانت القطعة من بيانات قديمة بمعرّف رقمي، استخدم `listLegacyProductPreviews` من طبقة المنتجات.

## المسارات والمصادقة

- سجّل المسارات في `AppRoutes.jsx` وأضف روابطها المتكرّرة في `paths.js`. تحميل الصفحات حسب المسار يخفّف الحزمة الأولى.
- الحراس في `app/router/guards` مسؤولون عن استعادة الجلسة والوصول حسب الدور وسلوك صفحات الزائر. عمليات الإدارة تتطلب تفويضاً من الخادم عند استخدام الـAPI الفعلي.
- جلسة المصادقة في `auth/store/authStore.js`. `auth/store/demoSession.js` يدعم جلسات المحاكاة القديمة، وقائمة الحسابات التجريبية معزولة في `auth/mocks`. تثبّت إعدادات التحويل والـAPI حسب [دليل المصادقة](src/features/auth/README.md).

## المكتبات والبيانات

- **React Query** لبيانات الخادم والـmutations. عرّف مفاتيح الاستعلامات مرة في طبقة البيانات وأبطل الكاش المتأثر بعد نجاح التعديل.
- **Axios** عبر الـinstance الوحيد في `lib/api/apiClient.js`. استخدم المساعد الموافق لعقد الميزة، وخلي تحميل المحاكاة في طبقة البيانات. تبقى ملفات `mocks/` مصدر الـfixtures، والواجهات تقرأ البيانات عبر الـAPI أو الـHooks.
- **Zustand** للجلسة والسلة والمفضلة وحالة العميل المشتركة. حافظ على مفاتيح التخزين الحالية لتظل البيانات القديمة قابلة للقراءة.
- **React Hook Form وZod** للفورمات والتحقق. الفورمات الأصلية التي تعتمد على قيود المتصفح أو `FormData` ما زالت تستخدم نفس طريقة الإرسال حفاظاً على سلوكها وعقود رفع الملفات.
- **React Router** للروابط والتنقّل والحماية، و**Tailwind CSS** مع توكنز `src/styles/theme.css` للتصميم. استخدم `cn()` وCVA للـvariants الموجودة.
- استخدم **Motion** للحركات المركبة، وTailwind للانتقالات البسيطة. راعِ تقليل الحركة. **Lucide React** هو مصدر الأيقونات الأساسي، مع الإبقاء على أيقونات العلامات التجارية الموجودة من Tabler.

## الفحوصات

```sh
npm test
npm run lint
npm run build
```

الاختبارات موجودة في `tests/` التابعة للميزة. يشغّل `npm test` المجموعة بالتسلسل لأن عدة ملفات تهيّئ Vite لاختبار المحاكاة وعقود الـAPI.
