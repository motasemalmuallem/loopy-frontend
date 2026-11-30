import bottomCloud from "../assets/bottom-cloud.svg";
import line from "../assets/line.svg";
import topCloud from "../assets/top-cloud.svg";

export function BackgroundDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
    >
      <img
        src={line}
        alt=""
        className="absolute inset-x-0 top-1/2 w-full -translate-y-1/2"
      />
      <img
        src={topCloud}
        alt=""
        className="absolute start-0 top-0 w-20 md:w-36 lg:w-44"
      />
      <img
        src={bottomCloud}
        alt=""
        className="absolute end-0 -bottom-3 w-20 md:w-36 lg:w-44"
      />
    </div>
  );
}
