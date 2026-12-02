import { ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router";
import jumpIcon from "@/assets/icons/jump.svg";
import { Footer } from "@/layouts/footer/Footer.jsx";
import { Navbar } from "@/layouts/navbar/Navbar.jsx";
import { SectionContainer } from "@/shared/components/SectionContainer.jsx";
import PieceRequestForm from "../components/PieceRequestForm.jsx";

export default function RequestPiecePage() {
  const navigate = useNavigate();
  const content = (
    <PieceRequestForm
      onCancel={() => navigate("/")}
      onSubmitted={() => navigate("/")}
    />
  );

  return (
    <>
      <Navbar />
      <main
        dir="rtl"
        className="home-palette home-motion overflow-x-clip bg-linear-to-br from-loopie-blue-100/12 via-background to-loopie-pink-100/8 font-sans text-foreground"
      >
        <style>{`
          .request-piece-scope :is(input, textarea, select) {
            box-shadow: 0 2px 9px -2px rgb(15 23 42 / 0.06);
            transition: box-shadow 180ms ease, border-color 180ms ease, background-color 180ms ease;
          }
          .request-piece-scope :is(input, textarea, select):hover {
            box-shadow: 0 4px 13px -2px rgb(15 23 42 / 0.08);
          }
          .request-piece-scope :is(input, textarea, select):focus-visible {
            outline: 2px solid color-mix(in oklab, var(--ring, #3b82f6) 70%, transparent);
            outline-offset: 2px;
            box-shadow:
              0 0 0 3.5px color-mix(in oklab, var(--ring, #3b82f6) 16%, transparent),
              0 5px 14px -3px rgb(15 23 42 / 0.11);
          }
        `}</style>

        <SectionContainer
          as="div"
          className="request-piece-scope grid gap-5 pt-4 pb-0 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:duration-500 sm:gap-6 sm:pt-6 sm:pb-0"
        >
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <header className="space-y-1 text-center sm:text-start">
              <h1 className="text-heading-md font-extrabold text-foreground sm:text-heading-lg lg:text-heading-xl">
                قطعتك على بالنا
              </h1>
              <p className="text-sm text-muted-foreground sm:text-base">
                ما لقيت طلبك؟ خلّينا ندوّر عليه سوا.
              </p>
            </header>

            <Link
              to="/"
              className="inline-flex min-h-10 shrink-0 items-center gap-2 self-center rounded-full border border-primary/12 bg-background/90 px-4 text-sm text-primary/85 shadow-2xs hover:border-primary/25 hover:bg-loopie-soft-blue/50 hover:shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring/70 motion-safe:transition-[background-color,border-color,color,box-shadow,translate] motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 sm:self-auto"
            >
              <ArrowRight aria-hidden="true" className="size-4" />
              العودة للرئيسية
            </Link>
          </div>

          <div className="grid min-w-0 items-start gap-6 sm:gap-8 lg:grid-cols-12">
            <aside className="min-w-0 space-y-3 rounded-3xl border border-border/75 bg-linear-to-br from-loopie-blue-100/28 via-loopie-gold-100/18 to-loopie-pink-100/20 p-5 text-center shadow-2xs transition-shadow duration-200 hover:shadow-xs focus-within:ring-2 focus-within:ring-ring/20 sm:space-y-4 sm:p-6 sm:text-start lg:col-span-5">
              <img
                src={jumpIcon}
                alt="شخصية Loopie"
                className="mx-auto h-28 w-auto max-w-full object-contain transition-transform duration-300 ease-out hover:scale-[1.03] sm:h-36 lg:mx-0 lg:h-44"
              />
              <h2 className="text-heading-sm font-extrabold text-foreground sm:text-heading-md lg:text-heading-lg">
                ابعت الفكرة، وخلّي الباقي علينا.
              </h2>
              <p className="text-sm leading-7 text-muted-foreground sm:text-base">
                صورة، رابط، أو رقم منتج؛ أي تفصيل بيساعدنا نلاقي القطعة المناسبة لصغيرك.
              </p>
              <ul className="mx-auto inline-block list-disc space-y-1.5 pr-5 text-start text-sm leading-7 text-muted-foreground sm:mx-0 sm:block sm:text-base">
                <li>حدّد المقاس والعمر المناسب.</li>
                <li>أضف الرابط أو رقم المنتج إن وجد.</li>
                <li>التوفّر والتقييم بيتأكدوا بعد المراجعة.</li>
              </ul>
            </aside>

            <div className="mb-0 w-full min-w-0 rounded-3xl transition-shadow duration-200 focus-within:shadow-xs lg:col-span-7">
              {content}
            </div>
          </div>
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}