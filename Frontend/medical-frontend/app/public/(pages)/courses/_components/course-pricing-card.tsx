"use client";

import React, { useEffect, useRef } from "react";
import { Check, Users, Info, ShieldCheck, Ticket, Calendar, AlertTriangle } from "lucide-react";
import Button from "@/components/buttons/button";
import { CourseDetails } from "@/app/public/types/course.details.types";
import Card from "@/components/cards/card";
import { useRouter } from "next/navigation";
import { getToken } from "@/utils/token/cookie_utils";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function money(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export default function CoursePricingCard({ data }: { data: CourseDetails }) {
  const router = useRouter();
  const p = data.pricing;
  const cardRef = useRef<HTMLDivElement>(null);
  const priceRef = useRef<HTMLParagraphElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const isEnrollmentDisabled = !!p.ctaDisabled;

  const handleEnrollment = () => {
    if (isEnrollmentDisabled) return;
    const checkoutRoute = `/public/workshop-checkout?workshopId=${data.id}`;

    if (typeof window !== "undefined") {
      sessionStorage.setItem(
        "publicCoursePostAuthRedirect",
        JSON.stringify({
          source: `/public/courses/details/${data.id}`,
          checkoutRoute,
          workshopId: data.id,
        }),
      );
    }

    const token = getToken();

    if (!token) {
      router.push("/public/auth/sign-in");
      return;
    }

    router.push(checkoutRoute);
  };

  // ── 3D Card Hover & Mouse Tilt ────────────────────
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      gsap.to(card, {
        rotateY: (x / rect.width) * 8,
        rotateX: -(y / rect.height) * 8,
        transformPerspective: 1000,
        boxShadow: "0 30px 60px -15px rgba(34, 195, 238, 0.25)",
        ease: "power2.out",
        duration: 0.3,
      });
    };

    const handleMouseLeave = () => {
      gsap.to(card, {
        rotateY: 0,
        rotateX: 0,
        boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.15)",
        ease: "power2.out",
        duration: 0.6,
      });
    };

    card.addEventListener("mousemove", handleMouseMove);
    card.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      card.removeEventListener("mousemove", handleMouseMove);
      card.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  // ── GSAP Reveals & Count-ups ──────────────────────
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: cardRef.current,
              start: "top 90%",
              toggleActions: "play none none none",
            },
          }
        );
      }

      if (featuresRef.current) {
        const items = featuresRef.current.querySelectorAll(".feature-item");
        gsap.fromTo(
          items,
          { x: 15, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.5,
            ease: "power2.out",
            stagger: 0.08,
            scrollTrigger: {
              trigger: featuresRef.current,
              start: "top 90%",
              toggleActions: "play none none none",
            },
          }
        );
      }

      if (priceRef.current && p.price > 0) {
        const valueObj = { val: 0 };
        gsap.to(valueObj, {
          val: p.price,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: priceRef.current,
            start: "top 90%",
            toggleActions: "play none none none",
          },
          onUpdate: () => {
            if (priceRef.current) {
              priceRef.current.innerText = money(valueObj.val);
            }
          },
        });
      }

      if (progressRef.current) {
        gsap.fromTo(
          progressRef.current,
          { width: "0%" },
          {
            width: `${p.filledPercent}%`,
            duration: 1.5,
            ease: "power3.out",
            scrollTrigger: {
              trigger: progressRef.current,
              start: "top 90%",
              toggleActions: "play none none none",
            },
          }
        );
      }
    }, cardRef);

    return () => ctx.revert();
  }, [p.price, p.filledPercent]);

  return (
    <div
      ref={cardRef}
      className="glow-border bg-[#0d1426] shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden rounded-3xl text-white border border-white/5"
      style={{ transformStyle: "preserve-3d" }}
    >
      {/* ── TOP BANNER ── */}
      <div className="bg-gradient-to-r from-primary to-cyan-500 py-2.5 px-4 flex items-center justify-between text-white font-extrabold text-[10px] tracking-wider uppercase">
        <span className="flex items-center gap-1.5">
          <Calendar size={12} className="animate-pulse" /> Final Registration Period
        </span>
        <span className="bg-white/20 px-2 py-0.5 rounded text-[9px]">
          Filling Fast
        </span>
      </div>

      {/* ── TOP SECTION ── */}
      <div className="bg-slate-950 p-6 md:p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,195,238,0.2),transparent_60%)]" />

        <div className="relative z-10 flex items-start justify-between gap-6">
          <div className="space-y-1">
            <p className="text-[10px] font-extrabold tracking-[0.2em] text-white/50 uppercase flex items-center gap-1.5">
              <Ticket size={11} className="text-primary animate-pulse" /> {p.feeLabel}
            </p>
            <p
              ref={priceRef}
              className="text-4xl md:text-5xl font-extrabold text-white price-glow tracking-tight leading-none pt-1"
            >
              {money(p.price)}
            </p>
          </div>

          <div className="text-right shrink-0">
            <span className="inline-flex items-center rounded-full bg-primary/20 border border-primary/30 px-3 py-1 text-[9px] font-extrabold tracking-wider text-primary uppercase">
              Cohort Access
            </span>
            <p className="mt-2 text-[10px] font-bold text-white/50 uppercase tracking-widest">
              {p.perLabel}
            </p>
          </div>
        </div>
      </div>

      {/* ── CORE DETAILS ── */}
      <div className="p-6 md:p-8 space-y-6 bg-gradient-to-b from-[#0d1426] to-[#0a0f1d]">
        
        {/* Urgency Progress Bar */}
        {!isEnrollmentDisabled && (
          <div className="space-y-2 border-b border-white/5 pb-5">
            <div className="flex items-center justify-between text-[10px] font-extrabold uppercase">
              <span className="text-red-400 flex items-center gap-1">
                <AlertTriangle size={11} className="animate-bounce" /> {p.warningLabel}
              </span>
              <span className="text-slate-400">{p.filledPercent}% Capacity Filled</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                ref={progressRef}
                className="h-full bg-gradient-to-r from-cyan-400 to-primary rounded-full pulse-progress"
                style={{ width: `${p.filledPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Feature Checkmarks List */}
        <div ref={featuresRef} className="space-y-3.5">
          <p className="text-[10px] font-extrabold tracking-[0.18em] text-slate-400 uppercase mb-2">
            Features &amp; Curriculum Included
          </p>
          {p.features.map((f) => (
            <div key={f.id} className="feature-item flex items-start gap-3 group/item">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/10 group-hover/item:bg-primary/20 transition-all duration-300">
                <Check size={12} className="text-primary" />
              </span>
              <p className="text-sm font-semibold text-slate-350 group-hover/item:text-white transition-colors">
                {f.label}
              </p>
            </div>
          ))}
        </div>

        {/* Group Save Card */}
        {p.groupSave && p.groupSave.newPrice < p.price ? (
          <Card
            shape="soft"
            className="border border-white/10 bg-white/5 p-5 relative overflow-hidden text-white"
          >
            <div className="absolute right-0 top-0 w-24 h-24 bg-primary/5 rounded-full blur-xl" />
            
            <div className="flex items-center gap-2 text-[10px] font-extrabold tracking-[0.15em] text-primary uppercase relative z-10">
              <Users size={14} />
              {p.groupSave.title}
            </div>

            <div className="mt-3 flex items-end justify-between gap-4 relative z-10">
              <div>
                <p className="text-xs font-semibold text-slate-400 line-through">
                  {money(p.groupSave.oldPrice)}
                </p>
                <p className="text-2xl font-extrabold text-white tracking-tight mt-0.5">
                  {money(p.groupSave.newPrice)}
                </p>
                <p className="text-[9px] font-extrabold tracking-widest text-slate-400 uppercase mt-0.5">
                  PER PERSON
                </p>
              </div>

              <span className="inline-flex items-center rounded-full bg-primary px-3.5 py-1.5 text-[10px] font-extrabold tracking-wider text-white shadow-md shadow-primary/20">
                {p.groupSave.discountLabel}
              </span>
            </div>

            <p className="mt-3 text-[11px] font-semibold text-slate-300 leading-relaxed relative z-10">
              {p.groupSave.note}
            </p>
          </Card>
        ) : null}

        {/* Action Button & Warning Panel */}
        <div className="space-y-4 pt-2">
          <Button
            className={[
              "w-full h-14 shimmer-btn-gold text-base font-extrabold tracking-wider uppercase rounded-2xl shadow-lg transition-transform",
              isEnrollmentDisabled
                ? "!bg-slate-655 !text-white hover:!opacity-100 disabled:!opacity-100 shadow-none cursor-not-allowed"
                : "",
            ].join(" ")}
            onClick={handleEnrollment}
            disabled={isEnrollmentDisabled}
          >
            {p.ctaLabel}
          </Button>

          {/* Secure enrollment guarantee panel */}
          <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-slate-450 uppercase tracking-widest text-center pt-2">
            <ShieldCheck size={14} className="text-primary" />
            <span>Secure 256-Bit SSL Checkout</span>
          </div>

          {/* Money back guarantee badge */}
          <div className="rounded-2xl border border-white/5 bg-white/5 p-4 text-center">
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              100% Satisfaction Guarantee
            </p>
            <p className="text-[11px] text-slate-350 mt-1">
              Risk-free registration. Full refund eligible if requested at least 7 days before course start date.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
