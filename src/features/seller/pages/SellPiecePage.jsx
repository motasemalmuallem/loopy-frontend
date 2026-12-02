import { ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router";
import clothesIcon from "@/assets/icons/clothes.svg";
import { CustomerSaleForm } from "@/features/dashboard/features/orders/components/CustomerSaleForm.jsx";
import { Footer } from "@/layouts/footer/Footer.jsx";
import { Navbar } from "@/layouts/navbar/Navbar.jsx";
import { SectionContainer } from "@/shared/components/SectionContainer.jsx";

export default function SellPiecePage() {
  const navigate = useNavigate();
  const content = <CustomerSaleForm standalone onClose={() => navigate("/")} />;

  return (
    <>
      <Navbar />
      <main
        dir="rtl"
        className="min-h-screen overflow-x-clip bg-background font-sans text-foreground"
      >
        <SectionContainer as="div" className="grid gap-5 py-5 sm:gap-6 sm:py-8">
          <Link
            to="/"
            className="inline-flex min-h-10 items-center gap-2 justify-self-start rounded-full border border-primary/20 px-4 text-sm text-primary hover:bg-loopie-soft-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowRight aria-hidden="true" className="size-4" />
            العودة للرئيسية
          </Link>

          <header className="space-y-1 text-center sm:text-start">
            <h1 className="text-heading-md font-extrabold text-foreground sm:text-heading-lg lg:text-heading-xl">
              اعرض قطعتك
            </h1>
            <p className="text-sm text-muted-foreground sm:text-base">
              صغرت على صغيرك؟ يمكن تكون بداية حكاية حلوة لغيره.
            </p>
          </header>

          <div className="grid min-w-0 items-start gap-6 sm:gap-8 lg:grid-cols-12">
            <aside className="min-w-0 space-y-3 text-center sm:space-y-4 sm:text-start lg:col-span-5">
              <img
                src={clothesIcon}
                alt="شخصية Loopie"
                className="mx-auto h-28 w-auto max-w-full object-contain sm:h-36 lg:mx-0 lg:h-44"
              />
              <h2 className="text-heading-sm font-extrabold text-foreground sm:text-heading-md lg:text-heading-lg">
                من قطعة قديمة… لفرحة جديدة.
              </h2>
              <p className="text-sm leading-7 text-muted-foreground sm:text-base">
                ورجينا القطعة واحكيلنا عن حالتها. بعد المراجعة، منقدّم تقييم بالنقاط لتستخدمها بقطع تانية.
              </p>
              <ul className="mx-auto inline-block list-disc space-y-1.5 pr-5 text-start text-sm leading-7 text-muted-foreground sm:mx-0 sm:block sm:text-base">
                <li>صوّر القطعة بإضاءة واضحة.</li>
                <li>اذكر أي ملاحظات أو عيوب بصراحة.</li>
                <li>التوفّر والتقييم بيتأكدوا بعد المراجعة.</li>
              </ul>
            </aside>

            <div className="min-w-0 w-full lg:col-span-7">{content}</div>
          </div>
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}