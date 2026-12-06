import { DashboardActionDialog } from "@/features/dashboard/ui/dashboard-action-dialog";
import { DashboardLoopieIllustration } from "@/features/dashboard/ui/dashboard-overlay";
import { DetailsSection } from "@/features/dashboard/ui/details-section";
import { useId, useRef, useState } from "react";
import { Eye, MapPin, Pencil, Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useUpdateUser } from "../hooks/useUsers.js";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { Button } from "../../../../../shared/components/ui/button";
import { Dialog } from "../../../../../shared/components/ui/dialog";
import {
  RowActionsMenu,
  RowActionItem,
} from "@/features/dashboard/ui/row-actions-menu";
import { Input } from "../../../../../shared/components/ui/input";
import { UserDetails } from "./UserDetails";

export function UserActions({ row }) {
  const formId = useId();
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
      <RowActionsMenu
        label={`إجراءات ${name}`}
        triggerRef={menuTrigger}
        onCloseAutoFocus={(event) => {
          if (editing || viewing) event.preventDefault();
        }}
      >
        <RowActionItem onSelect={() => setViewing(true)}>
          <Eye aria-hidden="true" />
          عرض التفاصيل
        </RowActionItem>
        <RowActionItem
          onSelect={() => {
            edit.reset();
            setEditing(true);
          }}
        >
          <Pencil aria-hidden="true" />
          تعديل
        </RowActionItem>
      </RowActionsMenu>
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
        <DashboardActionDialog
          dir={getDashboardDirection()}
          className="max-h-[calc(100dvh-2rem)]"
          title="تعديل المستخدم"
          description={
            <>
              {name} · <bdi dir="ltr">{row.id}</bdi>
            </>
          }
          icon={Pencil}
          illustration={<DashboardLoopieIllustration />}
          closeDisabled={edit.isPending}
          onCloseAutoFocus={restoreMenuFocus}
          footer={
            <>
              <Button
                type="button"
                variant="outline"
                disabled={edit.isPending}
                onClick={() => setEditing(false)}
              >
                إلغاء
              </Button>
              <Button
                type="submit"
                form={formId}
                icon={Save}
                loading={edit.isPending}
              >
                حفظ التعديل
              </Button>
            </>
          }
        >
          <form id={formId} onSubmit={submitEdit} className="grid gap-4">
            <DetailsSection
              title="بيانات المستخدم"
              icon={UserRound}
              tone="pastel"
            >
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
            </DetailsSection>
          </form>
        </DashboardActionDialog>
      </Dialog>
    </>
  );
}
