import { DashboardActionDialog } from "@/features/dashboard/ui/dashboard-action-dialog";
import { DashboardLoopieIllustration } from "@/features/dashboard/ui/dashboard-overlay";
import { DetailsSection } from "@/features/dashboard/ui/details-section";
import { useState } from "react";
import { Link2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../../../../../shared/components/ui/button";
import { Input } from "../../../../../shared/components/ui/input";
import { Switch } from "../../../../../shared/components/ui/switch";
import { Badge } from "../../../../../shared/components/ui/badge";
import {
  Dialog,
  DialogFooter,
} from "../../../../../shared/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../../shared/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../../shared/components/ui/table";
import { ConfirmationDialog } from "../../../../../shared/components/ui/confirmation-dialog";
import { RowActionButton } from "../../../ui/row-action-button";
import { RecordListPanel } from "../../../ui/record-list";
import { QueryState } from "@/features/dashboard/components/Records";
import {
  useAdminContactLinks,
  useCreateAdminContactLink,
  useDisableAdminContactLink,
  useUpdateAdminContactLink,
} from "../hooks/useContactLinks";
import { contactPlatforms } from "../api/contactLinks";

const platformLabels = {
  WHATSAPP: "واتساب",
  INSTAGRAM: "إنستغرام",
  FACEBOOK: "فيسبوك",
  TIKTOK: "تيك توك",
  TELEGRAM: "تيليغرام",
  WEBSITE: "الموقع",
  EMAIL: "البريد الإلكتروني",
};

function validUrl(platform, value) {
  try {
    const url = new URL(value);
    if (platform === "EMAIL") return url.protocol === "mailto:";
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function ContactLinksSettings({ dir }) {
  const query = useAdminContactLinks();
  const createMutation = useCreateAdminContactLink();
  const updateMutation = useUpdateAdminContactLink();
  const disableMutation = useDisableAdminContactLink();
  const [editing, setEditing] = useState(null);
  const [disablingId, setDisablingId] = useState(null);

  const saving =
    createMutation.isPending ||
    updateMutation.isPending ||
    disableMutation.isPending;
  const valid =
    editing &&
    contactPlatforms.includes(editing.platform) &&
    validUrl(editing.platform, editing.url);

  if (!query.data) return <QueryState query={query} />;

  function save(event) {
    event.preventDefault();
    if (!valid) return;
    const body = {
      platform: editing.platform,
      url: editing.url.trim(),
      isActive: editing.isActive,
      displayOrder: editing.displayOrder,
    };
    const options = {
      onSuccess: () => {
        setEditing(null);
        toast.success("تم حفظ رابط التواصل");
      },
    };
    if (editing.id) {
      updateMutation.mutate({ id: editing.id, body }, options);
    } else {
      createMutation.mutate(body, options);
    }
  }

  const rows = [...query.data].sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-heading-sm">روابط التواصل</h2>
        <Button
          icon={Plus}
          onClick={() =>
            setEditing({
              platform: "WHATSAPP",
              url: "",
              isActive: true,
              displayOrder: rows.length
                ? Math.max(...rows.map((row) => row.displayOrder)) + 1
                : 0,
            })
          }
        >
          إضافة رابط
        </Button>
      </div>
      <RecordListPanel>
        {rows.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>المنصة</TableHead>
                <TableHead>الرابط</TableHead>
                <TableHead>الترتيب</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <span className="flex items-center gap-2">
                      <Link2 aria-hidden="true" className="size-4" />
                      {platformLabels[row.platform] ?? row.platform}
                    </span>
                  </TableCell>
                  <TableCell>
                    <a
                      className="text-primary underline"
                      href={row.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <bdi>{row.url}</bdi>
                    </a>
                  </TableCell>
                  <TableCell>{row.displayOrder}</TableCell>
                  <TableCell>
                    <Badge variant={row.isActive ? "success" : "secondary"}>
                      {row.isActive ? "مفعّل" : "معطّل"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-1">
                      <RowActionButton
                        label={`تعديل ${platformLabels[row.platform] ?? row.platform}`}
                        icon={Pencil}
                        onClick={() => setEditing({ ...row })}
                      />
                      <RowActionButton
                        label={`تعطيل ${platformLabels[row.platform] ?? row.platform}`}
                        icon={Trash2}
                        destructive
                        onClick={() => setDisablingId(row.id)}
                      />
                    </div>
                    <ConfirmationDialog
                      open={disablingId === row.id}
                      onOpenChange={(open) => !open && setDisablingId(null)}
                      dir={dir}
                      title="تعطيل رابط التواصل؟"
                      description="لن يظهر الرابط في واجهة الموقع بعد التعطيل."
                      confirmLabel="تعطيل"
                      destructive
                      onConfirm={() =>
                        disableMutation.mutate(row.id, {
                          onSuccess: () =>
                            toast.success("تم تعطيل رابط التواصل"),
                        })
                      }
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="p-6 text-center text-muted-foreground">
            لا توجد روابط تواصل.
          </div>
        )}
      </RecordListPanel>

      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => !open && !saving && setEditing(null)}
      >
        {editing && (
          <DashboardActionDialog
            dir={dir}
            className="max-h-dvh"
            title={editing.id ? "تعديل رابط التواصل" : "إضافة رابط التواصل"}
            description="يحدد الترتيب موقع الرابط في واجهة المستخدم."
            icon={Link2}
            illustration={<DashboardLoopieIllustration />}
            closeDisabled={saving}
          >
            <form className="grid gap-3" onSubmit={save}>
              <DetailsSection
                title={"بيانات الرابط"}
                icon={Link2}
                tone="pastel"
              >
                <label className="grid gap-1">
                  المنصة
                  <Select
                    dir={dir}
                    value={editing.platform}
                    onValueChange={(platform) =>
                      setEditing((row) => ({ ...row, platform }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {contactPlatforms.map((platform) => (
                        <SelectItem key={platform} value={platform}>
                          {platformLabels[platform]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
                <label className="grid gap-1">
                  الرابط
                  <Input
                    dir="ltr"
                    value={editing.url}
                    placeholder={
                      editing.platform === "EMAIL"
                        ? "mailto:hello@example.com"
                        : "https://example.com"
                    }
                    onChange={(event) =>
                      setEditing((row) => ({
                        ...row,
                        url: event.target.value,
                      }))
                    }
                  />
                </label>
                <label className="grid gap-1">
                  ترتيب العرض
                  <Input
                    type="number"
                    min="0"
                    max="32767"
                    value={editing.displayOrder}
                    onChange={(event) =>
                      setEditing((row) => ({
                        ...row,
                        displayOrder:
                          event.target.value === ""
                            ? 0
                            : Number(event.target.value),
                      }))
                    }
                  />
                </label>
                <label className="flex items-center gap-2">
                  <Switch
                    checked={editing.isActive}
                    onCheckedChange={(isActive) =>
                      setEditing((row) => ({ ...row, isActive }))
                    }
                  />
                  مفعّل
                </label>
                {!valid && (
                  <p className="text-sm text-destructive">
                    أدخل رابطاً صالحاً للمنصة المحددة.
                  </p>
                )}
              </DetailsSection>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={saving}
                  onClick={() => setEditing(null)}
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  loading={saving}
                  disabled={!valid || saving}
                >
                  حفظ
                </Button>
              </DialogFooter>
            </form>
          </DashboardActionDialog>
        )}
      </Dialog>
    </section>
  );
}
