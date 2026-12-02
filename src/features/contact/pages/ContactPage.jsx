import { paths } from "@/routes/paths.js";
import { MapPin } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router";
import { Footer } from "@/layouts/footer/Footer";
import { Navbar } from "@/layouts/navbar/Navbar";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { LoopieMascot } from "@/shared/components/LoopieMascot/LoopieMascot";
import { ContactForm } from "../components/ContactForm";

export default function ContactPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Navbar sellHref="/#sale-request-title" />
      <main className="bg-background text-foreground">
        <SectionContainer as="div" className="max-w-5xl pt-5 pb-2 sm:pt-8">
          <nav
            aria-label="مسار الصفحة"
            className="mb-4 text-label text-muted-foreground"
          >
            <ol className="flex items-center gap-2">
              <li>
                <Link to={paths.home} className="text-primary hover:underline">
                  الرئيسية
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">تواصل معنا</li>
            </ol>
          </nav>
          <div className="grid overflow-hidden rounded-3xl border border-primary/20 bg-primary-foreground shadow-surface md:grid-cols-5">
            <header className="flex items-center justify-between gap-3 bg-loopie-soft-blue p-4 sm:p-6 md:col-span-2 md:flex-col md:items-start md:gap-5">
              <div>
                <h1 className="text-heading-md text-primary sm:text-heading-lg">
                  خلّينا نحكي
                </h1>
                <p className="mt-1 text-sm text-muted-foreground sm:text-body">
                  سؤال صغير أو فكرة كبيرة، منحب نسمع منك.
                </p>
                <p className="mt-3 flex items-center gap-1.5 text-label text-primary">
                  <MapPin aria-hidden="true" className="size-4 shrink-0" />
                  دمشق، سوريا
                </p>
              </div>
              <LoopieMascot
                pose="wave"
                className="h-20 w-16 shrink-0 sm:h-24 sm:w-20 md:h-44 md:w-36 md:self-center [&_.loopie-mascot]:h-full! [&_.loopie-mascot]:w-full!"
              />
            </header>
            <ContactForm />
          </div>
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
