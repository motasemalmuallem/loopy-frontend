# عناصر لوحة الإدارة

صفحة `/admin/users` هي المثال العملي للأزرار والحقول والفلاتر وإجراءات كل صف. استوردوا العناصر من `@/shared/components/ui` وأيقونات الإجراءات من `lucide-react`.

## الأزرار والحقول

```jsx
import { Save, Search } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";

<label className="grid gap-1.5 text-label">
  بحث
  <Input type="search" icon={Search} placeholder="اسم أو معرّف" />
</label>

<Button type="submit" icon={Save} loading={mutation.isPending}>
  حفظ التعديل
</Button>
```

استعملوا `variant="outline"` للإجراء الثانوي و`variant="destructive"` لتأكيد الحذف. الزر بالأيقونة فقط يحتاج `aria-label` فيه اسم الإجراء. مع `asChild` حطّوا الأيقونة داخل الرابط نفسه. للحقول اللي فيها خطأ، اربطوا رسالة الخطأ بالحقل عبر `aria-describedby` وفعّلوا `aria-invalid`.

## الاختيار والجدول

```jsx
<Select dir="rtl" value={role} onValueChange={setRole}>
  <SelectTrigger id="role" aria-label="الدور" className="w-full">
    <SelectValue placeholder="اختر الدور" />
  </SelectTrigger>
  <SelectContent position="popper" align="start">
    <SelectItem value="all">كل الأدوار</SelectItem>
    <SelectItem value="user">مستخدم</SelectItem>
  </SelectContent>
</Select>
```

استعملوا `TableHeader` و`TableHead` لتسمية الأعمدة، و`TableBody` لصفوف البيانات. مرّروا `scrollLabel` إلى `Table` حتى يكون التمرير الأفقي متاح بالكيبورد على الشاشات الضيقة. حطّوا الفلاتر فوق الجدول، والأزرار الخاصة بالسجل بعمود «الإجراءات». استخدموا `TableState` لصف التحميل أو غياب النتائج، أو `EmptyState` لما يكون البديل خارج الجدول.

لإجراءات الصف استخدموا `RowActionButton` مع `label` و`icon`، ومرّروا `destructive` للحذف. إذا تكرر الإجراء على عدة صفوف، ضيفوا اسم السجل إلى `aria-label`.

## نوافذ الإجراءات

لتوحيد تصميم نوافذ الإجراءات الجديدة، استخدموا `DashboardActionDialog` من `ui/dashboard-action-dialog` داخل `Dialog`. مرّروا عنوان الإجراء ووصف السجل إلى `title` و`description`، واستخدموا `icon` و`status` إذا كانت الأيقونة أو الحالة تساعد على فهم الإجراء. محتوى النافذة قابل للتمرير، ويمكن تمرير أزرار الحفظ والإلغاء إلى `footer` لإبقائها ظاهرة. إذا كان الإجراء داخل نموذج مستقل، خلّوا زر الإرسال داخل النموذج.

المرجع العملي هو [تفاصيل وإدارة الإيجار](../features/orders/components/RentalRecords.jsx). استخدموا `DashboardDetailsSheet` للقراءة، ومرّروا `DashboardOverlayHeader` إلى `header` لتثبيت العنوان أثناء تمرير المحتوى. قسّموا البيانات إلى `DetailsSection` و`DetailsField` داخل قائمة وصف `dl`. الحقل يعرض «غير متوفر» إذا كانت القيمة غائبة. للنماذج الموجودة التي لها ترويسة أو منطقة تمرير مخصّصة، استخدموا `DashboardDialogContent` كإطار مشترك.

راجعوا [مثال المستخدمين](../features/users/components/UserActions.jsx). نموذج التعديل بيستخدم `Dialog`، والحذف بيستخدم `ConfirmationDialog` مع عنوان واسم السجل. للإجراء غير المتزامن، خلّوا حالة الفتح مُدارة بالصفحة، وامنعوا الإغلاق التلقائي بـ `event.preventDefault()` داخل `onConfirm` ثم أغلقوا النافذة عند النجاح. مرّروا `pending` لنافذة التأكيد و`loading` لزر حفظ النموذج.

## بطاقات الملخّص

استخدموا `SummaryMetrics` من `ui/summary-metrics` فوق قائمة السجلات. مرّروا عنوان المجموعة إلى `label` ومصفوفة `items` من عناصر بالشكل `{ label, value, icon, tone }`. الأيقونة اختيارية، والألوان المتاحة هي `neutral` و`primary` و`success`. الصفحة بتحسب الأرقام من مصدر بياناتها وبتنسّق القيمة قبل تمريرها. راجعوا [مثال ملخّص المستخدمين](../features/users/components/UsersSummary.jsx).

## قالب صفحات السجلات

صفحة المستخدمين مرجع ترتيب العناصر. خذوا الستايل والمسافات من المكوّنات، وخلّوا منطق الصفحة وبياناتها ضمن الفيتشر.

1. غلّفوا الصفحة بـ `PageFrame` من `ui/page-frame`، وحطّوا `PageHeader` مع `divided` والعنوان والوصف والأيقونة ومسار التنقّل عند الحاجة.
2. استخدموا `ContentPanel` للملخّص والقائمة، مع `SummaryMetrics` للأرقام اللي بتفيد المستخدم. خيار `animated` بيضيف نفس حركة الدخول وبيحترم تقليل الحركة.
3. داخل `RecordListPanel` استخدموا `RecordListToolbar` و`RecordSearch` و`Filter` من `ui/select-filter` و`RecordClearFilters`. مرّروا `layout="two-filters"` للتولبار والبحث وزر المسح إذا عندكم بحث وحقلَي فلترة. للتولبارات الأطول استخدموا التخطيط الافتراضي اللي بيلف العناصر. مرّروا `compact` للفلتر لتطابق تفاعلاته مع صفحة المستخدمين.
4. اعرضوا الصفوف عبر `RecordListTable` مع `TableHeader` و`TableHead` و`TableBody` و`TableRow` و`TableCell`. استخدموا `RowActionButton` للإجراءات و`RecordListFooter` مع `TablePagination` للترقيم والعدد لكل صفحة.
5. خلّوا الفلاتر والصفحة وحجم الصفحة مربوطين بالرابط لما الصفحة أصلاً بتستخدمه. غيّروا بيانات ومحتوى كل صفحة حسب الفيتشر واستعملوا توكنز المشروع. أي تغيير عام بالمسافات أو شكل عنصر مشترك مكانه `ui` بالتنسيق مع الفريق.
