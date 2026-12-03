import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { DialogFooter } from "@/shared/components/ui/dialog";
import { childFormSchema } from "../schemas/child.js";

const fields = [
  { name: "nickname", label: "اسم الطفل", maxLength: 100 },
  {
    name: "birthMonth",
    label: "شهر الميلاد",
    type: "month",
    placeholder: "YYYY-MM",
  },
  {
    name: "heightCm",
    label: "الطول (سم)",
    type: "number",
    min: 1,
    max: 300,
    step: "any",
  },
  { name: "style", label: "نمط الملابس", maxLength: 100 },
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
    <form className="grid gap-3" onSubmit={handleSubmit(submit)} noValidate>
      {fields.map(({ name, label, ...props }) => (
        <label key={name} className="grid gap-1 text-label">
          {label}
          <Input
            {...props}
            {...register(name)}
            aria-invalid={Boolean(errors[name])}
            aria-describedby={errors[name] ? `child-${name}-error` : undefined}
          />
          {errors[name] && (
            <span
              id={`child-${name}-error`}
              role="alert"
              className="text-sm text-error"
            >
              {errors[name].message}
            </span>
          )}
        </label>
      ))}
      {errors.root && (
        <p role="alert" className="text-sm text-error">
          {errors.root.message}
        </p>
      )}
      <DialogFooter className="mt-2">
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
