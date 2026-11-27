import { MoreHorizontal, Package } from "lucide-react";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { transitions } from "./product-rules";
import { productValues } from "./product-copy";

const productColumns = [
  ["sellerId", "hidden md:table-cell"],
  ["condition", "hidden lg:table-cell"],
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
      pending: "warning",
      rejected: "destructive",
      in: "success",
      low: "warning",
      out: "destructive",
    }[status] ?? "secondary";
  return <Badge variant={variant}>{t(status)}</Badge>;
}

export default function ProductsTable({ rows, sellers, t, onAction }) {
  return (
    <Table scrollLabel={t("listings")} className="min-w-0">
      <TableHeader className="bg-muted/50">
        <TableRow>
          <TableHead className="ps-3 text-start sm:ps-4">{t("name")}</TableHead>
          {productColumns.map(([key, style]) => (
            <TableHead key={key} className={style}>
              {t(key)}
            </TableHead>
          ))}
          <TableHead className="w-10">
            <span className="sr-only">{t("actions")}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((product) => {
          const values = productValues(product, sellers);
          const name = product.name;
          const actions = Object.keys(transitions).filter(
            (action) => transitions[action][product.status],
          );
          return (
            <TableRow key={product.id}>
              <TableCell className="ps-3 sm:ps-4">
                <button
                  type="button"
                  className="flex max-w-full items-center gap-2 text-start hover:text-primary focus-visible:outline-ring"
                  onClick={() => onAction("view", product)}
                >
                  {product.images[0] ? (
                    <img
                      src={product.images[0]}
                      alt=""
                      className="hidden size-10 shrink-0 rounded-md object-cover sm:block"
                    />
                  ) : (
                    <Package className="hidden size-8 sm:block" aria-hidden />
                  )}
                  <span className="min-w-0">
                    <span
                      className="block max-w-32 truncate font-medium sm:max-w-40 2xl:max-w-52"
                      title={name}
                    >
                      {name}
                    </span>
                    <bdi className="block text-xs text-muted-foreground">
                      {product.id}
                    </bdi>
                  </span>
                </button>
              </TableCell>
              {productColumns.map(([key, style]) => (
                <TableCell key={key} className={style}>
                  {key === "status" ? (
                    <ProductBadge status={values[key]} t={t} />
                  ) : key === "age" || key === "height" ? (
                    <bdi dir="ltr">{values[key]}</bdi>
                  ) : (
                    values[key]
                  )}
                </TableCell>
              ))}
              <TableCell>
                <DropdownMenu dir="rtl">
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={t("actions") + " · " + name}
                    >
                      <MoreHorizontal />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {["view", "edit", "stockAction", ...actions].map(
                      (action) => (
                        <DropdownMenuItem
                          key={action}
                          onSelect={() => onAction(action, product)}
                        >
                          {t(action)}
                        </DropdownMenuItem>
                      ),
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
