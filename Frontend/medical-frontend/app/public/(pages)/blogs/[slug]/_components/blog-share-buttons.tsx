"use client";

import { Mail, Linkedin, Twitter } from "lucide-react";

type BlogShareButtonsProps = {
  title: string;
  sharePath: string;
  shareSummary: string;
};

function buildShareUrl(sharePath: string): string {
  return `${window.location.origin}${sharePath}`;
}

function buildShareText(
  title: string,
  summary: string,
  shareUrl: string,
): string {
  return `${title}\n\n${summary}\n\n${shareUrl}`;
}

export default function BlogShareButtons({
  title,
  sharePath,
  shareSummary,
}: BlogShareButtonsProps) {
  const handleShare = (channel: "email" | "twitter" | "linkedin") => {
    const shareUrl = buildShareUrl(sharePath);
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(title);
    const encodedSummary = encodeURIComponent(shareSummary);
    const encodedText = encodeURIComponent(
      buildShareText(title, shareSummary, shareUrl),
    );

    if (channel === "email") {
      window.location.href = `mailto:?subject=${encodedTitle}&body=${encodedText}`;
      return;
    }

    if (channel === "twitter") {
      window.open(
        `https://twitter.com/intent/tweet?text=${encodedTitle}%20-%20${encodedSummary}&url=${encodedUrl}`,
        "_blank",
        "noopener,noreferrer",
      );
      return;
    }

    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const buttonClassName =
    "grid h-9 w-9 place-items-center rounded-full border border-light-slate/15 bg-white text-light-slate/60 transition hover:bg-light-slate/5 hover:text-black";

  return (
    <div className="mt-5 flex items-center justify-center gap-3">
      <button
        type="button"
        aria-label="Share by email"
        title="Share by email"
        onClick={() => handleShare("email")}
        className={buttonClassName}
      >
        <Mail size={16} strokeWidth={1.8} />
      </button>

      <button
        type="button"
        aria-label="Share on Twitter"
        title="Share on Twitter"
        onClick={() => handleShare("twitter")}
        className={buttonClassName}
      >
        <Twitter size={16} strokeWidth={1.8} />
      </button>

      <button
        type="button"
        aria-label="Share on LinkedIn"
        title="Share on LinkedIn"
        onClick={() => handleShare("linkedin")}
        className={buttonClassName}
      >
        <Linkedin size={16} strokeWidth={1.8} />
      </button>
    </div>
  );
}