import { ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { DialogFooter } from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { publicMediaUrl } from "@/shared/api/publicMedia.js";

export function RentalModelImageForm({ model, mutation, close }) {
  function submit(event) {
    event.preventDefault();
    const image = new FormData(event.currentTarget).get("image");
    if (mutation.isPending || !image?.size) return;

    mutation.mutate(
      { resource: "model-image", input: { modelId: model.id, image } },
      {
        onSuccess: () => {
          close();
          toast.success("تم تحديث صورة الموديل.");
        },
      },
    );
  }

  return (
    <form className="grid gap-4" onSubmit={submit}>
      {model.imageUrl && (
        <img
          src={publicMediaUrl(model.imageUrl)}
          alt={`الصورة الحالية لموديل ${model.name}`}
          className="mx-auto size-32 rounded-lg bg-muted object-contain"
        />
      )}
      <label className="grid gap-1.5 text-label">
        الصورة الجديدة
        <Input
          type="file"
          name="image"
          accept="image/jpeg,image/png,image/webp,image/gif"
          disabled={mutation.isPending}
          onChange={() => {
            if (mutation.isError) mutation.reset();
          }}
          required
        />
      </label>
      {mutation.isError && (
        <p role="alert" className="text-sm text-destructive">
          تعذّر رفع الصورة. {mutation.error?.message}
        </p>
      )}
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={close}
          disabled={mutation.isPending}
        >
          إلغاء
        </Button>
        <Button type="submit" icon={ImagePlus} loading={mutation.isPending}>
          حفظ الصورة
        </Button>
      </DialogFooter>
    </form>
  );
}
