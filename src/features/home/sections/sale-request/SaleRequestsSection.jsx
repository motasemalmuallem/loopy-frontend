import { Shirt } from "lucide-react";
import { Link } from "react-router";
import { useAuthStore } from "@/features/auth/authStore.js";
import { mockEnabled, useSession } from "@/features/dashboard/session";
import { Button } from "@/features/dashboard/ui/button";
import { CustomerSaleRequests } from "@/features/dashboard/features/orders/components/CustomerSaleRequests";
import { SectionContainer } from "@/shared/components/SectionContainer";

function SaleRequestBanner({ children }) {
  return (
    <SectionContainer
      dir="rtl"
      aria-labelledby="sale-request-title"
      className="home-section-spacing"
    >
      <div className="flex flex-col items-start gap-5 rounded-3xl bg-loopie-pink-100/35 p-6 md:flex-row md:items-center md:justify-between md:px-12 md:py-8">
        <div className="flex items-start gap-3 md:items-center md:gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-background text-secondary md:size-16 md:rounded-2xl">
            <Shirt aria-hidden="true" className="size-6 md:size-8" />
          </span>
          <div>
            <h2
              id="sale-request-title"
              className="mb-1 scroll-mt-20 text-2xl font-bold md:text-[27px] lg:scroll-mt-28"
            >
              عندك قطع صغرت عليهن؟
            </h2>
            <p className="text-muted-foreground">
              اعرضها على لوبي، ومنقيّمها مقابل نقاط لفرحة جديدة.
            </p>
          </div>
        </div>
        <div className="ms-14 shrink-0 md:ms-0">{children}</div>
      </div>
    </SectionContainer>
  );
}

export function SaleRequestsSection() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const account = useSession((state) => state.account);

  if (mockEnabled && !accessToken && account?.role === "user") {
    return (
      <CustomerSaleRequests
        renderSubmitAction={(openForm) => (
          <SaleRequestBanner>
            <Button variant="outline" onClick={openForm}>
              اعرض قطعتك
            </Button>
          </SaleRequestBanner>
        )}
      />
    );
  }

  return (
    <SaleRequestBanner>
      {accessToken || account ? (
        <p className="text-sm text-muted-foreground">
          إرسال طلبات البيع غير متاح حالياً.
        </p>
      ) : (
        <Button variant="outline" asChild>
          <Link to="/sign-in">اعرض قطعتك</Link>
        </Button>
      )}
    </SaleRequestBanner>
  );
}
