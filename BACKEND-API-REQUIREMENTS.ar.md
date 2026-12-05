# متطلبات API للوحات Loopie

## حدود العقد

توثّق هذه الوثيقة المسارات النشطة في `/admin` وصفحات المخزون والاشتراكات المتاحة عبر `/dashboard` وتفاعلات العميل اللازمة لها. تدفق التوصيل والاستلام والمحفظة الوارد أدناه مقترح لمرحلة لاحقة في نسخة الفرونت الحالية. مصدرها الموجّه والخدمات ومخططات التحقق الحالية. المصادقة تستخدم HTTP فعلياً من الواجهة. عمليات اللوحات تعتمد على بيانات تجريبية وخدمات محلية وتخزين المتصفح. جميع مسارات الأعمال أدناه **مقترحة** للربط، ويحتاج نشرها إلى تنفيذ خلفي. أمثلة الاستجابة تمثّل الشكل المطلوب للربط.

## المصادقة والصلاحيات

| العقد المستدعى حالياً | جسم الطلب | الاستجابة |
|---|---|---|
| `POST /auth/sign-in` | `{"email":"user@example.com","password":"example"}` أو `phone` بدلاً من `email` | `{"data":{"accessToken":"token","refreshToken":"refresh","user":{"id":"u1","fullName":"Example User","role":"user"}}}` |
| `POST /auth/register` | نفس بيانات الدخول مع `fullName` | نفس شكل الدخول أو `{"data":{"user":{"id":"u1","role":"user"}}}` إذا لم تُنشأ جلسة |
| `POST /auth/refresh` | `{"refreshToken":"refresh"}` أو `{}` عند استخدام cookie | استجابة الدخول مع `accessToken` صالح |
| `POST /auth/sign-out` | `{"refreshToken":"refresh"}` أو `{}` | نجاح إنهاء الجلسة |
| `GET /auth/me` | لا جسم، مع `Authorization: Bearer <token>` | `{"data":{"id":"u1","fullName":"Example User","email":"user@example.com","phone":null,"role":"user"}}` |

المسارات قابلة للتعديل عبر متغيرات البيئة. يدعم الفرونت الحالي `user` لعمليات العميل و`admin` لإدارة اللوحة. دور `delivery_worker` مقترح لقراءة المهام المسندة إلى العامل وبدئها وتأكيد الاستلام، ويحتاج اعتماد نموذج الصلاحيات وإضافته إلى المصادقة والموجّه عند تنفيذ التدفق. الصلاحيات وملكية السجل تُفحص في الخادم عند كل قراءة وتعديل، وتُشتق هوية المنفّذ من الجلسة. يقتصر إسقاط بيانات العامل على المعلومات اللازمة للاستلام.

## اصطلاحات العقود المقترحة

المعرّفات `string` والتواريخ `string` بتنسيق ISO 8601. `?` يعني أن الحقل اختياري و`| null` يعني أنه يقبل قيمة فارغة. تطبّق التصفية قبل الترقيم. حجم الصفحة وترقيمها في القوائم التي تستخدم `page` و`size` يعيدان مثلاً `{"rows":[],"total":0,"page":1,"pages":0,"size":10}`. القوائم التي تصفّي محلياً يمكن أن تُعيد مصفوفة كاملة. عمليات الإنشاء والتعديل تعيد السجل الناتج، والحذف الناجح يمكن أن يعيد `204`.

| HTTP | رمز مقترح | الحالة |
|---|---|---|
| 400 | `INVALID_REQUEST` | معلمات أو JSON غير صالح |
| 401 | `UNAUTHENTICATED` | جلسة غائبة أو منتهية |
| 403 | `FORBIDDEN` | الدور أو ملكية السجل أو الإسناد يمنع العملية |
| 404 | `NOT_FOUND` | السجل غير موجود |
| 409 | `CONFLICT` | تعارض حالة أو مخزون أو مرجع مكرر |
| 422 | `VALIDATION_ERROR` | حقل خارج القيود أو نطاق نقاط غير صالح |

صيغة مقترحة للأخطاء `{"error":{"code":"VALIDATION_ERROR","message":"Points out of range","fields":{"finalPoints":"Out of range"}}}`. تستخدم أخطاء التحقق نفسها عبر الأقسام.

## المنتجات

| المسار المقترح — `admin` | المدخل والنتيجة |
|---|---|
| `GET /admin/products` | `q` للاسم والمعرّف، `sellerId` و`condition` و`status` و`availability`، ونطاقات `ageFrom/ageTo` و`heightFrom/heightTo` و`priceFrom/priceTo` و`dateFrom/dateTo`. الترتيب `sort` حسب `date` أو `price` أو `stock` مع `asc/desc`، الافتراضي `date-desc`. يدعم `page,size` وإحصاءات المنتجات |
| `GET /admin/products/{id}` | المنتج، وسجل النشاط `activity` والطلبات المرتبطة `orderHistory` |
| `POST /admin/products` / `PATCH /admin/products/{id}` | بيانات المنتج والصور الجديدة والمرجع إلى الصور المحتفظ بها. الخادم يحدد البائع من جلسة المسؤول عند الإنشاء ويحافظ على البائع الحالي عند التعديل |
| `POST /admin/products/{id}/actions` | `{"action":"hide"}` يعيد المنتج المحدث. الإجراءات الحالية هي `approve,hide,publish,archive,restore` وتُطبّق حسب حالة المنتج |
| `GET /admin/products/export` | CSV مقترح بنفس البحث والفلاتر والترتيب ويصدّر كامل النتائج المطابقة عبر الصفحات، أو كامل الكتالوج دون فلاتر. لا يعتمد على `page,size`. استجابة `text/csv; charset=utf-8` مع UTF-8 BOM واسم ملف للتنزيل. الخدمة الحالية تولّد CSV محلياً |

مثال حقول الإنشاء قبل إرفاق الصور:

```json
{"name":"Cotton set","description":"Two pieces","condition":"used","price":150,"stock":2,"minAge":6,"maxAge":18,"minHeight":65,"maxHeight":85,"publicationStatus":"published"}
```

مثال سجل في الاستجابة:

```json
{"id":"p1","sellerId":"u1","sellerName":"Example User","name":"Cotton set","description":"Two pieces","condition":"used","price":150,"stock":2,"availableStock":2,"minAge":6,"maxAge":18,"minHeight":65,"maxHeight":85,"status":"published","images":["https://example.com/p1.jpg"],"createdAt":"2026-11-29T09:00:00Z","updatedAt":"2026-11-29T09:00:00Z"}
```

`name,description` نصان غير فارغين بعد القص. `condition` إما `new` أو `used`. `price` رقم موجب و`stock` عدد صحيح غير سالب. العمر بالأشهر والطول بالسنتيمتر، والحد الأعلى لكل نطاق لا يقل عن الأدنى. مجموع الصور 1–5، بحد 5 MB للصورة، JPEG أو PNG أو WebP أو GIF. `publicationStatus?` يحدد حالة النشر المطلوبة. إعداد `marketplace.approval` يؤثر على النشر عند الإنشاء. `availability` يدعم `in,low,out`.

`ProductStatus = "pending" | "published" | "hidden" | "rejected" | "archived"` وفق حالات لوحة المنتجات الحالية. الموافقة `pending → published`، والإخفاء `published → hidden`، وإعادة النشر `hidden → published`، والأرشفة من `pending,published,rejected,hidden` إلى `archived`، والاستعادة `archived → pending`. قيمة `unpublished` تخص حقل `publicationStatus` في نموذج التعديل. اتفقوا على تمثيل نفاد المخزون بالبيع أو الإيجار في بيانات الإتاحة. المخزون المتاح يطرح الوحدات المباعة والمؤجرة دون حجز كل المنتج إذا بقيت وحدات. ينتهي إشغال الإيجار عند اعتماد الإرجاع بعد الفحص. الشراء يتطلب منتجاً منشوراً ومخزوناً متاحاً وسعراً موجباً. تحتفظ الطلبات القديمة بسعر الوحدة المسجل وقت الطلب.

## طلبات الشراء

مسارات `admin` المقترحة: `GET /admin/orders` للقائمة والإحصاءات مع البحث بمعرّف الطلب وبيانات العميل، الحالة، وترقيم النتائج. `GET /admin/orders/{id}` للتفاصيل، `POST /admin/orders` للإنشاء، `PATCH /admin/orders/{id}` لتغيير الحالة فقط، و`DELETE /admin/orders/{id}` للحذف المعروض في الواجهة. يمكن توفير `GET /admin/orders/product-options` للمنتجات القابلة للشراء.

```json
{"customer":{"name":"Example Customer","phone":"+963900000010"},"items":[{"productId":"p1","quantity":1}],"status":"pending","pointsSpent":150}
```

```json
{"id":"o1","customer":{"name":"Example Customer","phone":"+963900000010"},"status":"pending","pointsSpent":150,"createdAt":"2026-11-29T10:00:00Z","items":[{"productId":"p1","quantity":1,"unitPoints":150,"name":"Cotton set","sellerId":"u1","sellerName":"Example User","condition":"used"}]}
```

الاسم 1–100 حرف، والهاتف حتى 32 حرفاً و7–15 رقماً مع رموز الهاتف المسموح بها. بند واحد على الأقل، ومعرّفات المنتجات فريدة داخل الطلب وكمياتها أعداد صحيحة موجبة ضمن المخزون. يحسب الخادم المجموع من الأسعار المعتمدة ويرفض الاختلاف عن `pointsSpent` إن أُرسل. يدعم النموذج مفتاح تكرار للإنشاء. العقد المقترح يرسل المفتاح في ترويسة `Idempotency-Key` ويعيد نتيجة الإنشاء السابقة عند إعادة المحاولة بنفس البيانات. يلزم الاتفاق على مدة الاحتفاظ بالمفتاح ومعالجة إعادة استخدامه مع بيانات مختلفة. `OrderStatus = "pending" | "completed" | "cancelled"`. مثال تعديل `{"status":"completed"}`. الموك يجيز قيم الحالة الثلاث في التعديل دون مصفوفة انتقال إضافية، ويعيد فحص المخزون عند الانتقال إلى `completed`. يُحسب البيع على الطلبات المكتملة. شراء المنتج المنشور من طلب بيع لا يمنح البائع رصيداً آخر.

## عروض البيع ومهام الاستلام

في الفرونت الحالي تنشر موافقة المسؤول عرض البيع مباشرة، ولا يوجد مسار واجهة نشط على `/delivery`. العقود التالية تصف التدفق المقترح للتقييم والإسناد والاستلام وقيد المحفظة. يلزم اعتماد هذا التدفق قبل استبدال الموافقة المباشرة.

`SaleRequestStatus = "pending_review" | "approved" | "awaiting_receipt" | "published" | "rejected"`. طلب البيع يعيد استخدام حقول وصف المنتج ومقاساته وحالته ومخزونه وصوره. حقول الاستجابة الإضافية هي `id,sellerId,sellerName,customerEmail?,status,createdAt,price:number|null,finalPoints:number|null,estimate?,delivery?,task?,receipt?,publishedAt?,rejectionReason?,walletTransaction?`. كل طلب مرتبط ببائع واحد وبحد أقصى بمنتج منشور واحد وحركة إضافة نقاط واحدة. تعرض الإدارة البحث والفصل حسب الحالة، ونطاق التقييم والنقاط النهائية وسبب الرفض. في قائمة العامل تُصفّى المهام حسب الحالة وطريقة التسليم، مع عدادات للحالات الثلاث.

| المسار المقترح | الدور | الطلب والنتيجة |
|---|---|---|
| `POST /me/sale-requests` | `user` | نفس حقول المنتج اللازمة مع الصور، دون `price,finalPoints,publicationStatus`. يرجع الطلب `pending_review` مع `price:null,finalPoints:null` |
| `GET /me/sale-requests` | `user` | طلبات صاحب الجلسة وحركات الاستلام والرصيد مثل `{"requests":[],"transactions":[],"balance":0}` |
| `GET /admin/sale-requests` و`GET /admin/sale-requests/{id}` | `admin` | قائمة أو تفاصيل، مع `q,status,page,size` للقائمة |
| `PATCH /admin/sale-requests/{id}` و`DELETE /admin/sale-requests/{id}` | `admin` | تعديل حقول الوصف والصور أو الحذف في `pending_review` فقط، دون تغيير البائع |
| `POST /admin/sale-requests/{id}/approve` | `admin` | `{"minPoints":100,"maxPoints":180}`؛ يعيد `approved` مع `estimate` |
| `POST /admin/sale-requests/{id}/reject` | `admin` | `{"reason":"Visible fabric damage"}`؛ يعيد `rejected` مع `rejectionReason` |
| `PUT /me/sale-requests/{id}/delivery` | `user` | `{"method":"pickup","information":"Example pickup address"}`؛ يعيد `awaiting_receipt` |
| `GET /admin/delivery-workers` | `admin` | `[{"id":"w1","name":"Example Worker"}]` |
| `PUT /admin/sale-requests/{id}/assignment` | `admin` | `{"workerId":"w1"}`؛ يعيد الطلب مع مهمة `pending` |
| `GET /delivery/tasks` | `delivery_worker` | المهام المسندة للعامل الحالي فقط، مع `taskStatus` و`method` كفلاتر مقترحة |
| `POST /delivery/tasks/{id}/start` | `delivery_worker` | لا جسم؛ يعيد المهمة `in_progress` |
| `POST /delivery/tasks/{id}/confirm-receipt` | `delivery_worker` | `{"finalPoints":150,"notes":"Inspected at handover"}`؛ يعيد نتيجة التأكيد المحفوظة |

**معاينة صور العرض في الإدارة**

عقد Swagger الحالي يعيد `images[].id` و`storageKey` و`sortOrder` ضمن عرض البيع. يلزم توثيق طريقة قراءة ملف الصورة لصلاحية الإدارة قبل النشر، مثل رابط معاينة معتمد في الاستجابة أو مسار تنزيل محمي للإدارة. مسار الوسائط العام موثّق للكتالوج، ومسار صور `/me/sale-requests` مخصّص لحساب المستخدم. طلب `GET` للرابط الذي تولّده اللوحة من `storageKey` لصورة العرض قيد المراجعة أعاد `404` برسالة `Image not found` من الخادم.

1. يرسل العميل البيانات والصور. يعيّن الخادم البائع من الجلسة.
2. يوافق المسؤول فقط من `pending_review` بعد التحقق من اكتمال المنتج والصور. يجب أن يكون الحدّان عددين صحيحين موجبين آمنين و`minPoints <= maxPoints`. تعرض واجهة العميل النطاق عقب الموافقة. الرفض من الحالة نفسها مع سبب غير فارغ حتى 500 حرف يظهر للعميل. لا نشر ولا رصيد في المراجعة.
3. يختار صاحب الطلب في `approved` طريقة `pickup` من عنوانه أو `dropoff` عند نقطة البيع. `information` غير فارغ وحتى 500 حرف. بعدها يعيّن المسؤول حساباً بدور `delivery_worker`. إعادة الإسناد ممكنة ما دامت المهمة `pending`. لا يرسل التعيين أي حقول مالية.
4. يبدأ العامل المعيّن المهمة `pending → in_progress`. يرى الصور والوصف والمقاس وحالة القطعة وبيانات البائع اللازمة والتسليم والنطاق للقراءة. تأكيد الاستلام يتطلب `awaiting_receipt` ومهمة `in_progress`، وتقييماً صحيحاً موجباً ضمن النطاق شاملاً الحدين. `notes?` حتى 500 حرف.
5. في معاملة خلفية واحدة تُسجّل واقعة الاستلام، وتكتمل المهمة، وينشر المنتج بالبائع الأصلي مع `price = finalPoints` في حقل السعر الحالي، ويتحول الطلب إلى `published` ويُضاف مقدار `finalPoints` لمحفظة البائع مرة واحدة. تتم قراءة سعر المنتج من السجل المخزّن بعد تحديث الصفحة. عند تكرار الطلب أو التزامن يعيد الخادم النتيجة السابقة دون تغيير السعر أو تكرار المنتج أو القيد. اربط قيد المحفظة ومرجع المنتج بطلب البيع بقيود تفرد. اعرض نتيجة التقييم للعميل بعد نجاح المعاملة، وحدّث قوائم المنتجات والطلبات والمهام والإشعارات والمحفظة.

```json
{"id":"s1","status":"published","price":150,"finalPoints":150,"estimate":{"minPoints":100,"maxPoints":180},"delivery":{"method":"pickup","information":"Example pickup address"},"task":{"workerId":"w1","workerName":"Example Worker","status":"completed"},"receipt":{"at":"2026-11-29T12:00:00Z","confirmedBy":"Example Worker","notes":"Inspected at handover"},"walletTransaction":{"id":"sale-credit:s1","referenceId":"s1","customerId":"u1","type":"sale_receipt","direction":"credit","unit":"points","amount":150,"createdAt":"2026-11-29T12:00:00Z"}}
```

مثال إسقاط العامل في القائمة قبل التأكيد:

```json
[{"id":"s1","name":"Cotton set","description":"Two pieces","images":["https://example.com/p1.jpg"],"condition":"used","stock":2,"minAge":6,"maxAge":18,"minHeight":65,"maxHeight":85,"sellerName":"Example User","customerEmail":"user@example.com","delivery":{"method":"pickup","information":"Example address"},"estimate":{"minPoints":100,"maxPoints":180},"taskStatus":"in_progress","finalPoints":null}]
```

## النظرة العامة والإشعارات

| المسار المقترح — `admin` | الاستخدام |
|---|---|
| `GET /admin/overview?days=30` | الفترات `7,30,90`، الافتراضي 30. يعيد `confirmed,items,points,users,listings,active` كعدادات، و`daysData` كسلسلة يومية، و`recent` لأحدث خمسة طلبات، و`tasks,conditions,services` للملخصات التشغيلية والتوزيعات |
| `GET /admin/tasks` | المهام التشغيلية المشتقة مرتبة بالأحدث. يمكن تصفيتها حسب `completed` |
| `GET /admin/notifications` | كل الإشعارات أو غير المقروءة عبر `read=false` كمقترح. عداد غير المقروء لكل حساب |
| `POST /admin/notifications/read` | `{"ids":["orders:o1"]}` لتعليم إشعار أو مجموعة. تعليم الكل يرسل معرّفات المجموعة من القائمة. العملية قابلة للتكرار |

```json
{"confirmed":1,"items":2,"points":300,"users":15,"listings":20,"active":3,"daysData":[{"day":"2026-11-29","count":1}],"recent":[],"tasks":[],"conditions":[["used",2]],"services":[]}
```

```json
{"rows":[{"id":"orders:o1","title":"Follow up on order","reference":"o1","type":"Order follow-up","completed":false,"timestamp":"2026-11-29T10:00:00Z","href":"/admin/orders?q=o1","description":"Order follow-up · o1","read":false}],"unreadCount":1}
```

المهمة تحمل نفس الحقول المشتركة حتى `href?`، والإشعار يضيف `description,read`. الحالة مشتقة من أصل السجل. طلب الشراء المكتمل أو الملغى ينهي مهمة المتابعة، وعروض `pending_review` تنشئ مهمة المراجعة، وعروض `awaiting_receipt` غير المسندة تنشئ مهمة الإسناد. تدخل بيانات عمليات توصيل الصناديق وتبديل المقاس في الملخص الحالي. حفظ القراءة في الموك خاص بالحساب والجلسة. مهمة الإدارة المشتقة تختلف عن مهمة العامل المسندة. تنبيهات العميل في تدفق البيع تستند إلى حالة طلبه وبيانات التقييم والرفض والقيد؛ قناة إرسال مستقلة لم تُربط.

## المستخدمون

`admin` فقط. `GET /admin/users` يدعم `q,role,seller,page,size` كمفاتيح عقد مقترحة للبحث وتصفية الدور وعلامة البائع والترقيم. يعيد السجلات و`userSummary:{accounts,admins,sellers}`. `GET /admin/users/{id}` للتفاصيل. إنشاء مسؤول عبر `POST /admin/users/admins` مع `{"name":"Example Admin","email":"admin@example.com"}`، وتعديل الاسم والمدينة عبر `PATCH /admin/users/{id}` مع `{"name":"Example User","city":"Damascus"}`، و`DELETE /admin/users/{id}` للإزالة. لا يعرض النموذج تعديل الدور. الاسم غير فارغ، والبريد صالح وغير مكرر عند إضافة المسؤول. لا يُحذف الحساب الإداري الحالي. صفة البائع ناتجة عن ملف البائع وليست دوراً.

```json
{"id":"u1","name":"Example User","email":"user@example.com","role":"user","city":"Damascus","sellerProfile":null}
```

## الخدمات

### صناديق الملابس

`admin` يقرأ `GET /admin/boxes` و`GET /admin/boxes/options`، وينشئ عبر `POST /admin/boxes` ويعدّل عبر `PATCH /admin/boxes/{id}`. الخيارات تجمع `ages` المفعّلة من إعدادات المقاسات و`products` من الكتالوج المتاح. تدعم القائمة البحث والفلاتر والترقيم المحلي. جسم الإنشاء يتضمن صورة واحدة وفق قيود صور المنتجات والحقول الآتية:

```json
{"name":"Spring box","price":1000,"discount":20,"hours":48,"height":75,"ageId":"a1","audience":"unisex","productIds":["p1","p2","p3"]}
```

الاسم 1–100 حرف. السعر والساعات والطول أعداد صحيحة موجبة، والخصم 1–99، والجمهور `girls|boys|unisex`. اختر 3 أو 4 منتجات مختلفة متاحة وغير معلّقة بطلب إيجار. نطاق المنتج يغطي نطاق عمر الصندوق وطوله. الاستجابة تعيد المدخلات مع `id,age,image,products,finalPrice`، مثل `{"id":"b1","age":"6-18 months","image":"https://example.com/b1.jpg","products":[{"id":"p1","name":"Cotton set"}],"finalPrice":800}`. يحسب الخادم السعر النهائي بعد الخصم. الصندوق هنا تعريف كتالوج، وتوصيل صناديق الاشتراك عملية أخرى تظهر في البيانات التشغيلية.

يرسل نموذج التعديل حقول الصندوق نفسها. الصورة الجديدة اختيارية، وعند غيابها تبقى الصورة المحفوظة. إذا تغيّر العمر أو الطول أو مجموعة معرّفات القطع، يتحقق الخادم مجدداً من ملاءمة القطع وإتاحتها. عند بقاء هذه القيم كما هي، يمكن حفظ تغييرات الاسم أو السعر أو المدة مع الاحتفاظ بالقطع الأصلية. يعيد الخادم السجل المحدث بنفس المعرّف، ويعيد حساب `finalPrice` عند الحفظ. يعيد معرّف الصندوق غير الموجود الخطأ `404`.

### إيجار المنتجات

مسارات مقترحة: `GET /rentals/catalog` لعرض المنتجات المنشورة المتاحة مع `dailyRate,pending`، و`POST /rentals` من العميل المصادق مع `{"productId":"p1","reference":"PAY-1001"}`. للإدارة `GET /admin/rentals` للقائمة والبحث وفلترة `status` والترقيم، و`PATCH /admin/rentals/{id}` مع `{"status":"active"}`. مثال سجل:

```json
{"id":"r1","productId":"p1","productName":"Cotton set","customer":"Example User","amount":500,"reference":"PAY-1001","status":"pending","createdAt":"2026-11-29T10:00:00Z"}
```

مرجع الحوالة غير فارغ وفريد، والمنتج متاح ولا يوجد عليه طلب إيجار معلّق. `pending → active|rejected`، ثم `active → inspection → returned`. يُتحقق من المخزون عند التفعيل ويحجز الإيجار وحدة ما دام `active` أو `inspection`. يعيد `returned` الوحدة إلى الإتاحة وفق وضع المخزون. `amount` لقطة وقت الطلب. رقم السعر اليومي ثابت تجريبياً، وسياسة التسعير والتحقق الفعلي من الحوالة تحتاج اتفاقاً.

## الإعدادات

`GET /admin/settings` يعيد الأقسام التالية. `PUT /admin/settings/{section}` يحفظ القسم المحدد لمسؤول ويعيد الإعدادات المحدثة. أمثلة الأجسام هي أيضاً أشكال الأقسام في الاستجابة.

| `section` | المثال | التحقق |
|---|---|---|
| `general` | `{"name":"Loopie","email":"support@example.com","phone":"+963900000000","language":"ar"}` | الاسم 1–100، بريد صالح أو فارغ، هاتف فارغ أو 6–20 من الأرقام والرموز المسموح بها مع إمكانية `+`، اللغة `ar|en` |
| `marketplace` | `{"approval":true}` | قيمة منطقية تتحكم بمراجعة النشر |
| `sizes` | `[{"id":"a1","name":"6-18 months","min":6,"max":18,"enabled":true}]` | عمر صحيح بالأشهر بين 0 و216 و`max > min` |
| `delivery` | `[{"id":"c1","name":"Damascus","enabled":true}]` | قائمة المدن بمعرّفات ثابتة |
| `points` | `{"currency":"SYP","valuePerPoint":"10.50"}` | `SYP|USD`، نص عشري موجب حتى 9 خانات صحيحة و6 عشرية بعد التطبيع |

أسماء المقاسات والمدن 1–100 حرف. المعرّفات والأسماء فريدة ضمن القسم مع تجاهل حالة الأحرف عند مقارنة الأسماء. تُراجع المراجع القائمة قبل الحذف، مع إمكانية التعطيل. إعداد النقاط يحفظ قيمة النقطة وعملتها، واستخدامها في تسويات مالية يحتاج عقداً مستقلاً عن عملية حفظ الإعداد.

## نقاط تحتاج اتفاق الفريق

- اعتماد أسماء ومسارات عقود الأعمال وأغلفة الاستجابة والترقيم وأنواع أخطاء الحقول. تأكيد مطابقة خدمة المصادقة المنشورة للعقود التي يستدعيها العميل.
- تحديد آلية رفع الصور وأسماء الحقول ونوع الطلب للإنشاء والتعديل، وشكل استجابات القوائم والإحصاءات لكل مسار، وكيفية تفعيل حسابات المسؤولين التي ينشئها المسؤول الحالي. عقد الموك لإنشاء الحساب يقتصر على الاسم والبريد.
- اعتماد سياسة إعادة فتح أو حذف طلب شراء مكتمل وأثرها على المخزون، وتثبيت تسعير الإيجار والتحقق من مرجع الحوالة.
- تحديد خدمة إشعارات العميل إن كانت مطلوبة خارج عرض الحالة داخل حسابه، ومتى يُعد الإشعار مقروءاً عبر الأجهزة.
- اعتماد تدفق التوصيل المقترح ودور العامل عند إدراجهما ضمن نطاق الإطلاق.
- إذا شمل الإطلاق باك المنصة كاملاً، أضف عقد شراء العميل من المتجر وعقود إنشاء الاشتراك وتجديده وإلغائه وتنفيذ التبديل. العقود الحالية تغطي القراءة الإدارية للاشتراكات والتبديلات.
- تنفيذ معاملة الاستلام وقيود التفرد في الخادم. حفظ الموك المحلي لا يوفّر اتساقاً بين الأجهزة أو ضماناً لسلامة الرصيد في الإنتاج.

