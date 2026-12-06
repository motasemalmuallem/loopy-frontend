import { LoopieMascot } from "@/shared/components/LoopieMascot/LoopieMascot";

export function EnvironmentIllustration({ alt, backdrop }) {
  return (
    <div className="relative isolate mx-auto grid h-40 w-full max-w-64 place-items-center md:h-52 md:max-w-none lg:h-60">
      {backdrop && (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-loopie-gold-100/55 mask-size-[100%_100%] mask-no-repeat"
          style={{ maskImage: `url("${backdrop}")` }}
        />
      )}
      <div role="img" aria-label={alt}>
        <LoopieMascot
          pose="globe"
          className="[--loopie-mascot-width:7.5rem] md:[--loopie-mascot-width:10rem] lg:[--loopie-mascot-width:11.5rem]"
        />
      </div>
    </div>
  );
}
