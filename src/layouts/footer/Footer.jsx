import { useCanUseStorefront } from "@/features/auth/hooks/useIsAdmin.js";
import { paths } from "@/app/router/paths.js";
import { Camera, Mail } from "lucide-react";
import { Link } from "react-router";
import icon from "@/assets/icons/icon.svg";
import wordmark from "@/assets/icons/wordmark.svg";
import { SectionContainer } from "@/shared/components/SectionContainer";
import compactFooterCloud from "./assets/footer-cloud-compact.svg";
import footerCloud from "./assets/footer-cloud.svg";

const socialIcons =
  "grid size-11 place-items-center rounded-full border border-primary/15 text-primary";

export function Footer() {
  const canUseStorefront = useCanUseStorefront();
  return (
    <footer
      dir="rtl"
      className="relative isolate mx-auto mt-12 mb-6 max-w-screen-2xl"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-loopie-soft-blue mask-(--footer-cloud-compact) mask-size-[100%_100%] mask-no-repeat lg:mask-(--footer-cloud)"
        style={{
          "--footer-cloud-compact": `url("${compactFooterCloud}")`,
          "--footer-cloud": `url("${footerCloud}")`,
        }}
      />
      <SectionContainer as="div" className="w-4/5 px-0 py-16 sm:px-0 lg:py-20">
        <div className="grid gap-8 pb-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link
              to={paths.home}
              aria-label="Loopie — الرئيسية"
              className="inline-flex items-center gap-2"
            >
              <img src={icon} alt="" className="h-10 w-auto" />
              <img src={wordmark} alt="" className="w-24" />
            </Link>
            <h2 className="mt-5 text-2xl font-extrabold">
              كل قطعة… إلها حكاية.
            </h2>
            <p className="mt-3 text-sm leading-loose text-muted-foreground">
              خلّي حكايتها تكمل مع لوبي.
              <br />
              اختيارات حلوة لصغيرك، وألطف على بكرا.
            </p>
            <Link
              to={paths.products}
              className="mt-4 inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90"
            >
              بلّش الحكاية
            </Link>
          </div>

          <nav aria-label="اكتشف لوبي">
            <h2 className="mb-5 font-bold">اكتشف لوبي</h2>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <Link to={paths.products} className="hover:text-primary">
                  منتجاتنا
                </Link>
              </li>
              <li>
                <Link to={paths.story} className="hover:text-primary">
                  قصّتنا
                </Link>
              </li>
              {canUseStorefront && (
                <>
                  <li>
                    <Link to={paths.requestPiece} className="hover:text-primary">
                      اطلب قطعة
                    </Link>
                  </li>
                  <li>
                    <Link to={paths.sellPiece} className="hover:text-primary">
                      اعرض قطعتك
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </nav>

          <nav aria-label="نحن هون لنساعدك">
            <h2 className="mb-5 font-bold">نحن هون لنساعدك</h2>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <span role="link" aria-disabled="true">
                  الأسئلة الشائعة
                </span>
              </li>
              <li>
                <Link to={paths.account} className="hover:text-primary">
                  حسابي ونقاطي
                </Link>
              </li>
              <li>
                <Link to={paths.contact} className="hover:text-primary">
                  تواصل معنا
                </Link>
              </li>
              <li>
                <span role="link" aria-disabled="true">
                  العناية بالقطع
                </span>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className="mb-5 font-bold">خلّينا على تواصل</h2>
            <p className="text-sm leading-loose text-muted-foreground">
              سؤال، اقتراح، أو فكرة حلوة؟
              <br />
              منحب نسمع منك.
            </p>
            <Link
              to={paths.contact}
              className="mt-3 inline-block text-sm font-bold text-primary underline underline-offset-4"
            >
              ابعتلنا رسالة
            </Link>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                disabled
                aria-label="إنستغرام"
                className={socialIcons}
              >
                <Camera className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled
                aria-label="فيسبوك"
                className={socialIcons}
              >
                <span aria-hidden="true" className="font-bold">
                  f
                </span>
              </button>
              <button
                type="button"
                disabled
                aria-label="البريد الإلكتروني"
                className={socialIcons}
              >
                <Mail className="size-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-x-8 gap-y-3 border-t border-primary/15 py-5 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} لوبي. بكل حب وعناية.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <span role="link" aria-disabled="true">
              الخصوصية
            </span>
            <span role="link" aria-disabled="true">
              الشروط والأحكام
            </span>
            <span>صُنع للصغار… ولعالمهم الكبير</span>
          </div>
        </div>
      </SectionContainer>
    </footer>
  );
}
