"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { CourseDetails } from "@/app/public/types/course.details.types";
import { getPublicWorkshopById } from "@/service/public/workshop.service";
import { transformWorkshopToDetails } from "@/utils/workshop/transform-workshop-details";
import CourseDetailsHeroSection from "../../_components/course-details-hero-section";
import CourseAboutAndInfo from "../../_components/course-about-and-info";
import CourseInstructors from "../../_components/course-instructors";
import CourseItinerary from "../../_components/course-itinerary";
import CoursePricingCard from "../../_components/course-pricing-card";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Import premium landing styles
import "../../_components/course-details-landing.css";

gsap.registerPlugin(ScrollTrigger);

export default function WorkshopDetailsPage() {
  const params = useParams();
  const workshopId = params.courseId as string;

  const [data, setData] = useState<CourseDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchWorkshop = async () => {
      try {
        setLoading(true);
        const response = await getPublicWorkshopById(workshopId);
        const transformed = transformWorkshopToDetails(response.data);
        setData(transformed);
      } catch (err) {
        console.error("Failed to fetch workshop details:", err);
        setError("Failed to load workshop details");
      } finally {
        setLoading(false);
      }
    };

    if (workshopId) {
      void fetchWorkshop();
    }
  }, [workshopId]);

  // Refresh ScrollTrigger when data loads to recalculate dimensions
  useEffect(() => {
    if (data) {
      setTimeout(() => {
        ScrollTrigger.refresh();
      }, 250);
    }
  }, [data]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b16] flex flex-col">
        {/* Shimmer Hero Skeleton */}
        <div className="w-full h-[65vh] skeleton-pulse-dark rounded-none flex items-end p-10 md:p-20">
          <div className="space-y-4 w-full max-w-3xl">
            <div className="h-6 w-32 skeleton-pulse bg-white/10" />
            <div className="h-14 w-full skeleton-pulse bg-white/10" />
            <div className="h-8 w-2/3 skeleton-pulse bg-white/10" />
          </div>
        </div>

        {/* Shimmer Content Skeleton */}
        <div className="padding py-16 w-full flex-1">
          <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
            <div className="space-y-8">
              <div className="h-64 w-full skeleton-pulse-dark" />
              <div className="grid gap-6 md:grid-cols-3">
                <div className="h-40 skeleton-pulse-dark" />
                <div className="h-40 skeleton-pulse-dark" />
                <div className="h-40 skeleton-pulse-dark" />
              </div>
            </div>
            <div className="h-96 w-full skeleton-pulse-dark rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 p-6 bg-slate-900">
        <div className="rounded-full bg-red-500/10 p-4 text-red-400 shadow-sm border border-red-500/20">
          <svg className="h-10 w-10 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <p className="text-xl font-extrabold text-white tracking-tight">
          {error || "Workshop details not found"}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 bg-primary hover:bg-primary/90 text-white font-extrabold rounded-full transition-transform active:scale-95 text-xs tracking-wider uppercase shadow-md shadow-primary/20"
        >
          Try Reloading
        </button>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="bg-[#070b16] relative overflow-hidden">
      {/* Dynamic blurred orbs for modern landing page styling */}
      <div className="absolute top-1/4 right-0 w-80 h-80 orb orb-primary opacity-20" />
      <div className="absolute top-2/4 left-0 w-96 h-96 orb orb-secondary opacity-15" />
      <div className="absolute top-3/4 right-1/4 w-80 h-80 orb orb-accent opacity-10" />

      {/* Hero Section */}
      <CourseDetailsHeroSection
        title={data.hero.title}
        backgroundSrc={data.hero.backgroundSrc}
        badges={data.hero.badges}
        deliveryMode={data.hero.deliveryMode}
        totalHours={data.hero.totalHours}
        totalModules={data.hero.totalModules}
        availableSeats={data.hero.availableSeats}
        totalCapacity={data.hero.totalCapacity}
        startDate={data.hero.startDate}
        price={data.hero.price}
        facultyCount={data.hero.facultyCount}
        description={data.hero.description}
        status={data.hero.status}
      />

      {/* Main content area */}
      <div className="padding relative z-10 py-10 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          {/* Main content details block */}
          <div className="space-y-4">
            <CourseAboutAndInfo data={data} />
            <CourseItinerary data={data} />
            <CourseInstructors data={data} />
          </div>

          {/* Sticky checkout column */}
          <div className="h-fit lg:sticky lg:top-28 z-20">
            <CoursePricingCard data={data} />
          </div>
        </div>
      </div>


    </div>
  );
}
