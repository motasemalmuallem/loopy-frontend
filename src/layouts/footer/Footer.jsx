import { Button } from "@/shared/components/ui/button";
import { useCanUseStorefront } from "@/features/auth/hooks/useIsAdmin.js";
import { paths } from "@/app/router/paths.js";
import {
  Camera,
  Globe,
  Mail,
  MessageCircle,
  Music2,
  Send,
  Sparkles,
} from "lucide-react";
import { IconBrandFacebook } from "@tabler/icons-react";
import { useInView } from "motion/react";
import { useRef } from "react";
import { useContactLinks } from "@/features/contact/hooks/useContactLinks.js";
import { Link } from "react-router";
import icon from "@/assets/icons/icon.svg?raw";
import wordmark from "@/assets/icons/wordmark.svg";
import { SectionContainer } from "@/shared/components/SectionContainer";
import compactFooterCloud from "./assets/footer-cloud-compact.svg";
import footerCloud from "./assets/footer-cloud.svg";

const socialIcons =
  "grid size-11 place-items-center rounded-full border border-primary bg-primary text-primary-foreground shadow-sm shadow-foreground/15 hover:border-loopie-blue-600 hover:bg-loopie-blue-600 hover:shadow-md hover:shadow-foreground/20 motion-safe:transition-[background-color,border-color,box-shadow,translate] motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-0.5";
const footerLink =
  "inline-flex min-h-6 min-w-6 items-center rounded-sm underline decoration-transparent underline-offset-4 hover:text-primary hover:decoration-current focus-visible:text-primary focus-visible:decoration-current motion-safe:transition-colors";

const platforms = {
  WHATSAPP: ["واتساب", MessageCircle],
  INSTAGRAM: ["إنستغرام", Camera],
  FACEBOOK: ["فيسبوك", IconBrandFacebook],
  TIKTOK: ["تيك توك", Music2],
  TELEGRAM: ["تيليغرام", Send],
  WEBSITE: ["الموقع الإلكتروني", Globe],
  EMAIL: ["البريد الإلكتروني", Mail],
};

export function Footer({ storyButtonShadow } = {}) {
  const footerRef = useRef(null);
  const isNearFooter = useInView(footerRef, { margin: "320px", once: true });
  const canUseStorefront = useCanUseStorefront();
  const { data: contactLinks = [] } = useContactLinks({ enabled: isNearFooter });
  return (
    <footer
      ref={footerRef}
      dir="rtl"
      className="relative isolate mx-auto mt-12 max-w-screen-2xl"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-loopie-soft-blue mask-(--footer-cloud-compact) mask-size-[100%_100%] mask-no-repeat lg:mask-(--footer-cloud)"
        style={{
          "--footer-cloud-compact": `url("${compactFooterCloud}")`,
          "--footer-cloud": `url("${footerCloud}")`,
        }}
      />
      <SectionContainer as="div" className="w-4/5 px-0 pt-16 sm:px-0 lg:pt-20">
        <div className="grid gap-8 pb-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link
              to={paths.home}
              aria-label="Loopie — الرئيسية"
              className="group inline-flex items-center gap-2 rounded-sm"
            >
              <span
                aria-hidden="true"
                className="grid size-10 place-items-center [&>svg]:size-full [&_.loopie-brand-mouth]:origin-center [&_.loopie-brand-mouth]:transform-fill [&_.loopie-brand-mouth]:motion-safe:transition-transform [&_.loopie-brand-mouth]:group-hover:scale-115 [&_.loopie-brand-mouth]:group-focus-visible:scale-115"
                dangerouslySetInnerHTML={{ __html: icon }}
              />
              <img loading="lazy" src={wordmark} alt="" className="w-24" />
            </Link>
            <h2 className="mt-5 text-2xl font-extrabold">
              كل قطعة… إلها حكاية.
            </h2>
            <p className="mt-3 text-sm leading-loose text-muted-foreground">
              خلّي حكايتها تكمل مع لوبي.
              <br />
              اختيارات حلوة لصغيرك، وألطف على بكرا.
            </p>
            <Button
              asChild
              variant="storefront"
              size="lg"
              shadow={storyButtonShadow}
              className="mt-4"
            >
              <Link to={paths.products}>
                <Sparkles aria-hidden="true" />
                بلّش الحكاية
              </Link>
            </Button>
          </div>

          <nav aria-label="اكتشف لوبي">
            <h2 className="mb-5 font-bold">اكتشف لوبي</h2>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <Link to={paths.products} className={footerLink}>
                  منتجاتنا
                </Link>
              </li>
              <li>
                <Link to={paths.bundles} className={footerLink}>
                  كل الباقات
                </Link>
              </li>
              <li>
                <Link to={paths.story} className={footerLink}>
                  قصّتنا
                </Link>
              </li>
              {canUseStorefront && (
                <>
                  <li>
                    <Link to={paths.requestPiece} className={footerLink}>
                      اطلب قطعة
                    </Link>
                  </li>
                  <li>
                    <Link to={paths.sellPiece} className={footerLink}>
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
                <Link to={paths.account} className={footerLink}>
                  حسابي ونقاطي
                </Link>
              </li>
              <li>
                <Link to={paths.contact} className={footerLink}>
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
              className="mt-3 inline-flex min-h-6 min-w-6 items-center rounded-sm text-sm font-bold text-primary underline underline-offset-4 hover:text-loopie-blue-600 focus-visible:text-loopie-blue-600 motion-safe:transition-colors"
            >
              ابعتلنا رسالة
            </Link>
            {contactLinks.length > 0 && (
              <nav
                aria-label="روابط التواصل"
                className="mt-5 flex flex-wrap gap-2"
              >
                {contactLinks.map(({ id, platform, url }) => {
                  const [label, Icon] = platforms[platform];
                  const isEmail = url.toLowerCase().startsWith("mailto:");
                  return (
                    <a
                      key={id}
                      href={url}
                      aria-label={label}
                      className={socialIcons}
                      target={isEmail ? undefined : "_blank"}
                      rel={isEmail ? undefined : "noopener noreferrer"}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </a>
                  );
                })}
              </nav>
            )}
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-x-8 gap-y-3 border-t border-primary/15 py-5 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} لوبي. بكل حب وعناية.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link to={paths.terms} className={footerLink}>
              الخصوصية
            </Link>
            <Link to={paths.terms} className={footerLink}>
              الشروط والأحكام
            </Link>
            <span>صُنع للصغار… ولعالمهم الكبير</span>
          </div>
        </div>
      </SectionContainer>
    </footer>
  );
}
