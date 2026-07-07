"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Play } from "lucide-react";
import { ProductDetails } from "@/app/public/types/product.details";

function Badge({
  label,
  tone,
  icon,
}: {
  label: string;
  tone: "primary" | "dark";
  icon?: "workshop";
}) {
  const base =
    "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold tracking-wide";

  if (tone === "primary") {
    return <div className={`${base} bg-primary text-white`}>{label}</div>;
  }

  return (
    <div className={`${base} bg-black/80 text-white`}>
      {icon ? (
        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white/15" />
      ) : null}
      {label}
    </div>
  );
}

export default function ProductGalleryClient({
  product,
}: {
  product: ProductDetails;
}) {
  const images = useMemo(() => {
    const allImages = [
      product.media.heroImageUrl,
      ...(product.media.thumbnails?.map((item) => item.imageUrl) ?? []),
    ].filter(Boolean);

    return Array.from(new Set(allImages)).slice(0, 5);
  }, [product.media.heroImageUrl, product.media.thumbnails]);

  const [active, setActive] = useState(
    images[0] ?? "/photos/store_product.png",
  );

  useEffect(() => {
    setActive(images[0] ?? "/photos/store_product.png");
  }, [images]);

  return (
    <div className="flex h-full w-full">
      <div className="relative flex min-h-[430px] w-full flex-1 items-center overflow-hidden rounded-3xl bg-light-slate/5 p-4 sm:p-6 lg:h-full">
        <div className="absolute left-6 top-6 z-10 flex flex-col gap-2">
          {product.badges.map((badge) => (
            <Badge
              key={badge.id}
              label={badge.label}
              tone={badge.tone}
              icon={badge.icon}
            />
          ))}
        </div>

        <div className="relative mx-auto flex w-full max-w-[560px] items-center justify-center rounded-3xl p-3 sm:p-6">
          <div className="relative w-full overflow-hidden rounded-3xl bg-white">
            <div className="relative h-[350px] w-full">
              <img
                src={active}
                alt={product.title}
                // fill
                className="object-contain"
                sizes="(max-width: 1024px) 100vw, 50vw"
                // priority
              />
            </div>

            {product.media.heroHasPlayButton ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-slate-200">
                  <Play className="h-7 w-7 text-primary" />
                </div>
              </div>
            ) : null}
          </div>
        </div>
        {images.length > 1 ? (
          <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-3 rounded-2xl bg-white/90 p-2 shadow-sm backdrop-blur">
            {images.map((imageUrl, index) => {
              const isActive = imageUrl === active;

              return (
                <button
                  key={`${imageUrl}-${index}`}
                  type="button"
                  onClick={() => setActive(imageUrl)}
                  className={`relative h-16 w-16 overflow-hidden rounded-xl bg-white ring-1 transition-all ${
                    isActive
                      ? "ring-2 ring-primary"
                      : "ring-slate-200 hover:ring-slate-300"
                  }`}
                >
                  <img
                    src={imageUrl}
                    alt={`${product.title} - Thumbnail ${index + 1}`}
                    // fill
                    className="object-cover"
                    sizes="64px"
                  />
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}
