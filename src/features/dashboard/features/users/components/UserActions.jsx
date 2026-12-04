import { useRef, useState } from "react";
import {
  Eye,
  MapPin,
  MoreHorizontal,
  Pencil,
  Save,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { useUpdateUser } from "../hooks/useUsers.js";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { Button } from "../../../../../shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../../../shared/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../../../shared/components/ui/dropdown-menu";
import { Input } from "../../../../../shared/components/ui/input";
import { RowActionButton } from "../../../ui/row-action-button";
import { UserDetails } from "./UserDetails";

export function UserActions({ row }) {
  const [editing, setEditing] = useState(false);
  const [viewing, setViewing] = useState(false);
  const menuTrigger = useRef(null);
  const name = row.fields["الاسم"];

  const edit = useUpdateUser(() => {
    setEditing(false);
    toast.success("تم حفظ بيانات المستخدم.");
  });

  function submitEdit(event) {
    event.preventDefault();
    if (edit.isPending) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    edit.mutate({ ...values, id: row.id });
  }

  function restoreMenuFocus(event) {
    event.preventDefault();
    menuTrigger.current?.focus();
  }

  return (
    <>
      <DropdownMenu dir={getDashboardDirection()}>
        <DropdownMenuTrigger asChild>
          <RowActionButton
            ref={menuTrigger}
            label={`إجراءات ${name}`}
            icon={MoreHorizontal}
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          onCloseAutoFocus={(event) => {
            if (editing || viewing) event.preventDefault();
          }}
        >
          <DropdownMenuItem onSelect={() => setViewing(true)}>
            <Eye aria-hidden="true" />
            عرض التفاصيل
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => {
              edit.reset();
              setEditing(true);
            }}
          >
            <Pencil aria-hidden="true" />
            تعديل
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <UserDetails
        row={row}
        open={viewing}
        onOpenChange={setViewing}
        onCloseAutoFocus={restoreMenuFocus}
      />
      <Dialog
        open={editing}
        onOpenChange={(open) => {
          if (edit.isPending) return;
          setEditing(open);
        }}
      >
        <DialogContent
          dir={getDashboardDirection()}
          onCloseAutoFocus={restoreMenuFocus}
        >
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
    </>
  );
}
