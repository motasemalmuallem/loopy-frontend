import { Baby, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { ConfirmationDialog } from "@/shared/components/ui/confirmation-dialog";
import { useChildren } from "../hooks/useChildren.js";
import { ChildForm } from "./ChildForm.jsx";

const monthFormat = new Intl.DateTimeFormat("ar-SY", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function ChildrenSection({ userId }) {
  const { query, save, archive } = useChildren(userId);
  const [editor, setEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const closeEditor = () => setEditor(null);
  const children = query.data ?? [];

  async function remove(event) {
    event.preventDefault();
    try {
      await archive.mutateAsync(deleting.id);
      setDeleting(null);
      toast.success("تم حذف ملف الطفل.");
    } catch (error) {
      toast.error(
        error.status ? error.message : "تعذّر حذف ملف الطفل. حاول مجدداً.",
      );
    }
  }

  return (
    <div className="grid gap-4">
      <div className="flex justify-end">
        <Button
          type="button"
          icon={Plus}
          onClick={() => setEditor({ child: null })}
        >
          إضافة طفل
        </Button>
      </div>
      {query.isPending ? (
        <LoadingIndicator label="جارٍ تحميل ملفات الأطفال…" />
      ) : query.isError ? (
        <div
          role="alert"
          className="grid justify-items-start gap-2 rounded-2xl bg-muted p-4"
        >
          <p>تعذّر تحميل ملفات الأطفال.</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => query.refetch()}
          >
            إعادة المحاولة
          </Button>
        </div>
      ) : children.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {children.map((child) => (
            <article
              key={child.id}
              className="@container flex min-w-0 flex-col overflow-hidden rounded-2xl border border-primary/15 bg-background/80 only:col-span-full"
            >
              <header className="flex items-center gap-3 border-b border-primary/10 bg-loopie-soft-blue px-4 py-3 sm:px-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-background text-primary">
                  <Baby aria-hidden="true" className="size-5" />
                </span>
                <h3 className="min-w-0 text-lg font-extrabold wrap-anywhere">
                  <bdi>{child.nickname}</bdi>
                </h3>
              </header>
              <dl className="grid grow grid-cols-2 gap-x-3 gap-y-3 px-4 py-4 sm:px-5 @lg:grid-cols-3">
                {[
                  [
                    "شهر الميلاد",
                    monthFormat.format(new Date(child.birthMonth)),
                  ],
                  [
                    "الطول",
                    child.heightCm == null
                      ? "غير محدد"
                      : `${child.heightCm} سم`,
                  ],
                  ["نمط الملابس", child.style ?? "غير محدد"],
                ].map(([label, value]) => (
                  <div key={label} className="grid min-w-0 content-start gap-1 last:col-span-2 @lg:last:col-span-1">
                    <dt className="text-sm text-muted-foreground">{label}</dt>
                    <dd className="min-w-0 font-semibold wrap-anywhere">
                      <bdi>{value}</bdi>
                    </dd>
                  </div>
                ))}
              </dl>
              <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-primary/10 px-4 py-3 sm:px-5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={Pencil}
                  aria-label={`تعديل ملف ${child.nickname}`}
                  onClick={() => setEditor({ child })}
                >
                  تعديل
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  icon={Trash2}
                  aria-label={`حذف ملف ${child.nickname}`}
                  className="text-error hover:text-error"
                  onClick={() => setDeleting(child)}
                >
                  حذف
                </Button>
              </footer>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-border p-5 text-center text-muted-foreground">
          ما في ملفات أطفال بعد.
        </p>
      )}
      <Dialog
        open={Boolean(editor)}
        onOpenChange={(open) => {
          if (!open && !save.isPending) closeEditor();
        }}
      >
        {editor && (
          <DialogContent dir="rtl" className="max-h-dvh overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editor.child ? "تعديل ملف الطفل" : "إضافة ملف طفل"}
              </DialogTitle>
              <DialogDescription>
                {editor.child
                  ? "عدّل البيانات التي تغيّرت، ثم احفظ الملف."
                  : "أدخل اسم الطفل واختر شهر وسنة ميلاده لإنشاء الملف."}
              </DialogDescription>
            </DialogHeader>
            <ChildForm
              child={editor.child}
              onClose={closeEditor}
              save={async (input) => {
                await save.mutateAsync(input);
                toast.success("تم حفظ ملف الطفل.");
              }}
            />
          </DialogContent>
        )}
      </Dialog>
      <ConfirmationDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open && !archive.isPending) setDeleting(null);
        }}
        dir="rtl"
        title="حذف ملف الطفل؟"
        description={`سيتم أرشفة ملف ${deleting?.nickname ?? ""} وإزالته من قائمة ملفات الأطفال.`}
        confirmLabel="حذف الملف"
        pending={archive.isPending}
        onConfirm={remove}
      />
    </div>
  );
}
