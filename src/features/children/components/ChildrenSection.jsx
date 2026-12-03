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
        <div className="grid gap-3 sm:grid-cols-2">
          {children.map((child) => (
            <article
              key={child.id}
              className="min-w-0 rounded-2xl border border-primary/10 bg-background/80 p-4"
            >
              <header className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-loopie-soft-blue text-primary">
                  <Baby aria-hidden="true" className="size-4" />
                </span>
                <h3 className="min-w-0 font-bold wrap-anywhere">
                  <bdi>{child.nickname}</bdi>
                </h3>
              </header>
              <dl className="my-3 grid gap-2 text-sm">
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
                  <div key={label} className="flex flex-wrap gap-x-2">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="min-w-0 wrap-anywhere">
                      <bdi>{value}</bdi>
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={Pencil}
                  onClick={() => setEditor({ child })}
                >
                  تعديل
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  icon={Trash2}
                  onClick={() => setDeleting(child)}
                >
                  حذف
                </Button>
              </div>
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
          <DialogContent dir="rtl">
            <DialogHeader>
              <DialogTitle>
                {editor.child ? "تعديل ملف الطفل" : "إضافة ملف طفل"}
              </DialogTitle>
              <DialogDescription>
                الاسم وشهر الميلاد مطلوبان. الطول ونمط الملابس اختياريان عند
                الإضافة.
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
