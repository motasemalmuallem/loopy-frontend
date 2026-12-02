import { paths } from "@/app/router/paths.js";
import { useCanUseStorefront } from "@/features/auth/hooks/useIsAdmin.js";
import { Plus, Shirt } from "lucide-react";
import { useNavigate } from "react-router";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { Button } from "@/shared/components/ui/button";
import { SectionContainer } from "@/shared/components/SectionContainer";

function SaleRequestBanner({ children }) {
  return (
    <SectionContainer
      dir="rtl"
      aria-labelledby="sale-request-title"
      className="home-section-spacing"
    >
      <div className="flex flex-col items-start gap-5 rounded-3xl bg-loopie-pink-100/45 p-6 md:flex-row md:items-center md:justify-between md:px-12 md:py-8">
        <div className="flex items-start gap-3 md:items-center md:gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-background text-primary md:size-16 md:rounded-2xl">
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
  const navigate = useNavigate();
  const canUseStorefront = useCanUseStorefront();
  const accessToken = useAuthStore((state) => state.accessToken);
  const isRestoring = useAuthStore((state) => state.isRestoring);
  const account = useSession((state) => state.account);
  const signedIn = Boolean(accessToken || account);

  if (!canUseStorefront) return null;

  function openForm() {
    if (signedIn) {
      navigate(paths.sellPiece);
      return;
    }

    navigate("/sign-in?reason=login-required", {
      state: { from: { pathname: paths.sellPiece } },
    });
  }

  return (
    <SaleRequestBanner>
      <Button
        type="button"
        variant="storefront"
        size="lg"
        icon={Plus}
        className="scroll-mt-24 lg:scroll-mt-32"
        onClick={openForm}
        disabled={isRestoring}
      >
        اعرض قطعتك
      </Button>
    </SaleRequestBanner>
  );
}
