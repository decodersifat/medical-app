"use client";

import React, { useEffect, useRef } from "react";
import { CourseDetails } from "@/app/public/types/course.details.types";
import NetworkImageFallback from "@/utils/network-image-fallback";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { UserCheck } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function CourseInstructors({ data }: { data: CourseDetails }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = containerRef.current?.querySelectorAll(".instructor-card");
      if (cards) {
        gsap.fromTo(
          cards,
          { y: 50, opacity: 0, scale: 0.95 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.8,
            ease: "power3.out",
            stagger: 0.2,
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="mt-16 space-y-8 text-white">
      {/* ── Section Heading ──────────────────────── */}
      <div className="flex items-center gap-4">
        <div className="section-divider-dark flex-1" />
        <span className="text-[10px] font-extrabold tracking-[0.25em] text-slate-400 uppercase flex items-center gap-1.5">
          <UserCheck size={12} className="text-primary animate-pulse" /> Distinguished Faculty
        </span>
        <div className="section-divider-dark flex-1" />
      </div>

      <div className="relative pl-2">
        <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-2 uppercase tracking-tight">
          {data.instructors.title}
        </h2>
        <p className="text-sm text-slate-350 mb-8 max-w-xl">
          Learn directly from certified medical specialists and seasoned clinicians dedicated to your professional success.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-1">
        {data.instructors.list.map((i) => (
          <div
            key={i.id}
            className="instructor-card glass-card-dark rounded-3xl p-6 md:p-8 hover:border-primary/20 transition-all duration-500 overflow-hidden relative group cursor-default"
          >
            <div className="absolute right-0 bottom-0 w-32 h-32 bg-primary/5 rounded-tl-full -mr-10 -mb-10 blur-xl group-hover:bg-primary/10 transition-all duration-500" />
            
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start relative z-10">
              <div className="relative shrink-0 mx-auto sm:mx-0">
                <div className="relative h-20 w-20 md:h-24 md:w-24 overflow-hidden rounded-2xl bg-slate-900/50 p-1 transition-transform duration-500 group-hover:scale-105 group-hover:rotate-1 shadow-md border border-white/10">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/15 to-transparent rounded-2xl" />
                  <NetworkImageFallback
                    src={i.avatarSrc}
                    alt={i.avatarAlt}
                    className="h-full w-full object-cover rounded-xl"
                    fallbackVariant="avatar"
                    fallbackClassName="h-full w-full rounded-xl"
                    iconClassName="h-8 w-8 text-primary/45"
                  />
                </div>
                <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-primary border-2 border-[#0d1426] flex items-center justify-center shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                </div>
              </div>

              <div className="flex-1 space-y-2 text-center sm:text-left">
                <div className="space-y-0.5">
                  <p className="text-lg md:text-xl font-extrabold text-white tracking-tight group-hover:text-primary transition-colors">
                    {i.name}
                  </p>
                  <p className="text-[10px] font-extrabold tracking-[0.12em] text-primary uppercase bg-primary/10 px-2.5 py-1 inline-block rounded-full">
                    {i.role}
                  </p>
                </div>
                
                <div className="quote-mark relative mt-4 pt-2">
                  <p className="text-sm md:text-base italic leading-relaxed text-slate-300 relative z-10 pl-4 border-l-2 border-primary/20">
                    “{i.quote}”
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
