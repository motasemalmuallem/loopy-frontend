import { paths } from "@/app/router/paths.js";
import { useCanUseStorefront } from "@/features/auth/hooks/useIsAdmin.js";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { Button } from "@/shared/components/ui/button";
import { SectionContainer } from "@/shared/components/SectionContainer";
import bannerImage from "./assets/pack-kids-clothes.webp";

function SaleRequestBanner({ children }) {
  return (
    <SectionContainer
      dir="rtl"
      aria-labelledby="sale-request-title"
      className="home-section-spacing"
    >
      <div className="relative isolate mx-auto grid max-w-300 overflow-hidden rounded-sale-banner bg-loopie-sale-banner font-sans md:min-h-90 md:content-center">
        <div className="relative z-10 flex min-w-0 flex-col items-start gap-4 px-6 py-8 md:w-5/12 lg:gap-5 lg:px-10 xl:ps-12">
          <h2
            id="sale-request-title"
            className="scroll-mt-20 text-heading-md leading-snug font-bold lg:scroll-mt-28 lg:text-heading-lg"
          >
            عندك قطع صغرت على طفلك؟
          </h2>
          <p className="max-w-sm text-base leading-relaxed text-foreground">
            اعرضها على لوبي، ومنقيّمها مقابل نقاط لتختار قطع تناسب
          </p>
          {children}
        </div>
        <img
          src={bannerImage}
          alt="يدان ترتّبان كنزة أطفال زرقاء داخل صندوق ملابس"
          loading="lazy"
          width={1280}
          height={853}
          className="home-sale-banner-image aspect-3/2 w-full object-cover object-center md:absolute md:inset-y-0 md:left-0 md:aspect-auto md:h-full md:w-7/12"
        />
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
