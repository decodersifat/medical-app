import { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogDetailsContent from "./_components/blog-details-content";
import BlogDetailsHeader from "./_components/blog-details-header";
import BlogDetailsHeroImage from "./_components/blog-details-hero-image";
import BlogDetailsSidebar from "./_components/blog-details-sidebar";
import {
  getBlogById,
  getTrendingPublicBlogs,
} from "@/service/public/blogs/blogs.service";
import { mapApiBlogToTrendingItem } from "../_utils/blogs.mapper";
import type {
  BlogAuthorApi,
  BlogDetailsApi,
  TrendingItem,
} from "@/types/public/blogs/blog-type";

type BlogDetailsPageProps = {
  params: Promise<{ slug: string }>;
};

function getSafeString(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function getBriefLabel(blog: BlogDetailsApi): string {
  return getSafeString(
    blog.seo?.metaDescription,
    getSafeString(blog.description ?? blog.excerpt, "Read the latest article."),
  );
}

function getSocialImage(blog: BlogDetailsApi): string | undefined {
  const images = Array.isArray(blog.coverImageUrl) ? blog.coverImageUrl : [];
  const heroImage = images.find((image) => image?.imageType === "hero");
  const thumbnailImage = images.find(
    (image) => image?.imageType === "thumbnail",
  );
  const firstValidImage = images.find((image) => image?.imageUrl?.trim());

  return (
    heroImage?.imageUrl?.trim() ||
    thumbnailImage?.imageUrl?.trim() ||
    firstValidImage?.imageUrl?.trim()
  );
}

function getPrimaryAuthor(blog: BlogDetailsApi): BlogAuthorApi | undefined {
  if (Array.isArray(blog.authors) && blog.authors[0]) {
    return blog.authors[0];
  }

  const authorName = getSafeString(blog.authorName);
  if (!authorName) {
    return undefined;
  }

  return {
    id: "author-name-fallback",
    fullLegalName: authorName,
  };
}

export async function generateMetadata({
  params,
}: BlogDetailsPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const blog = await getBlogById(slug);
    const title = getSafeString(
      blog.seo?.metaTitle,
      getSafeString(blog.title, "Blog Details"),
    );
    const description = getBriefLabel(blog);
    const socialImage = getSocialImage(blog);
    const blogUrl = `/public/blogs/${slug}`;

    return {
      title,
      description,
      alternates: {
        canonical: blogUrl,
      },
      openGraph: {
        title,
        description,
        type: "article",
        url: blogUrl,
        images: socialImage ? [socialImage] : undefined,
      },
      twitter: {
        card: socialImage ? "summary_large_image" : "summary",
        title,
        description,
        images: socialImage ? [socialImage] : undefined,
      },
    };
  } catch {
    return {
      title: "Blog Not Found",
    };
  }
}

export default async function BlogDetailsPage({
  params,
}: BlogDetailsPageProps) {
  const { slug } = await params;

  let blog: BlogDetailsApi;
  let trendingItems: TrendingItem[] = [];

  try {
    blog = await getBlogById(slug);
  } catch {
    return notFound();
  }

  const brief = getBriefLabel(blog);

  try {
    const trendingResponse = await getTrendingPublicBlogs({ limit: 3 });
    trendingItems = (trendingResponse.items ?? [])
      .filter((item) => item.id !== blog.id)
      .slice(0, 3)
      .map(mapApiBlogToTrendingItem);
  } catch (error) {
    console.error("Failed to load trending blogs", error);
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="padding pb-16 pt-28">
        <BlogDetailsHeader
          blog={blog}
          sharePath={`/public/blogs/${slug}`}
          shareSummary={brief}
        />

        <div className="mt-10">
          <BlogDetailsHeroImage blog={blog} />
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 ">
            <BlogDetailsContent blog={blog} />
          </div>

          <div className="lg:pt-4">
            <BlogDetailsSidebar
              author={getPrimaryAuthor(blog)}
              trendingItems={trendingItems}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
