"use client";

import React, { useEffect, useRef } from "react";
import NetworkImageFallback from "@/utils/network-image-fallback";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Sparkles,
  Users,
  ChevronDown,
  Clock,
  BookOpen,
  Wifi,
  MapPin,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export type CourseDetailsHeroBadge = {
  label: string;
  tone?: "primary" | "muted";
};

// ── Helpers ──────────────────────────────────────────
function formatHeroDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatStatus(status: string): string {
  return status
    .replace(/_/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

export default function CourseDetailsHeroSection({
  title,
  badges,
  backgroundSrc,
  backgroundAlt = "Course cover",
  deliveryMode,
  totalHours,
  totalModules,
  availableSeats,
  totalCapacity,
  startDate,
  price,
  facultyCount,
  description,
  status,
}: {
  title: string;
  badges: CourseDetailsHeroBadge[];
  backgroundSrc?: string | null;
  backgroundAlt?: string;
  deliveryMode?: "in_person" | "online";
  totalHours?: string;
  totalModules?: number;
  availableSeats?: number;
  totalCapacity?: number;
  startDate?: string;
  price?: number;
  facultyCount?: number;
  description?: string;
  status?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const badgesRef = useRef<HTMLDivElement>(null);
  const card3dRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  // ── 3D Canvas Particle Network ───────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles: Array<{
      x: number;
      y: number;
      z: number;
      px: number;
      py: number;
      vx: number;
      vy: number;
      vz: number;
      color: string;
      radius: number;
    }> = [];

    const particleCount = Math.min(60, Math.floor(width / 25));
    const colors = ["#22c3ee", "#0ea5e9", "#38bdf8", "#06b6d4"];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: (Math.random() - 0.5) * width * 1.5,
        y: (Math.random() - 0.5) * height * 1.5,
        z: Math.random() * 1000 + 100,
        px: 0,
        py: 0,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        vz: -Math.random() * 0.3 - 0.1,
        color: colors[Math.floor(Math.random() * colors.length)],
        radius: Math.random() * 1.8 + 0.8,
      });
    }

    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    const handleMouseMoveGlobal = (e: MouseEvent) => {
      targetMouseX = (e.clientX - width / 2) * 0.5;
      targetMouseY = (e.clientY - height / 2) * 0.5;
    };

    window.addEventListener("mousemove", handleMouseMoveGlobal);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const render = () => {
      ctx.fillStyle = "rgba(10, 15, 30, 0.15)";
      ctx.fillRect(0, 0, width, height);

      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      const fov = 400;
      const cx = width / 2;
      const cy = height / 2;

      ctx.lineWidth = 0.5;
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];

        p1.z += p1.vz;
        p1.x += p1.vx;
        p1.y += p1.vy;

        if (p1.z <= 0) {
          p1.z = 1000;
          p1.x = (Math.random() - 0.5) * width * 1.5;
          p1.y = (Math.random() - 0.5) * height * 1.5;
        }

        const dx = p1.x - mouseX;
        const dy = p1.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          const force = (150 - dist) * 0.05;
          p1.x += (dx / dist) * force;
          p1.y += (dy / dist) * force;
        }

        const scale = fov / (fov + p1.z);
        p1.px = cx + p1.x * scale;
        p1.py = cy + p1.y * scale;

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const lx = p1.px - p2.px;
          const ly = p1.py - p2.py;
          const distance = Math.sqrt(lx * lx + ly * ly);

          if (distance < 110) {
            const alpha = (1 - distance / 110) * 0.15 * (scale * 0.8);
            ctx.strokeStyle = `rgba(34, 195, 238, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(p1.px, p1.py);
            ctx.lineTo(p2.px, p2.py);
            ctx.stroke();
          }
        }

        const finalRadius = p1.radius * scale * 2;
        ctx.fillStyle = p1.color;
        ctx.beginPath();
        ctx.arc(p1.px, p1.py, finalRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("mousemove", handleMouseMoveGlobal);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // ── 3D Card Hover & Mouse Tilt ────────────────────
  useEffect(() => {
    const card = card3dRef.current;
    if (!card) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      gsap.to(card, {
        rotateY: (x / rect.width) * 12,
        rotateX: -(y / rect.height) * 12,
        transformPerspective: 1000,
        boxShadow: "0 25px 50px -12px rgba(34, 195, 238, 0.2)",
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

  // ── GSAP Element Entrances ────────────────────────
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (imageRef.current) {
        gsap.to(imageRef.current, {
          yPercent: 15,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      if (titleRef.current) {
        const words = titleRef.current.querySelectorAll(".hero-word");
        gsap.fromTo(
          words,
          { y: 50, opacity: 0, rotateX: -15 },
          {
            y: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.85,
            ease: "power4.out",
            stagger: 0.06,
            delay: 0.2,
          }
        );
      }

      if (badgesRef.current) {
        const badgeList = badgesRef.current.querySelectorAll(".hero-badge");
        gsap.fromTo(
          badgeList,
          { scale: 0.85, opacity: 0, y: 10 },
          {
            scale: 1,
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: "back.out(1.4)",
            stagger: 0.1,
            delay: 0.05,
          }
        );
      }

      if (card3dRef.current) {
        gsap.fromTo(
          card3dRef.current,
          { x: 60, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 1,
            ease: "power4.out",
            delay: 0.35,
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const titleWords = title.split(" ");

  // Derived values from real API data
  const filledPct =
    totalCapacity && totalCapacity > 0
      ? Math.round(
          ((totalCapacity - (availableSeats ?? 0)) / totalCapacity) * 100
        )
      : 0;

  const shortDescription = description
    ? description.length > 210
      ? `${description.slice(0, 210)}…`
      : description
    : null;

  const seatsUrgent =
    availableSeats !== undefined && availableSeats <= 5 && availableSeats > 0;
  const soldOut = availableSeats !== undefined && availableSeats <= 0;

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[75vh] lg:min-h-[85vh] overflow-hidden flex items-center bg-[#070b16] text-white"
    >
      {/* ── 3D Canvas Particle Mesh ─────────────────── */}
      <canvas
        ref={canvasRef}
        className="canvas-container absolute inset-0 z-10 w-full h-full opacity-55"
      />

      {/* ── Background cover image ──────────────────── */}
      <div
        ref={imageRef}
        className="absolute inset-0 scale-105 opacity-25 select-none pointer-events-none z-0"
      >
        <NetworkImageFallback
          src={backgroundSrc}
          alt={backgroundAlt}
          className="h-full w-full object-cover"
          fallbackVariant="cover"
          fallbackClassName="h-full w-full bg-slate-950"
          iconClassName="h-12 w-12 opacity-10"
        />
      </div>

      {/* Cyber Grid Pattern */}
      <div className="absolute inset-0 cyber-grid z-10 pointer-events-none opacity-40" />

      {/* Glowing ambient depth mesh */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 orb-glow rounded-full bg-primary/10 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] orb-glow rounded-full bg-cyan-500/10 translate-x-1/2 translate-y-1/2 pointer-events-none" />

      {/* ── Page Content ────────────────────────────── */}
      <div ref={contentRef} className="relative z-20 w-full padding pt-32 pb-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] items-center">

          {/* ── Left: Main Info Column ─────────────── */}
          <div className="space-y-6 text-left">

            {/* API badges (days + CME credits) */}
            <div ref={badgesRef} className="flex flex-wrap items-center gap-2.5">
              {badges.map((b) => (
                <span
                  key={b.label}
                  className={[
                    "hero-badge inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[9px] font-extrabold tracking-widest uppercase border",
                    b.tone === "primary"
                      ? "bg-primary text-white border-primary shadow-lg shadow-primary/30"
                      : "bg-white/10 text-white border-white/10 backdrop-blur-md",
                  ].join(" ")}
                >
                  <Sparkles size={9} className="text-cyan-300 animate-spin-slow" />
                  {b.label}
                </span>
              ))}
            </div>

            {/* Workshop title — word-by-word GSAP animation */}
            <h1
              ref={titleRef}
              className="text-4xl md:text-5xl lg:text-6xl font-black leading-[1.08] tracking-tight uppercase"
              style={{ perspective: "1000px" }}
            >
              {titleWords.map((w, idx) => (
                <span
                  key={`${w}-${idx}`}
                  className="hero-word inline-block mr-[0.22em] text-primary neon-glow-text font-black"
                >
                  {w}
                </span>
              ))}
            </h1>

            {/* Real API description — truncated to 210 chars */}
            {shortDescription && (
              <p className="max-w-2xl text-sm md:text-base font-medium text-slate-300 leading-relaxed">
                {shortDescription}
              </p>
            )}

            {/* ── API-driven stat pills ─────────────── */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {totalHours && (
                <span className="inline-flex items-center gap-2 rounded-full bg-white/6 px-3 py-1 text-xs font-semibold text-white/90">
                  <Clock size={14} className="text-cyan-200" />
                  {totalHours}
                </span>
              )}

              {totalModules !== undefined && totalModules > 0 && (
                <span className="inline-flex items-center gap-2 rounded-full bg-white/6 px-3 py-1 text-xs font-semibold text-white/90">
                  <BookOpen size={14} className="text-primary" />
                  {totalModules} {totalModules === 1 ? "Module" : "Modules"}
                </span>
              )}

              {facultyCount !== undefined && facultyCount > 0 && (
                <span className="inline-flex items-center gap-2 rounded-full bg-white/6 px-3 py-1 text-xs font-semibold text-white/90">
                  <Users size={14} className="text-cyan-300" />
                  {facultyCount}{" "}
                  {facultyCount === 1 ? "Instructor" : "Instructors"}
                </span>
              )}

              {deliveryMode && (
                <span className="inline-flex items-center gap-2 rounded-full bg-white/6 px-3 py-1 text-xs font-semibold text-white/90">
                  {deliveryMode === "online" ? (
                    <Wifi size={14} className="text-green-400" />
                  ) : (
                    <MapPin size={14} className="text-orange-400" />
                  )}
                  {deliveryMode === "online" ? "Live Online" : "In-Person"}
                </span>
              )}
            </div>
          </div>

          {/* ── Right: Interactive 3D Showcase Card ── */}
          <div className="flex justify-center lg:justify-end perspective-container">
            <div
              ref={card3dRef}
              className="tilt-card w-full max-w-sm rounded-3xl bg-slate-900/85 border border-white/10 p-5 backdrop-blur-xl shadow-2xl relative overflow-hidden"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="absolute -right-16 -top-16 w-32 h-32 bg-primary/20 rounded-full blur-2xl pointer-events-none" />

              <div className="tilt-inner space-y-4">
                {/* Workshop thumbnail */}
                <div className="h-40 w-full rounded-2xl overflow-hidden relative shadow-inner border border-white/5 bg-slate-950">
                  <NetworkImageFallback
                    src={backgroundSrc}
                    alt={backgroundAlt}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    fallbackVariant="cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 to-transparent" />
                </div>

                {/* Status badge + title */}
                <div className="space-y-1.5">
                  {status && (
                    <span className="text-[8px] font-extrabold tracking-widest text-primary uppercase bg-primary/10 px-2.5 py-0.5 rounded-full">
                      {formatStatus(status)}
                    </span>
                  )}
                  <h4 className="text-base font-bold text-white leading-snug line-clamp-2">
                    {title}
                  </h4>
                </div>

                {/* ── Data rows from API ───────────── */}
                <div className="border-t border-white/5 pt-3.5 space-y-3">

                  {/* Format + Start date */}
                  <div className="flex items-center justify-between">
                    {deliveryMode && (
                      <div>
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                          Format
                        </p>
                        <p className="text-xs font-extrabold text-primary mt-1">
                          {deliveryMode === "online" ? "Live Online" : "In-Person"}
                        </p>
                      </div>
                    )}
                    {startDate && (
                      <div className="text-right">
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                          Starts
                        </p>
                        <p className="text-xs font-extrabold text-white mt-1">
                          {formatHeroDate(startDate)}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Price + Seats left */}
                  {(typeof price === "number" && price > 0) ||
                  availableSeats !== undefined ? (
                    <div className="flex items-center justify-between">
                      {typeof price === "number" && price > 0 && (
                        <div>
                          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                            Registration Fee
                          </p>
                          <p className="text-xs font-extrabold text-cyan-300 mt-1">
                            ${price.toLocaleString()}
                          </p>
                        </div>
                      )}

                      {availableSeats !== undefined && (
                        <div className="text-right">
                          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                            {soldOut ? "Availability" : "Seats Left"}
                          </p>
                          <p
                            className={`text-xs font-extrabold mt-1 ${
                              soldOut
                                ? "text-red-400"
                                : seatsUrgent
                                ? "text-orange-400"
                                : "text-green-400"
                            }`}
                          >
                            {soldOut
                              ? "Sold Out"
                              : seatsUrgent
                              ? `Only ${availableSeats} left!`
                              : `${availableSeats} available`}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : null}

                  {/* Capacity fill bar — real data */}
                  {totalCapacity !== undefined && totalCapacity > 0 && (
                    <div>
                      <div className="flex items-center justify-between text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                        <span>Capacity</span>
                        <span
                          className={
                            filledPct >= 90
                              ? "text-red-400"
                              : filledPct >= 70
                              ? "text-orange-400"
                              : "text-slate-400"
                          }
                        >
                          {filledPct}% Filled
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            filledPct >= 90
                              ? "bg-gradient-to-r from-red-500 to-orange-500"
                              : "bg-gradient-to-r from-cyan-400 to-primary"
                          }`}
                          style={{ width: `${filledPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Scroll chevron ──────────────────────────── */}
      <div
        ref={scrollIndicatorRef}
        className="scroll-indicator absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1"
      >
        <span className="text-[8px] font-extrabold tracking-[0.25em] uppercase text-slate-500">
          Explore Program
        </span>
        <ChevronDown size={14} className="text-primary animate-bounce mt-0.5" />
      </div>
    </section>
  );
}
