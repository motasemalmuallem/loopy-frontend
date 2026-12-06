import { DashboardDialogContent } from "@/features/dashboard/ui/dashboard-overlay";
import { useState } from "react";
import { Inbox, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "../../../shared/components/ui/alert";
import { Badge } from "../../../shared/components/ui/badge";
import { Button } from "../../../shared/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../../shared/components/ui/card";
import { Checkbox } from "../../../shared/components/ui/checkbox";
import { ConfirmationDialog } from "../../../shared/components/ui/confirmation-dialog";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../shared/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../shared/components/ui/dropdown-menu";
import { EmptyState } from "../../../shared/components/ui/empty-state";
import { Input } from "../../../shared/components/ui/input";
import { Label } from "../../../shared/components/ui/label";
import { Pagination } from "../../../shared/components/ui/pagination";
import {
  RadioGroup,
  RadioGroupItem,
} from "../../../shared/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../shared/components/ui/select";
import { Skeleton } from "../../../shared/components/ui/skeleton";
import { Spinner } from "../../../shared/components/ui/spinner";
import { Switch } from "../../../shared/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableState,
} from "../../../shared/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../shared/components/ui/tabs";
import { Textarea } from "../../../shared/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../../shared/components/ui/tooltip";

const buttonVariants = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "link",
];
const badgeVariants = [...buttonVariants, "success", "warning"];
const alertVariants = ["default", "success", "warning", "destructive"];
const tableStates = [
  ["ready", "بيانات"],
  ["empty", "فارغ"],
  ["loading", "تحميل"],
];

function Forms() {
  return (
    <section className="space-y-4">
      <h2 className="text-heading-sm">حقول النموذج</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {["text", "email", "password", "number", "search"].map((type) => (
          <div key={type} className="grid gap-2">
            <Label htmlFor={type}>{type}</Label>
            <Input id={type} type={type} dir="auto" placeholder="أدخل قيمة" />
          </div>
        ))}
        <div className="grid gap-2">
          <Label htmlFor="invalid-email">بريد إلكتروني غير صالح</Label>
          <Input
            id="invalid-email"
            type="email"
            defaultValue="example"
            aria-invalid="true"
            aria-describedby="email-error"
          />
          <p id="email-error" className="text-caption text-error">
            أدخل عنوان بريد إلكتروني صالح.
          </p>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="details">ملاحظات</Label>
          <Textarea id="details" placeholder="تفاصيل إضافية" />
        </div>
        <div className="grid content-start gap-2">
          <Label htmlFor="showcase-select">المقاس</Label>
          <Select dir="rtl">
            <SelectTrigger id="showcase-select" className="w-full">
              <SelectValue placeholder="اختر مقاساً" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24-36">٢٤ إلى ٣٦ شهراً</SelectItem>
              <SelectItem value="36-48">٣٦ إلى ٤٨ شهراً</SelectItem>
              <SelectItem value="48-60" disabled>
                ٤٨ إلى ٦٠ شهراً
              </SelectItem>
            </SelectContent>
          </Select>
          <Label htmlFor="disabled-field">حقل معطّل</Label>
          <Input id="disabled-field" disabled />
        </div>
      </div>
      <div className="flex flex-wrap items-start gap-5">
        <Label className="min-h-7">
          <Checkbox defaultChecked /> عرض في القائمة
        </Label>
        <Label className="min-h-7">
          <Switch /> تفعيل الإشعارات
        </Label>
        <Label className="min-h-7">
          <Switch disabled /> إعداد معطّل
        </Label>
        <RadioGroup aria-label="نوع القطعة" dir="rtl" defaultValue="daily">
          <Label>
            <RadioGroupItem value="daily" /> يومية
          </Label>
          <Label>
            <RadioGroupItem value="occasion" /> مناسبة
          </Label>
        </RadioGroup>
      </div>
    </section>
  );
}

function TableExample() {
  const [page, setPage] = useState(1);

  return (
    <section className="min-w-0 space-y-3">
      <h2 className="text-heading-sm">الجدول وترقيم الصفحات</h2>
      <Tabs dir="rtl" defaultValue="ready">
        <TabsList className="max-w-full">
          {tableStates.map(([value, label]) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {tableStates.map(([value]) => (
          <TabsContent key={value} value={value} className="min-w-0 space-y-3">
            <div className="rounded-surface border bg-card">
              <Table
                scrollLabel="تمرير جدول القطع أفقياً"
                aria-label="قطع الملابس"
              >
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-start">القطعة</TableHead>
                    <TableHead className="text-start">الحالة</TableHead>
                    <TableHead className="text-start">الإجراء</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {value === "ready" ? (
                    <TableRow>
                      <TableCell>
                        {page === 1 ? "قميص قطني" : "سترة خفيفة"}
                      </TableCell>
                      <TableCell>
                        <Badge variant="success">متاحة</Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => toast("مثال لإجراء داخل الجدول")}
                        >
                          عرض
                        </Button>
                      </TableCell>
                    </TableRow>
                  ) : (
                    <TableState colSpan={3} loading={value === "loading"} />
                  )}
                </TableBody>
              </Table>
            </div>
            {value === "ready" && (
              <Pagination page={page} pageCount={2} onPageChange={setPage} />
            )}
          </TabsContent>
        ))}
      </Tabs>
      <Tabs dir="rtl" defaultValue="active">
        <TabsList variant="line">
          <TabsTrigger value="active">تبويب بنمط خط</TabsTrigger>
          <TabsTrigger value="disabled" disabled>
            معطّل
          </TabsTrigger>
        </TabsList>
        <TabsContent value="active" />
      </Tabs>
    </section>
  );
}

export default function DashboardUIShowcase() {
  return (
    <TooltipProvider delayDuration={250}>
      <main
        dir="rtl"
        lang="ar"
        className="loopy-dashboard mx-auto grid w-full max-w-content gap-6 px-4 py-8 sm:px-6"
      >
        <h1 className="text-heading-lg">معاينة مكوّنات لوحة الإدارة</h1>

        <section className="space-y-3">
          <h2 className="text-heading-sm">الأزرار والشارات</h2>
          <div className="flex flex-wrap items-center gap-2">
            {buttonVariants.map((variant) => (
              <Button key={variant} variant={variant}>
                {variant}
              </Button>
            ))}
            <Button loading>جارٍ الحفظ</Button>
            <Button disabled>معطّل</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {["xs", "sm", "default", "lg"].map((size) => (
              <Button key={size} size={size} variant="outline">
                {size}
              </Button>
            ))}
            {["icon-xs", "icon-sm", "icon", "icon-lg"].map((size) => (
              <Button
                key={size}
                size={size}
                variant="outline"
                aria-label={size}
              >
                <Plus />
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {badgeVariants.map((variant) => (
              <Badge key={variant} variant={variant}>
                {variant}
              </Badge>
            ))}
          </div>
        </section>

        <Card className="w-full min-w-0">
          <CardHeader className="flex flex-wrap justify-between px-4 sm:px-6">
            <div className="space-y-1">
              <CardTitle>بطاقة قابلة للتركيب</CardTitle>
              <CardDescription>عنوان، وصف وإجراء اختياري</CardDescription>
            </div>
            <CardAction>
              <Badge variant="warning">قيد المراجعة</Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            <p>محتوى البطاقة</p>
          </CardContent>
          <CardFooter>
            <Button variant="outline" onClick={() => toast.success("تم الحفظ")}>
              جرّب إشعار النجاح
            </Button>
          </CardFooter>
        </Card>

        <Forms />

        <section className="space-y-3">
          <h2 className="text-heading-sm">النوافذ والقوائم</h2>
          <div className="flex flex-wrap gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">فتح نافذة</Button>
              </DialogTrigger>
              <DashboardDialogContent dir="rtl">
                <DialogHeader>
                  <DialogTitle>تعديل الملاحظات</DialogTitle>
                  <DialogDescription>
                    مثال على نافذة فيها حقول وإجراءات.
                  </DialogDescription>
                </DialogHeader>
                <Label htmlFor="dialog-note" className="mb-2">
                  الملاحظة
                </Label>
                <Textarea id="dialog-note" />
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">إلغاء</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button onClick={() => toast.success("تم الحفظ")}>
                      حفظ
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DashboardDialogContent>
            </Dialog>
            <ConfirmationDialog
              dir="rtl"
              trigger={<Button variant="destructive">حذف قطعة</Button>}
              title="حذف القطعة؟"
              description="هاد مثال للتأكيد. ما رح يتأثر أي سجل بالمشروع."
              confirmLabel="حذف"
              onConfirm={() => toast.success("تم تأكيد الحذف التجريبي")}
            />
            <DropdownMenu dir="rtl">
              <DropdownMenuTrigger asChild>
                <Button variant="outline">الخيارات</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem
                  onSelect={() => toast.error("تعذّر إكمال العملية")}
                >
                  جرّب إشعار الخطأ
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost">مساعدة</Button>
              </TooltipTrigger>
              <TooltipContent sideOffset={6}>
                جرّب التنقّل باستخدام لوحة المفاتيح
              </TooltipContent>
            </Tooltip>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-heading-sm">التنبيهات وحالات التحميل</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {alertVariants.map((variant) => (
              <Alert key={variant} variant={variant}>
                <AlertTitle>{variant}</AlertTitle>
                <AlertDescription>
                  مثال على رسالة تظهر ضمن الصفحة.
                </AlertDescription>
              </Alert>
            ))}
          </div>
          <div role="status" className="flex items-center gap-2">
            <Spinner /> جارٍ التحميل…
          </div>
          <Skeleton className="h-10 w-full" />
          <EmptyState
            title="ما في قطع متاحة"
            description="جرّب اختيار مقاس مختلف."
            icon={Inbox}
          />
        </section>

        <TableExample />
      </main>
    </TooltipProvider>
  );
}
