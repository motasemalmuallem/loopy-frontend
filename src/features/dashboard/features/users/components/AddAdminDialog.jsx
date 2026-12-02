import { useId, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserPlus,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { addDemoAdmin } from "@/features/dashboard/api/admin-api";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { Button } from "../../../../../shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../../../shared/components/ui/dialog";
import { Input } from "../../../../../shared/components/ui/input";

function PasswordField({ label, name, placeholder, disabled }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const toggleLabel = `${visible ? "إخفاء" : "إظهار"} ${label}`;

  return (
    <div className="grid gap-1.5 text-label">
      <label htmlFor={id}>{label}</label>
      <div className="relative">
        <Input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          icon={LockKeyhole}
          placeholder={placeholder}
          autoComplete="new-password"
          className="pe-12"
          required
          disabled={disabled}
        />
        <button
          type="button"
          className="absolute inset-y-0 end-0 grid w-10 place-items-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline focus-visible:-outline-offset-2"
          aria-label={toggleLabel}
          aria-controls={id}
          onClick={() => setVisible(!visible)}
        >
          {visible ? (
            <EyeOff size={16} aria-hidden="true" />
          ) : (
            <Eye size={16} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}

export function AddAdminDialog() {
  const [open, setOpen] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const client = useQueryClient();
  const addAdmin = useMutation({
    mutationFn: addDemoAdmin,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["admin", "users"] });
      setOpen(false);
      toast.success("تمت إضافة حساب الإدارة التجريبي.");
    },
  });

  function submit(event) {
    event.preventDefault();
    if (addAdmin.isPending) return;
    const fields = new FormData(event.currentTarget);
    const password = fields.get("password");
    if (!password.trim() || password.length < 8) {
      setPasswordError("يجب أن تتكون كلمة المرور من ٨ أحرف على الأقل.");
      return;
    }
    if (password !== fields.get("confirmPassword")) {
      setPasswordError("كلمتا المرور غير متطابقتين.");
      return;
    }
    addAdmin.mutate({ name: fields.get("name"), email: fields.get("email") });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (addAdmin.isPending) return;
        if (nextOpen) {
          addAdmin.reset();
          setPasswordError("");
        }
        setOpen(nextOpen);
      }}
    >
      <DialogTrigger asChild>
        <Button icon={UserPlus}>إضافة أدمن</Button>
      </DialogTrigger>
      <DialogContent
        dir={getDashboardDirection()}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>إضافة أدمن</DialogTitle>
          <DialogDescription>
            أدخل بيانات حساب الإدارة التجريبي.
          </DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={submit}
          onChange={() => setPasswordError("")}
        >
          <label className="grid gap-1.5 text-label">
            الاسم
            <Input
              name="name"
              icon={UserRound}
              placeholder="مثال: ريم حسن"
              autoComplete="name"
              required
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
          <PasswordField
            label="كلمة المرور"
            name="password"
            placeholder="٨ أحرف على الأقل"
            disabled={addAdmin.isPending}
          />
          <PasswordField
            label="تأكيد كلمة المرور"
            name="confirmPassword"
            placeholder="أعد إدخال كلمة المرور"
            disabled={addAdmin.isPending}
          />
          {(passwordError || addAdmin.isError) && (
            <p role="alert" className="text-label text-error">
              {passwordError || addAdmin.error?.message}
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
      </DialogContent>
    </Dialog>
  );
}
