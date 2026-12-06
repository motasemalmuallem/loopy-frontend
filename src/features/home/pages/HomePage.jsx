import { Navbar } from "@/layouts/navbar/Navbar";
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { Footer } from "@/layouts/footer/Footer";
import { HeroSection } from "../sections/hero/HeroSection";
import { HomeScrollReveal } from "../components/HomeScrollReveal";
import { useInView } from "motion/react";
import { ContentReveal } from "@/shared/components/ContentReveal";
import "@/shared/styles/home.css";

const HomeProductsSection = lazy(
  () => import("../sections/products/HomeProductsSection"),
);
const SaleRequestsSection = lazy(() =>
  import("../sections/sale-request/SaleRequestsSection").then((module) => ({
    default: module.SaleRequestsSection,
  })),
);
const WhyLoopySection = lazy(() =>
  import("../sections/why-loopie/WhyLoopySection").then((module) => ({
    default: module.WhyLoopySection,
  })),
);
const TestimonialsSection = lazy(() =>
  import("../sections/testimonials/TestimonialsSection").then((module) => ({
    default: module.TestimonialsSection,
  })),
);
const BoxOfferSection = lazy(() =>
  import("../sections/boxes/BoxOfferSection").then((module) => ({
    default: module.BoxOfferSection,
  })),
);
const RentalRequestBanner = lazy(() =>
  import("../sections/rental-catalog/RentalRequestBanner").then((module) => ({
    default: module.RentalRequestBanner,
  })),
);
const EnvironmentSection = lazy(() =>
  import("../sections/environment/EnvironmentSection").then((module) => ({
    default: module.EnvironmentSection,
  })),
);

function LazyHomeSection({
  id,
  component: Component,
  entrance,
  placeholder,
  className,
  revealWithContent,
}) {
  const section = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const isNearViewport = useInView(section, {
    margin: "600px 0px",
    once: true,
  });
  const { hash } = useLocation();
  const isHashTarget = Boolean(id) && hash === `#${id}`;

  useLayoutEffect(() => {
    if (loaded && isHashTarget) {
      section.current?.scrollIntoView({ behavior: "instant" });
    }
  }, [loaded, isHashTarget]);

  return (
    <div
      id={id}
      ref={section}
      className={
        loaded ? className : `${placeholder}${className ? ` ${className}` : ""}`
      }
    >
      {(isNearViewport || isHashTarget) && (
        <Suspense fallback={null}>
          <LazyHomeSectionContent
            component={Component}
            entrance={entrance}
            onLoaded={setLoaded}
            revealWithContent={revealWithContent}
          />
        </Suspense>
      )}
    </div>
  );
}

function LazyHomeSectionContent({
  component: Component,
  entrance,
  onLoaded,
  revealWithContent,
}) {
  useEffect(() => {
    onLoaded(true);
  }, [onLoaded]);

  return revealWithContent ? (
    <ContentReveal>
      <Component />
    </ContentReveal>
  ) : (
    <HomeScrollReveal entrance={entrance}>
      <Component />
    </HomeScrollReveal>
  );
}

export default function HomePage() {
  const { hash, key } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);

  return (
    <div className="home-palette">
      <Navbar />
      <main className="home-motion min-h-screen overflow-x-clip bg-background text-foreground">
        <HeroSection />
        <LazyHomeSection
          id="products"
          component={HomeProductsSection}
          entrance="rise"
          placeholder="min-h-[42rem] lg:min-h-[46rem]"
          className="scroll-mt-20 lg:scroll-mt-28"
          revealWithContent
        />
        <LazyHomeSection
          component={SaleRequestsSection}
          entrance="left"
          placeholder="min-h-[32rem] md:min-h-[26rem]"
        />
        <LazyHomeSection
          component={WhyLoopySection}
          entrance="rise"
          placeholder="min-h-[60rem] md:min-h-[44rem] lg:min-h-[26rem]"
        />
        <LazyHomeSection
          component={TestimonialsSection}
          entrance="zoom"
          placeholder="min-h-[27rem] lg:min-h-[24rem]"
        />
        <LazyHomeSection
          component={BoxOfferSection}
          entrance="right"
          placeholder="min-h-[60rem] lg:min-h-[67rem]"
        />
        <LazyHomeSection
          id="request-piece"
          component={RentalRequestBanner}
          entrance="left"
          placeholder="min-h-[21rem] lg:min-h-[19rem]"
          className="scroll-mt-20 lg:scroll-mt-28"
        />
        <LazyHomeSection
          id="environment"
          component={EnvironmentSection}
          entrance="lift"
          placeholder="min-h-[32rem] md:min-h-[25rem] lg:min-h-[23rem]"
        />
      </main>
      <Footer storyButtonShadow="soft" />
    </div>
  );
}
