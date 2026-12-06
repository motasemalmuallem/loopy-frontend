import { useEffect, useRef } from "react";
import { Button } from "@/shared/components/ui/button";
import { useSaleRequestImage } from "../hooks/useSaleRequests.js";

function SaleRequestImage({ userId, requestId, image, index }) {
  const query = useSaleRequestImage(userId, requestId, image.id);
  const blob = image instanceof Blob ? image : query.data;
  const imageRef = useRef(null);

  useEffect(() => {
    const element = imageRef.current;
    if (!blob || !element) return;
    const objectUrl = URL.createObjectURL(blob);
    element.src = objectUrl;
    return () => URL.revokeObjectURL(objectUrl);
  }, [blob]);

  return (
    <li className="grid min-w-0 place-items-center overflow-hidden rounded-xl border border-border bg-muted/40">
      {blob ? (
        <img
          loading="lazy"
          ref={imageRef}
          alt={`صورة القطعة ${index + 1}`}
          className="aspect-square w-full object-contain"
        />
      ) : query.isError ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => query.refetch()}
        >
          إعادة تحميل الصورة
        </Button>
      ) : (
        <span className="p-3 text-caption text-muted-foreground" role="status">
          جارٍ تحميل الصورة…
        </span>
      )}
    </li>
  );
}

export function SaleRequestImages({ userId, requestId, images = [] }) {
  const sorted = images
    .filter((image) => image?.id || image instanceof Blob)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  if (!sorted.length) return null;

  return (
    <section className="grid gap-2" aria-label="صور القطعة">
      <h3 className="font-bold">صور القطعة</h3>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {sorted.map((image, index) => (
          <SaleRequestImage
            key={image.id ?? index}
            userId={userId}
            requestId={requestId}
            image={image}
            index={index}
          />
        ))}
      </ul>
    </section>
  );
}
