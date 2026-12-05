import { DashboardDialogContent } from "@/features/dashboard/ui/dashboard-overlay";
import { useState } from "react";
import { Mail, UserPlus, UserRound } from "lucide-react";
import { toast } from "sonner";
import { adminInputSchema } from "../schemas/users.schema.js";
import { useCreateAdmin } from "../hooks/useUsers.js";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { Button } from "../../../../../shared/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../../../shared/components/ui/dialog";
import { Input } from "../../../../../shared/components/ui/input";

export function AddAdminDialog() {
  const [open, setOpen] = useState(false);
  const [validationError, setValidationError] = useState("");
  const addAdmin = useCreateAdmin(() => {
    setOpen(false);
    toast.success("تمت إضافة حساب الإدارة.");
  });

  function submit(event) {
    event.preventDefault();
    if (addAdmin.isPending) return;
    const fields = new FormData(event.currentTarget);
    const result = adminInputSchema.safeParse({
      name: fields.get("name").trim() || undefined,
      email: fields.get("email"),
    });
    if (!result.success) {
      setValidationError(
        "أدخل بريداً إلكترونياً صالحاً واسماً من حرفين إلى ١٠٠ حرف إذا اخترت إدخاله.",
      );
      return;
    }
    addAdmin.mutate(result.data);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (addAdmin.isPending) return;
        if (nextOpen) {
          addAdmin.reset();
          setValidationError("");
        }
        setOpen(nextOpen);
      }}
    >
      <DialogTrigger asChild>
        <Button icon={UserPlus}>إضافة أدمن</Button>
      </DialogTrigger>
      <DashboardDialogContent
        dir={getDashboardDirection()}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>إضافة أدمن</DialogTitle>
          <DialogDescription>أدخل بيانات حساب الإدارة.</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={submit}
          onChange={() => setValidationError("")}
        >
          <label className="grid gap-1.5 text-label">
            الاسم (اختياري)
            <Input
              name="name"
              icon={UserRound}
              placeholder="مثال: ريم حسن"
              autoComplete="name"
              minLength={2}
              maxLength={100}
              disabled={addAdmin.isPending}
            />
          </label>
          <label className="grid gap-1.5 text-label">
            البريد الإلكتروني
            <Input
              name="email"
              type="email"
              icon={Mail}
              placeholder="admin@example.com"
              autoComplete="email"
              required
              disabled={addAdmin.isPending}
            />
          </label>
          {(validationError || addAdmin.isError) && (
            <p role="alert" className="text-label text-error">
              {validationError || addAdmin.error?.message}
            </p>
          )}
          <DialogFooter className="mt-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={addAdmin.isPending}
            >
              إلغاء
            </Button>
            <Button type="submit" icon={UserPlus} loading={addAdmin.isPending}>
              إضافة
            </Button>
          </DialogFooter>
        </form>
      </DashboardDialogContent>
    </Dialog>
  );
}
