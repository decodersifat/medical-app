"use client";

import React, { useEffect, useRef } from "react";
import { MapPin, CalendarDays, Clock, CheckCircle2 } from "lucide-react";
import { CourseDetails } from "@/app/public/types/course.details.types";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function iconOf(key: "location" | "dates" | "time") {
  if (key === "location") return MapPin;
  if (key === "dates") return CalendarDays;
  return Clock;
}

export default function CourseAboutAndInfo({ data }: { data: CourseDetails }) {
  const learningObjectives = data.about.learningObjectives ?? [];
  const sectionRef = useRef<HTMLDivElement>(null);
  const aboutCardRef = useRef<HTMLDivElement>(null);
  const infoCardsRef = useRef<HTMLDivElement>(null);
  const objectivesRef = useRef<HTMLDivElement>(null);

  // ── 3D Card Hover Tilt (Applying ONLY to the small grid info cards) ──
  useEffect(() => {
    const cards = infoCardsRef.current?.querySelectorAll(".info-card");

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

  // ── GSAP Reveals ─────────────────────────────────
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (aboutCardRef.current) {
        gsap.fromTo(
          aboutCardRef.current,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: aboutCardRef.current,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );
      }

      if (infoCardsRef.current) {
        const cards = infoCardsRef.current.querySelectorAll(".info-card");
        gsap.fromTo(
          cards,
          { y: 35, opacity: 0, scale: 0.95 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.12,
            scrollTrigger: {
              trigger: infoCardsRef.current,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );
      }

      if (objectivesRef.current) {
        const items = objectivesRef.current.querySelectorAll(".objective-item");
        gsap.fromTo(
          items,
          { x: -15, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.5,
            ease: "power2.out",
            stagger: 0.08,
            scrollTrigger: {
              trigger: objectivesRef.current,
              start: "top 88%",
              toggleActions: "play none none none",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={sectionRef} className="space-y-10 perspective-container text-white">
      {/* ── Section Heading ──────────────────────── */}
      <div className="flex items-center gap-4">
        <div className="section-divider-dark flex-1" />
        <span className="text-[10px] font-extrabold tracking-[0.25em] text-slate-400 uppercase">
          Program Overview
        </span>
        <div className="section-divider-dark flex-1" />
      </div>

      {/* 
        ── UPGRADE: About Card ──
        Completely removed all on-mouse/hover active animations and visual changes 
        from this block. It stays perfectly solid, stable and clean on cursor hover
        to avoid any distractions during reading.
      */}
      <div
        ref={aboutCardRef}
        className="glass-card-dark rounded-3xl p-8 md:p-12 shadow-lg border-white/5"
      >
        <div className="space-y-6">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white uppercase tracking-tight">
            {data.about.title}
          </h2>
          <p className="text-base md:text-lg leading-[1.8] text-slate-300 font-medium">
            {data.about.description}
          </p>

          {learningObjectives.length > 0 ? (
            <div
              ref={objectivesRef}
              className="mt-10 border-t border-white/5 pt-8 space-y-5"
            >
              <p className="text-[10px] font-extrabold tracking-[0.2em] text-slate-400 uppercase">
                Learning Milestones
              </p>
              <div className="space-y-4">
                {learningObjectives.map((objective, index) => (
                  <div
                    key={`${objective}-${index}`}
                    className="objective-item flex items-start gap-4 group"
                  >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 transition-colors">
                      <CheckCircle2 size={13} className="text-primary" />
                    </span>
                    <p className="text-sm md:text-base leading-relaxed text-slate-350 transition-colors">
                      {objective}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* ── Info Cards Grid ──────────────────────── */}
      <div ref={infoCardsRef} className="grid gap-5 md:grid-cols-3">
        {data.info.map((it) => {
          const Icon = iconOf(it.key);
          return (
            <div
              key={it.key}
              className="info-card glass-card-dark rounded-3xl p-6 group cursor-default tilt-card shadow-md hover:shadow-lg transition-all"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="tilt-inner flex flex-col items-center text-center">
                <div className="icon-ring relative">
                  <div className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-primary/15 to-primary/5 group-hover:from-primary/25 group-hover:to-primary/10 transition-all duration-500 shadow-inner">
                    <Icon
                      size={20}
                      className="text-primary transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                </div>

                <p className="mt-5 text-xs font-extrabold tracking-widest text-white uppercase">
                  {it.title}
                </p>

                <div className="mt-3 space-y-1 text-sm font-medium text-slate-300">
                  {it.lines.map((l) => (
                    <p key={l}>{l}</p>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
