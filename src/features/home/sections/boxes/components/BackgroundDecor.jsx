import bottomCloud from "../assets/bottom-cloud.svg";
import line from "../assets/line.svg";
import topCloud from "../assets/top-cloud.svg";

export function BackgroundDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
    >
      <div
        style={{ maskImage: `url("${line}")` }}
        className="absolute inset-x-0 top-1/2 hidden aspect-4/1 -translate-y-1/2 bg-primary/35 mask-contain mask-center mask-no-repeat md:block"
      />
      <div
        style={{ maskImage: `url("${topCloud}")` }}
        className="absolute start-0 top-0 size-20 bg-loopie-blue-100/55 mask-contain mask-top-right mask-no-repeat md:size-36 lg:size-44"
      />
      <div
        style={{ maskImage: `url("${bottomCloud}")` }}
        className="absolute end-0 -bottom-3 size-20 bg-loopie-blue-100/55 mask-contain mask-bottom-left mask-no-repeat md:size-36 lg:size-44"
      />
    </div>
  );
}
