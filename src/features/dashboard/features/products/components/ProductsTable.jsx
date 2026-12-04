import { MoreHorizontal } from "lucide-react";
import { ProductImage } from "./ProductImage";
import { Badge } from "../../../../../shared/components/ui/badge";
import { RowActionButton } from "../../../ui/row-action-button";
import { RecordListTable } from "../../../ui/record-list";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../../../shared/components/ui/dropdown-menu";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableState,
} from "../../../../../shared/components/ui/table";
import { transitions } from "../utils/product-rules";
import { productValues } from "../constants/product-copy";

const productColumns = [
  ["sellerId", "hidden md:table-cell"],
  ["condition", "hidden md:table-cell"],
  ["age", "hidden 2xl:table-cell"],
  ["height", "hidden 2xl:table-cell"],
  ["price", "hidden sm:table-cell"],
  ["stock", "hidden lg:table-cell"],
  ["status", ""],
  ["date", "hidden 2xl:table-cell"],
];

export function ProductBadge({ status, t }) {
  const variant =
    {
      published: "success",
      rented: "warning",
      in: "success",
      low: "warning",
      out: "destructive",
    }[status] ?? "secondary";
  return <Badge variant={variant}>{t(status)}</Badge>;
}

export default function ProductsTable({
  rows,
  sellers,
  t,
  onAction,
  renderStatus,
  renderActions,
  extraColumns = [],
  showPrice = true,
  showActionsLabel = false,
  showProductId = true,
  centerProductName = false,
  adminImages = false,
  emptyMessage,
  label = t("listings"),
}) {
  const columns = showPrice
    ? productColumns
    : productColumns.filter(([key]) => key !== "price");
  return (
    <RecordListTable scrollLabel={label} aria-label={label}>
      <TableHeader>
        <TableRow>
          <TableHead
            className={
              centerProductName ? "text-center" : "ps-3 text-start sm:ps-4"
            }
          >
            {t("name")}
          </TableHead>
          {columns.map(([key, style]) => (
            <TableHead key={key} className={style}>
              {t(key)}
            </TableHead>
          ))}
          {extraColumns.map(({ label }) => (
            <TableHead key={label}>{label}</TableHead>
          ))}
          <TableHead className={showActionsLabel ? "w-24 min-w-24" : "w-10"}>
            <span className={showActionsLabel ? undefined : "sr-only"}>
              {t("actions")}
            </span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {!rows.length && emptyMessage && (
          <TableState colSpan={columns.length + extraColumns.length + 2}>
            {emptyMessage}
          </TableState>
        )}
        {rows.map((product) => {
          const values = productValues(product, sellers);
          const name = product.name;
          const actions = Object.keys(transitions).filter(
            (action) => transitions[action][product.status],
          );
          return (
            <TableRow key={product.id}>
              <TableCell
                className={centerProductName ? undefined : "ps-3 sm:ps-4"}
              >
                <button
                  type="button"
                  className={`flex max-w-full items-center gap-2 hover:text-primary focus-visible:outline-ring ${centerProductName ? "mx-auto text-center" : "text-start"}`}
                  onClick={() => onAction("view", product)}
                >
                  <ProductImage
                    defer
                    product={product}
                    admin={adminImages}
                    className="hidden size-10 shrink-0 rounded-md object-cover sm:block"
                  />
                  <span className="min-w-0">
                    <span
                      className="block max-w-32 truncate font-medium sm:max-w-40 2xl:max-w-52"
                      title={name}
                    >
                      {name}
                    </span>
                    {showProductId && (
                      <bdi className="block text-xs text-muted-foreground">
                        {product.id}
                      </bdi>
                    )}
                  </span>
                </button>
              </TableCell>
              {columns.map(([key, style]) => (
                <TableCell key={key} className={style}>
                  {key === "status" ? (
                    renderStatus ? (
                      renderStatus(product)
                    ) : (
                      <ProductBadge status={values[key]} t={t} />
                    )
                  ) : key === "age" || key === "height" ? (
                    <bdi dir="ltr">{values[key] ?? "—"}</bdi>
                  ) : (
                    (values[key] ?? "—")
                  )}
                </TableCell>
              ))}
              {extraColumns.map(({ label, render }) => (
                <TableCell key={label}>{render(product)}</TableCell>
              ))}
              <TableCell>
                {renderActions ? (
                  renderActions(product)
                ) : (
                  <DropdownMenu dir={getDashboardDirection()}>
                    <DropdownMenuTrigger asChild>
                      <RowActionButton
                        icon={MoreHorizontal}
                        label={t("actions") + " · " + name}
                      />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {["view", "edit", ...actions].map((action) => (
                        <DropdownMenuItem
                          key={action}
                          onSelect={() => onAction(action, product)}
                        >
                          {t(action)}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </RecordListTable>
  );
}
