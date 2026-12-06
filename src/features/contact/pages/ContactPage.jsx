import { paths } from "@/app/router/paths.js";
import {
  ChevronLeft,
  Home,
  MapPin,
  MessageCircleMore,
  Sparkles,
} from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router";
import { Footer } from "@/layouts/footer/Footer";
import { Navbar } from "@/layouts/navbar/Navbar";
import { ContentReveal } from "@/shared/components/ContentReveal";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { LoopieMascot } from "@/shared/components/LoopieMascot/LoopieMascot";
import { ContactForm } from "../components/ContactForm";

export default function ContactPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  return (
    <>
      <Navbar />
      <main dir="rtl" className="bg-background text-foreground">
        <SectionContainer as="div" className="pt-5 pb-3 sm:pt-8">
          <nav
            aria-label="مسار الصفحة"
            className="mb-5 text-label text-muted-foreground sm:mb-6"
          >
            <ol className="flex items-center gap-2">
              <li>
                <Link
                  to={paths.home}
                  className="inline-flex items-center gap-1.5 rounded-sm text-primary underline-offset-4 hover:underline"
                >
                  <Home aria-hidden="true" className="size-4" />
                  الرئيسية
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronLeft className="size-4" />
              </li>
              <li aria-current="page">تواصل معنا</li>
            </ol>
          </nav>
          <ContentReveal immediate delay={0.06}>
            <div className="grid overflow-hidden rounded-3xl border border-primary/15 bg-primary-foreground/75 shadow-surface md:grid-cols-5">
              <header className="relative isolate grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 overflow-hidden bg-linear-to-br from-loopie-blue-100/55 via-loopie-soft-blue to-loopie-blue-100/25 p-4 sm:gap-5 sm:p-6 md:col-span-2 md:flex md:flex-col md:items-stretch md:justify-center lg:gap-7 lg:p-8">
                <div className="min-w-0">
                  <h1 className="text-2xl leading-tight font-extrabold text-foreground sm:text-4xl lg:text-5xl">
                    خلّينا نحكي
                  </h1>
                  <p className="mt-2 max-w-80 text-sm leading-relaxed text-muted-foreground sm:text-base lg:mt-3 lg:text-lg">
                    سؤال صغير أو فكرة كبيرة، منحب نسمع منك.
                  </p>
                  <p className="mt-3 inline-flex w-fit flex-wrap items-center gap-1.5 rounded-full border border-primary/15 bg-background/70 px-2.5 py-1 text-caption text-primary sm:px-3 sm:text-label">
                    <MapPin aria-hidden="true" className="size-4 shrink-0" />
                    دمشق، سوريا
                  </p>
                </div>
                <div
                  aria-hidden="true"
                  className="relative isolate grid size-24 shrink-0 place-items-center sm:size-32 md:mx-auto md:size-48 lg:size-56"
                >
                  <div className="absolute inset-2 -z-10 rounded-full border border-primary/10 bg-background/55" />
                  <div className="absolute inset-x-4 bottom-2 -z-10 h-5 rounded-full bg-loopie-pink-100/40 sm:h-8 md:inset-x-9 md:bottom-4" />
                  <LoopieMascot
                    pose="wave"
                    className="h-20 w-16 sm:h-26 sm:w-22 md:h-40 md:w-32 lg:h-48 lg:w-38 [&_.loopie-mascot]:h-full! [&_.loopie-mascot]:w-full!"
                  />
                  <span className="absolute start-0 top-1 grid size-7 place-items-center rounded-full border border-primary/15 bg-background text-primary shadow-sm sm:size-9 md:start-2 md:top-3 md:size-12">
                    <MessageCircleMore className="size-4 sm:size-5 md:size-6" />
                  </span>
                  <Sparkles className="absolute end-1 top-4 size-4 text-loopie-gold-400 sm:size-5 md:end-2 md:top-7 md:size-7" />
                </div>
              </header>
              <ContactForm />
            </div>
          </ContentReveal>
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
