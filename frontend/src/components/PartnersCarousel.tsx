"use client";

import { useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { partners } from "@/lib/data/partners";

const GAP = 24;

export function PartnersCarousel() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);
  const itemsPerSet = partners.length;
  const replicated = Array.from({ length: 3 }, () => partners).flat();

  const getScrollStep = useCallback(() => {
    const el = scrollRef.current;
    if (!el || !el.firstElementChild) return GAP;
    const gap = parseFloat(getComputedStyle(el).gap) || GAP;
    return (el.firstElementChild as HTMLElement).offsetWidth + gap;
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || initialized.current) return;
    initialized.current = true;

    const step = getScrollStep();
    const singleSetWidth = itemsPerSet * step;
    el.scrollLeft = Math.min(singleSetWidth, el.scrollWidth - el.clientWidth);

    const handleScroll = () => {
      const step = getScrollStep();
      const singleSetWidth = itemsPerSet * step;
      const maxScrollLeft = el.scrollWidth - el.clientWidth;

      if (el.scrollLeft <= singleSetWidth - step) {
        el.scrollLeft += singleSetWidth;
      }
      if (el.scrollLeft >= maxScrollLeft - step) {
        el.scrollLeft -= singleSetWidth;
      }
    };

    el.addEventListener("scroll", handleScroll, { passive: true });

    const ro = new ResizeObserver(() => {
      const step = getScrollStep();
      const singleSetWidth = itemsPerSet * step;
      const maxScrollLeft = el.scrollWidth - el.clientWidth;
      if (el.scrollLeft > maxScrollLeft) {
        el.scrollLeft = Math.min(singleSetWidth, maxScrollLeft);
      }
    });
    ro.observe(el);

    return () => {
      el.removeEventListener("scroll", handleScroll);
      ro.disconnect();
    };
  }, [itemsPerSet, getScrollStep]);

  return (
    <div
      ref={scrollRef}
      dir="ltr"
      className="flex gap-6 overflow-x-auto px-4"
      style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
    >
      {replicated.map((partner, i) => (
        <Link
          key={`${partner.id}-${i}`}
          href={`/partners/${partner.id}`}
          className="shrink-0 w-[340px] sm:w-[380px] group cursor-pointer"
        >
          <div className="relative h-72 w-full rounded-xl overflow-hidden shadow-lg transition-transform group-hover:scale-[1.02]">
            <Image
              src={partner.image}
              alt={partner.projectName}
              fill
              sizes="(max-width: 640px) 340px, 380px"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/10" />
            <div className="absolute inset-0 p-6 flex flex-col justify-between text-white">
              <div>
                <span className="text-xs font-medium bg-white/25 backdrop-blur-sm px-3 py-1 rounded-full">
                  {partner.category}
                </span>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl drop-shadow-md">{partner.logo}</span>
                  <span className="text-sm font-medium opacity-90 drop-shadow-md">
                    {partner.name}
                  </span>
                </div>
                <h3 className="text-lg font-bold mb-1 drop-shadow-md">
                  {partner.projectName}
                </h3>
                <p className="text-sm text-white/85 line-clamp-2 leading-relaxed drop-shadow-md">
                  {partner.brief}
                </p>
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
