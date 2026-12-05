import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { DialogFooter } from "@/shared/components/ui/dialog";
import { childFormSchema } from "../schemas/child.js";

const fields = [
  {
    name: "nickname",
    label: "اسم الطفل",
    placeholder: "مثال: ليان",
    maxLength: 100,
  },
  {
    name: "birthMonth",
    label: "شهر وسنة الميلاد",
    type: "month",
    placeholder: "YYYY-MM",
    hint: "اختر الشهر والسنة من التقويم.",
  },
  {
    name: "heightCm",
    label: "الطول (سم)",
    placeholder: "مثال: 95",
    type: "number",
    min: 1,
    max: 300,
    step: "any",
  },
  {
    name: "style",
    label: "نمط الملابس",
    placeholder: "مثال: ملابس قطنية مريحة",
    maxLength: 100,
  },
];

export function ChildForm({ child, save, onClose }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(childFormSchema),
    defaultValues: {
      nickname: child?.nickname ?? "",
      birthMonth: child?.birthMonth.slice(0, 7) ?? "",
      heightCm: child?.heightCm == null ? "" : String(child.heightCm),
      style: child?.style ?? "",
    },
  });

  async function submit(values) {
    if (child?.heightCm != null && values.heightCm == null) {
      setError("heightCm", { message: "أدخل طول الطفل لحفظ التعديل." });
      return;
    }
    if (child?.style != null && values.style == null) {
      setError("style", { message: "أدخل نمط الملابس لحفظ التعديل." });
      return;
    }
    const data = Object.fromEntries(
      Object.entries(values).filter(
        ([key, value]) => value !== undefined && value !== child?.[key],
      ),
    );
    try {
      if (Object.keys(data).length) await save({ id: child?.id, data });
      onClose();
    } catch (error) {
      for (const { name } of fields) {
        const message = error.fields?.[name];
        if (typeof message === "string") setError(name, { message });
      }
      setError("root", {
        message: error.status
          ? error.message
          : "تعذّر حفظ ملف الطفل. حاول مجدداً.",
      });
    }
  }

  return (
    <form
      className="grid gap-4 sm:grid-cols-3"
      onSubmit={handleSubmit(submit)}
      noValidate
    >
      {fields.map(({ name, label, hint, ...props }) => {
        const required =
          name === "nickname" || name === "birthMonth" || child?.[name] != null;
        const hintId = hint ? `child-${name}-hint` : undefined;
        const errorId = errors[name] ? `child-${name}-error` : undefined;
        const layout =
          { heightCm: "sm:col-span-1", style: "sm:col-span-2" }[name] ??
          "sm:col-span-3";
        return (
          <label
            key={name}
            className={`grid min-w-0 content-start gap-1 text-label ${layout}`}
          >
            <span>
              {label}
              {!required && (
                <span className="ms-1 text-caption text-muted-foreground">
                  (اختياري)
                </span>
              )}
            </span>
            <Input
              {...props}
              {...register(name)}
              required={required}
              aria-invalid={Boolean(errors[name])}
              aria-describedby={
                [hintId, errorId].filter(Boolean).join(" ") || undefined
              }
            />
            {hint && (
              <span
                id={hintId}
                className="text-sm font-normal text-muted-foreground"
              >
                {hint}
              </span>
            )}
            {errors[name] && (
              <span id={errorId} role="alert" className="text-sm text-error">
                {errors[name].message}
              </span>
            )}
          </label>
        );
      })}
      {errors.root && (
        <p role="alert" className="text-sm text-error sm:col-span-3">
          {errors.root.message}
        </p>
      )}
      <DialogFooter className="mt-1 border-t border-border/25 pt-4 sm:col-span-3">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSubmitting}
        >
          إلغاء
        </Button>
        <Button
          type="submit"
          loading={isSubmitting}
          disabled={Boolean(child) && !isDirty}
        >
          حفظ الملف
        </Button>
      </DialogFooter>
    </form>
  );
}
