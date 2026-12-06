import { useState } from "react";
import { getDashboardDirection } from "@/features/dashboard/constants/dashboard-sections.js";
import { Button } from "@/shared/components/ui/button.jsx";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog.jsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select.jsx";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { orderStatusLabels, nextOrderStatus } from "../utils/order-display.js";

export function OrderStatusForm({ order, busy, onCancel, onSave }) {
  const [status, setStatus] = useState(order.status);
  const allowed = isMockMode
    ? Object.keys(orderStatusLabels)
    : [order.status, nextOrderStatus[order.status]].filter(Boolean);
  return (
    <form
      className="min-w-0 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!busy && status !== order.status) onSave({ status });
      }}
    >
      <DialogHeader>
        <DialogTitle>تعديل حالة الطلب</DialogTitle>
        <DialogDescription>
          رقم الطلب: <bdi>{order.id}</bdi>
        </DialogDescription>
      </DialogHeader>
      <Select
        dir={getDashboardDirection()}
        value={status}
        onValueChange={setStatus}
        disabled={busy}
      >
        <SelectTrigger aria-label="حالة الطلب">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {allowed.map((value) => (
            <SelectItem value={value} key={value}>
              {orderStatusLabels[value]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={onCancel}
        >
          إلغاء
        </Button>
        <Button type="submit" disabled={status === order.status} loading={busy}>
          حفظ التغييرات
        </Button>
      </DialogFooter>
    </form>
  );
}
