"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, Calendar, Clock, Sparkles } from "lucide-react";
import { CourseDetails } from "@/app/public/types/course.details.types";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function CourseItinerary({ data }: { data: CourseDetails }) {
  const [openDay, setOpenDay] = useState<number>(
    data.itinerary.days.find((d) => d.expanded)?.dayNumber ?? 1,
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const timelineLineRef = useRef<HTMLDivElement>(null);

  // ── 3D Card Hover Tilt ───────────────────────────
  useEffect(() => {
    const cards = containerRef.current?.querySelectorAll(".timeline-card");

    const applyTilt = (el: HTMLElement) => {
      const handleMouseMove = (e: MouseEvent) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        gsap.to(el, {
          rotateY: (x / rect.width) * 8,
          rotateX: -(y / rect.height) * 8,
          transformPerspective: 1000,
          ease: "power2.out",
          duration: 0.3,
        });
      };

      const handleMouseLeave = () => {
        gsap.to(el, {
          rotateY: 0,
          rotateX: 0,
          ease: "power2.out",
          duration: 0.5,
        });
      };

      el.addEventListener("mousemove", handleMouseMove);
      el.addEventListener("mouseleave", handleMouseLeave);

      return () => {
        el.removeEventListener("mousemove", handleMouseMove);
        el.removeEventListener("mouseleave", handleMouseLeave);
      };
    };

    const cleanupFns: Array<() => void> = [];

    cards?.forEach((card) => {
      const clean = applyTilt(card as HTMLElement);
      cleanupFns.push(clean);
    });

    return () => {
      cleanupFns.forEach((fn) => fn());
    };
  }, []);

  // ── GSAP Timeline growth & entries ───────────────
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (timelineLineRef.current) {
        gsap.fromTo(
          timelineLineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 75%",
              end: "bottom 75%",
              scrub: true,
            },
          }
        );
      }

      const dayCards = containerRef.current?.querySelectorAll(".timeline-item");
      dayCards?.forEach((card) => {
        const dot = card.querySelector(".timeline-dot");
        const cardInner = card.querySelector(".timeline-card");

        gsap.fromTo(
          dot,
          { scale: 0, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.5,
            ease: "back.out(1.7)",
            scrollTrigger: {
              trigger: card,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );

        gsap.fromTo(
          cardInner,
          { x: 30, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.6,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="mt-16 space-y-8 perspective-container text-white">
      {/* ── Section Heading ──────────────────────── */}
      <div className="flex items-center gap-4">
        <div className="section-divider-dark flex-1" />
        <span className="text-[10px] font-extrabold tracking-[0.25em] text-slate-400 uppercase flex items-center gap-1.5">
          <Sparkles size={12} className="text-primary animate-pulse" /> Curriculum Timeline
        </span>
        <div className="section-divider-dark flex-1" />
      </div>

      <div className="relative pl-2">
        <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-2 uppercase tracking-tight">
          {data.itinerary.title}
        </h2>
        <p className="text-sm text-slate-350 mb-10 max-w-xl">
          Review details of each session module below. Click on any module card to reveal the interactive segment outline.
        </p>
      </div>

      <div className="relative mt-8">
        {/* Track timeline axis (dark-friendly) */}
        <div className="absolute left-6 md:left-8 top-4 bottom-4 w-[3px] -translate-x-1/2 rounded-full bg-slate-800" />
        
        {/* Dynamic active growing progress track */}
        <div
          ref={timelineLineRef}
          className="timeline-line absolute left-6 md:left-8 top-4 bottom-4 w-[3px] -translate-x-1/2 rounded-full bg-primary origin-top shadow-[0_0_12px_rgba(34,195,238,0.5)] z-10"
        />

        <div className="space-y-10">
          {data.itinerary.days.map((d) => {
            const isOpen = openDay === d.dayNumber;

            return (
              <div key={d.dayNumber} className="timeline-item relative pl-14 md:pl-20">
                {/* Timeline Circle */}
                <div
                  className={[
                    "timeline-dot absolute left-6 md:left-8 top-8 -translate-x-1/2 -translate-y-1/2",
                    "grid h-10 w-10 md:h-12 md:w-12 place-items-center rounded-full text-sm font-extrabold transition-all duration-500 z-20",
                    isOpen
                      ? "bg-primary text-white shadow-lg shadow-primary/30 ring-4 ring-primary/20 scale-110 timeline-dot-active"
                      : "bg-[#0d1426] text-slate-400 border-2 border-slate-700 hover:border-primary/50 shadow-sm",
                  ].join(" ")}
                >
                  {d.dayNumber}
                </div>

                {/* Day Card */}
                <div
                  className="timeline-card transition-all duration-300 tilt-card"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div
                    className={[
                      "glass-card-dark rounded-3xl p-5 md:p-8 border transition-all duration-500 overflow-hidden shadow-md",
                      isOpen
                        ? "border-primary/20 bg-[#121c36]"
                        : "hover:border-slate-700 border-white/5",
                    ].join(" ")}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenDay(isOpen ? 0 : d.dayNumber)}
                      className="w-full text-left focus:outline-none"
                    >
                      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div className="space-y-3 flex-1">
                          <div className="flex flex-wrap items-center gap-3">
                            <span
                              className={[
                                "inline-flex items-center rounded-full px-4 py-1.5 text-[9px] font-extrabold tracking-[0.12em]",
                                isOpen
                                  ? "bg-primary/10 text-primary animate-pulse"
                                  : "bg-slate-800 text-slate-400",
                              ].join(" ")}
                            >
                              {d.dayPill}
                            </span>
                            <span className="text-[9px] font-extrabold tracking-[0.18em] text-slate-400 flex items-center gap-1 uppercase">
                              <Calendar size={11} className="text-slate-500" /> {d.dateLabel}
                            </span>
                          </div>

                          <h3 className="text-lg md:text-xl font-bold text-white uppercase tracking-tight transition-colors">
                            {d.title}
                          </h3>

                          <p className="text-sm leading-relaxed text-slate-300">
                            {d.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between md:justify-end gap-4 mt-2 md:mt-0 shrink-0">
                          <span className="text-[9px] font-extrabold tracking-[0.18em] text-slate-400 uppercase flex items-center gap-1">
                            <Clock size={11} className="text-slate-500" /> {d.trackLabel}
                          </span>
                          <div className="p-1.5 rounded-full hover:bg-slate-800 transition-colors">
                            <ChevronDown
                              size={18}
                              className={[
                                "text-slate-400 transition-transform duration-500",
                                isOpen ? "rotate-180 text-primary" : "",
                              ].join(" ")}
                            />
                          </div>
                        </div>
                      </div>
                    </button>

                    {/* Timeline accordion details */}
                    <div
                      className="accordion-content transition-all duration-500"
                      style={{
                        maxHeight: isOpen ? "1500px" : "0px",
                        opacity: isOpen ? 1 : 0,
                        marginTop: isOpen ? "1.5rem" : "0px",
                      }}
                    >
                      {isOpen && d.schedule?.length ? (
                        <div className="border-t border-white/5 pt-6">
                          <div className="space-y-6">
                            {d.schedule.map((s) => (
                              <div
                                key={s.id}
                                className="relative pl-8 group/item hover:bg-slate-900/30 p-2.5 -ml-2.5 rounded-2xl transition-all"
                              >
                                <span className="absolute left-1 top-4 h-3 w-3 rounded-full border-2 border-primary bg-slate-900 group-hover/item:bg-primary transition-all duration-300" />
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-[10px] font-extrabold tracking-wider text-primary bg-primary/5 px-2 py-0.5 rounded uppercase">
                                    {s.at}
                                  </p>
                                </div>
                                <p className="mt-2 text-sm font-bold text-white transition-colors group-hover/item:text-primary">
                                  {s.title}
                                </p>
                                <p className="mt-1 text-sm leading-relaxed text-slate-350">
                                  {s.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
