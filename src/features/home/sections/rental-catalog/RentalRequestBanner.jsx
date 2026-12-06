import { paths } from "@/app/router/paths.js";
import { useCanUseStorefront } from "@/features/auth/hooks/useIsAdmin.js";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { Clock3, Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge.jsx";
import teddy from "./assets/teddy.svg";

export function RentalRequestBanner() {
  const navigate = useNavigate();
  const canUseStorefront = useCanUseStorefront();
  const accessToken = useAuthStore((state) => state.accessToken);
  const isRestoring = useAuthStore((state) => state.isRestoring);
  const demoAccount = useSession((state) => state.account);
  const signedIn = !isRestoring && Boolean(accessToken || demoAccount);

  if (!canUseStorefront) return null;

  function openRequest() {
    if (signedIn) {
      navigate(paths.requestPiece);
      return;
    }

    navigate("/sign-in?reason=login-required", {
      state: { from: { pathname: paths.requestPiece } },
    });
  }

  return (
    <SectionContainer
      id="request-piece"
      dir="rtl"
      className="home-section-spacing scroll-mt-20 font-sans lg:scroll-mt-28"
    >
      <div className="grid grid-cols-[90px_1fr] items-center gap-4 rounded-3xl bg-loopie-gold-100/40 px-5 py-6 text-foreground md:grid-cols-[150px_1fr] md:gap-6 md:p-7 lg:grid-cols-[220px_1fr_auto] lg:gap-10 lg:px-16 lg:py-8">
        <img
          loading="lazy"
          src={teddy}
          alt="لوبي يحتضن دبدوب"
          className="rental-mascot-float row-span-2 h-36 w-full -rotate-6 object-contain md:h-44 lg:row-span-1 lg:w-44"
        />
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
            <Badge className="gap-1.5 rounded-full bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground shadow-sm sm:px-4 sm:text-base">
              <Clock3 aria-hidden="true" />
              قريباً
            </Badge>
            <p className="text-label text-primary">ببالك شي معيّن؟</p>
          </div>
          <h2 className="mb-2 text-heading-md lg:text-heading-lg">
            ما لقيت القطعة اللي بدّك ياها؟
          </h2>
          <p className="max-w-md text-sm text-muted-foreground lg:text-base">
            ورجينا شو ببالك! ابعت صورة أو رابط القطعة، ومنشوف إمكانية نشتريها
            ونأجّرك ياها.
          </p>
        </div>
        <Button
          type="button"
          variant="storefront"
          shadow="soft"
          size="lg"
          icon={Plus}
          disabled={isRestoring}
          onClick={openRequest}
          className="col-start-2 scroll-mt-24 justify-self-start lg:col-start-auto lg:scroll-mt-32"
        >
          اطلب قطعتك
        </Button>
      </div>
    </SectionContainer>
  );
}
