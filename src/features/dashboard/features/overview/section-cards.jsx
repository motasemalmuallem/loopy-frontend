import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react";
import { Badge } from "@/features/dashboard/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/features/dashboard/ui/card";
export function SectionCards({ metrics } = {}) {
  if (metrics)
    return (
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map(({ label, value, note }) => (
          <Card key={label} className="min-w-0 gap-2 px-4">
            <dt className="text-label text-muted-foreground">{label}</dt>
            <dd className="text-heading-lg tabular-nums text-primary">
              {value}
            </dd>
            {note && (
              <dd className="text-caption text-muted-foreground">{note}</dd>
            )}
          </Card>
        ))}
      </dl>
    );
  return (
    <div className="grid grid-cols-1 gap-3 @lg/main:grid-cols-2 @5xl/main:grid-cols-4">
      <Card className="@container/card min-w-0 gap-4 py-4 shadow-none">
        <CardHeader className="px-4">
          <CardDescription>Total Revenue</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            $1,250.00
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <IconTrendingUp />
              +12.5%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 px-4 text-sm">
          <div className="flex flex-wrap items-center gap-2 font-medium">
            Trending up this month <IconTrendingUp className="size-4" />
          </div>
          <div className="text-muted-foreground">
            Visitors for the last 6 months
          </div>
        </CardFooter>
      </Card>
      <Card className="@container/card min-w-0 gap-4 py-4 shadow-none">
        <CardHeader className="px-4">
          <CardDescription>New Customers</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            1,234
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <IconTrendingDown />
              -20%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 px-4 text-sm">
          <div className="flex flex-wrap items-center gap-2 font-medium">
            Down 20% this period <IconTrendingDown className="size-4" />
          </div>
          <div className="text-muted-foreground">
            Acquisition needs attention
          </div>
        </CardFooter>
      </Card>
      <Card className="@container/card min-w-0 gap-4 py-4 shadow-none">
        <CardHeader className="px-4">
          <CardDescription>Active Accounts</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            45,678
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <IconTrendingUp />
              +12.5%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 px-4 text-sm">
          <div className="flex flex-wrap items-center gap-2 font-medium">
            Strong user retention <IconTrendingUp className="size-4" />
          </div>
          <div className="text-muted-foreground">Engagement exceed targets</div>
        </CardFooter>
      </Card>
      <Card className="@container/card min-w-0 gap-4 py-4 shadow-none">
        <CardHeader className="px-4">
          <CardDescription>Growth Rate</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            4.5%
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <IconTrendingUp />
              +4.5%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 px-4 text-sm">
          <div className="flex flex-wrap items-center gap-2 font-medium">
            Steady performance increase <IconTrendingUp className="size-4" />
          </div>
          <div className="text-muted-foreground">Meets growth projections</div>
        </CardFooter>
      </Card>
    </div>
  );
}
