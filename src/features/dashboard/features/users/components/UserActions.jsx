import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MapPin, Pencil, Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { updateDemoUser } from "@/features/dashboard/api/admin-api";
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
import { RowActionButton } from "../../../ui/row-action-button";

export function UserActions({ row }) {
  const [editing, setEditing] = useState(false);
  const client = useQueryClient();
  const name = row.fields["الاسم"];
  const refresh = () => client.invalidateQueries({ queryKey: ["admin"] });

  const edit = useMutation({
    mutationFn: updateDemoUser,
    onSuccess: async () => {
      await refresh();
      setEditing(false);
      toast.success("تم حفظ بيانات المستخدم.");
    },
  });

  function submitEdit(event) {
    event.preventDefault();
    if (edit.isPending) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    edit.mutate({ ...values, id: row.id });
  }

  return (
    <Dialog
      open={editing}
      onOpenChange={(open) => {
        if (edit.isPending) return;
        if (open) edit.reset();
        setEditing(open);
      }}
    >
      <DialogTrigger asChild>
        <RowActionButton
          label="تعديل"
          icon={Pencil}
          aria-label={`تعديل ${name}`}
        />
      </DialogTrigger>
      <DialogContent dir={getDashboardDirection()}>
        <DialogHeader>
          <DialogTitle>تعديل المستخدم</DialogTitle>
          <DialogDescription>
            {name} · <bdi>{row.id}</bdi>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submitEdit} className="grid gap-4">
          <label className="grid gap-1.5 text-label">
            الاسم
            <Input
              name="name"
              icon={UserRound}
              placeholder="مثال: ريم حسن"
              defaultValue={name}
              required
              disabled={edit.isPending}
            />
          </label>
          <label className="grid gap-1.5 text-label">
            المدينة
            <Input
              name="city"
              icon={MapPin}
              placeholder="مثال: دمشق"
              defaultValue={
                row.fields["المدينة"] === "—" ? "" : row.fields["المدينة"]
              }
              disabled={edit.isPending}
            />
          </label>
          {edit.isError && (
            <p role="alert" className="text-label text-error">
              {edit.error.message}
            </p>
          )}
          <DialogFooter className="mt-0">
            <Button
              type="button"
              variant="outline"
              disabled={edit.isPending}
              onClick={() => setEditing(false)}
            >
              إلغاء
            </Button>
            <Button type="submit" icon={Save} loading={edit.isPending}>
              حفظ التعديل
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
