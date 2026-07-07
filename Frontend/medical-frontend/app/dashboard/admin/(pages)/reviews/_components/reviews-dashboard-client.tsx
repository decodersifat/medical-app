"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { format } from "date-fns";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  PencilLine,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from "lucide-react";

import PageTitle from "@/app/dashboard/admin/_components/page-title";
import Button from "@/components/buttons/button";
import Card from "@/components/cards/card";
import {
  FILE_TYPE_PRESETS,
  uploadFile,
  validateFile,
} from "@/utils/upload/fileUpload";
import {
  createExpertReview,
  deleteExpertReview,
  getExpertReviews,
  updateExpertReview,
} from "@/service/public/expert-review.service";
import { deleteAdminProductReview } from "@/service/admin/product-review.service";
import {
  getProductRatingSummary,
  getProductReviews,
} from "@/service/public/review.service";
import {
  getAdminProductFilterCategories,
  getProductsList,
} from "@/service/admin/product.service";
import type {
  AdminProductFilterCategory,
  AdminProductListItem,
  AdminProductsListMeta,
} from "@/types/admin/product.types";
import type { ExpertReview } from "@/types/public/review/expert-review.types";
import type {
  Review,
  ReviewSummary,
  ReviewsResponse,
} from "@/types/public/review/review.types";

type ReviewTab = "products" | "testimonials";
type ReviewPresenceFilter = "all" | "withReviews" | "withoutReviews";

type TestimonialFormState = {
  reviewId?: string;
  rating: number;
  reviewMessage: string;
  reviewerName: string;
  reviewerProfileImg: string;
  reviewerDesignation: string;
  isActive: boolean;
};

const EMPTY_TESTIMONIAL_FORM: TestimonialFormState = {
  rating: 5,
  reviewMessage: "",
  reviewerName: "",
  reviewerProfileImg: "",
  reviewerDesignation: "",
  isActive: true,
};

function renderStars(rating: number) {
  return Array.from({ length: 5 }).map((_, index) => {
    const value = index + 1;

    return (
      <Star
        key={value}
        size={15}
        className={value <= rating ? "text-amber-500" : "text-slate-200"}
        fill={value <= rating ? "currentColor" : "none"}
      />
    );
  });
}

function reviewStatusLabel(review: Review) {
  if (!review.status) return "Unspecified";

  return review.status.charAt(0).toUpperCase() + review.status.slice(1);
}

function safeMessage(error: unknown, fallback: string) {
  if (error && typeof error === "object" && "response" in error) {
    const response = error as { response?: { data?: { message?: string } } };
    const message = response.response?.data?.message;

    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return fallback;
}

export default function ReviewsDashboardClient() {
  const [activeTab, setActiveTab] = useState<ReviewTab>("products");

  const [productCategories, setProductCategories] = useState<
    AdminProductFilterCategory[]
  >([]);
  const [productCatalog, setProductCatalog] = useState<AdminProductListItem[]>(
    [],
  );
  const [productReviewStats, setProductReviewStats] = useState<
    Record<string, ReviewSummary>
  >({});
  const [catalogMeta, setCatalogMeta] = useState<AdminProductsListMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [catalogPage, setCatalogPage] = useState(1);
  const [catalogQuery, setCatalogQuery] = useState("");
  const [catalogCategory, setCatalogCategory] = useState("All");
  const [catalogReviewFilter, setCatalogReviewFilter] =
    useState<ReviewPresenceFilter>("all");
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [productIdInput, setProductIdInput] = useState("");
  const [activeProductId, setActiveProductId] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<AdminProductListItem | null>(
    null,
  );
  const [productReviews, setProductReviews] = useState<Review[]>([]);
  const [productSummary, setProductSummary] = useState<ReviewSummary | null>(
    null,
  );
  const [productMeta, setProductMeta] =
    useState<ReviewsResponse["meta"] | null>(null);
  const [productPage, setProductPage] = useState(1);
  const [productLoading, setProductLoading] = useState(false);
  const [productError, setProductError] = useState<string | null>(null);
  const [productReviewDeletingId, setProductReviewDeletingId] = useState<
    string | null
  >(null);

  const [testimonials, setTestimonials] = useState<ExpertReview[]>([]);
  const [testimonialMeta, setTestimonialMeta] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [testimonialPage, setTestimonialPage] = useState(1);
  const [testimonialLoading, setTestimonialLoading] = useState(true);
  const [testimonialError, setTestimonialError] = useState<string | null>(
    null,
  );
  const [testimonialSaving, setTestimonialSaving] = useState(false);
  const [testimonialDeletingId, setTestimonialDeletingId] = useState<
    string | null
  >(null);
  const [testimonialProfileUploading, setTestimonialProfileUploading] =
    useState(false);
  const [testimonialForm, setTestimonialForm] = useState<TestimonialFormState>(
    EMPTY_TESTIMONIAL_FORM,
  );
  const testimonialProfileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getAdminProductFilterCategories();
        setProductCategories(response);
      } catch (error) {
        console.error("Failed to load product categories", error);
        setProductCategories([]);
      }
    };

    void fetchCategories();
  }, []);

  const loadProductCatalog = async (page = 1) => {
    try {
      setCatalogLoading(true);
      setCatalogError(null);

      const response = await getProductsList({
        page,
        limit: 100,
        category: catalogCategory === "All" ? undefined : catalogCategory,
        tab: "all",
      });

      setProductCatalog(response.items);
      setCatalogMeta(response.meta);
      setCatalogPage(page);

      const statsEntries = await Promise.allSettled(
        response.items.map(async (product) => {
          const summary = await getProductRatingSummary(product.id);
          return [product.id, summary] as const;
        }),
      );

      const nextStats: Record<string, ReviewSummary> = {};

      statsEntries.forEach((result) => {
        if (result.status === "fulfilled") {
          const [productId, summary] = result.value;
          nextStats[productId] = summary;
        }
      });

      setProductReviewStats(nextStats);
    } catch (error) {
      setCatalogError(safeMessage(error, "Failed to load products."));
      setProductCatalog([]);
      setProductReviewStats({});
      setCatalogMeta({
        page: 1,
        limit: 12,
        total: 0,
        totalPages: 1,
      });
    } finally {
      setCatalogLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadProductCatalog(catalogPage);
    }, 250);

    return () => clearTimeout(timer);
  }, [catalogPage, catalogCategory]);

  const filteredProductCatalog = useMemo(() => {
    const normalizedQuery = catalogQuery.trim().toLowerCase();

    return productCatalog.filter((product) => {
      const searchableTags = Array.isArray(product.tags)
        ? product.tags.join(" ").toLowerCase()
        : "";

      const matchesSearch = normalizedQuery
        ? [product.name, product.sku, searchableTags]
            .join(" ")
            .toLowerCase()
            .includes(normalizedQuery)
        : true;

      const reviewCount = productReviewStats[product.id]?.reviewsCount ?? 0;
      const matchesReviewFilter =
        catalogReviewFilter === "all"
          ? true
          : catalogReviewFilter === "withReviews"
            ? reviewCount > 0
            : reviewCount === 0;

      return matchesSearch && matchesReviewFilter;
    });
  }, [catalogQuery, catalogReviewFilter, productCatalog, productReviewStats]);

  const loadProductReviews = async (productId: string, page = 1) => {
    const trimmed = productId.trim();

    if (!trimmed) {
      setProductError("Enter a product ID to load product reviews.");
      return;
    }

    try {
      setProductLoading(true);
      setProductError(null);

      const [reviewsResponse, summaryResponse] = await Promise.all([
        getProductReviews(trimmed, { page, limit: 5 }),
        getProductRatingSummary(trimmed),
      ]);

      setProductIdInput(trimmed);
      setActiveProductId(trimmed);
      setProductPage(page);
      setProductReviews(reviewsResponse.items);
      setProductMeta(reviewsResponse.meta);
      setProductSummary(summaryResponse);
      setSelectedProduct(null);
    } catch (error) {
      setProductError(
        safeMessage(error, "Failed to load product reviews for that product."),
      );
      setProductReviews([]);
      setProductMeta(null);
      setProductSummary(null);
    } finally {
      setProductLoading(false);
    }
  };

  const handleDeleteProductReview = async (reviewId: string) => {
    const confirmed = window.confirm(
      "Delete this product review? This cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setProductReviewDeletingId(reviewId);
      setProductError(null);

      await deleteAdminProductReview(reviewId);

      await Promise.all([
        loadProductReviews(activeProductId, productPage),
        loadProductCatalog(catalogPage),
      ]);
    } catch (error) {
      setProductError(
        safeMessage(error, "Failed to delete the selected product review."),
      );
    } finally {
      setProductReviewDeletingId(null);
    }
  };

  const loadTestimonials = async (page = 1) => {
    try {
      setTestimonialLoading(true);
      setTestimonialError(null);

      const response = await getExpertReviews(page, 10);

      setTestimonials(response.data);
      setTestimonialMeta(response.meta);
      setTestimonialPage(page);
    } catch (error) {
      setTestimonialError(
        safeMessage(error, "Failed to load testimonial reviews."),
      );
      setTestimonials([]);
    } finally {
      setTestimonialLoading(false);
    }
  };

  useEffect(() => {
    void loadTestimonials(1);
  }, []);

  const handleSubmitTestimonial = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!testimonialForm.reviewerName.trim()) {
      setTestimonialError("Reviewer name is required.");
      return;
    }

    if (!testimonialForm.reviewMessage.trim()) {
      setTestimonialError("Review message is required.");
      return;
    }

    try {
      setTestimonialSaving(true);
      setTestimonialError(null);

      const payload = {
        rating: testimonialForm.rating,
        reviewMessage: testimonialForm.reviewMessage.trim(),
        reviewerName: testimonialForm.reviewerName.trim(),
        reviewerProfileImg: testimonialForm.reviewerProfileImg.trim() || undefined,
        reviewerDesignation:
          testimonialForm.reviewerDesignation.trim() || undefined,
      };

      if (testimonialForm.reviewId) {
        await updateExpertReview(testimonialForm.reviewId, payload);
      } else {
        await createExpertReview(payload);
      }

      setTestimonialForm(EMPTY_TESTIMONIAL_FORM);
      await loadTestimonials(testimonialPage);
    } catch (error) {
      setTestimonialError(
        safeMessage(error, "Failed to save the testimonial review."),
      );
    } finally {
      setTestimonialSaving(false);
    }
  };

  const handleTestimonialProfileImageUpload = useCallback(
    async (files: FileList | null) => {
      if (!files?.length) return;

      const file = files[0];
      const validation = validateFile(file, {
        maxSizeMB: 5,
        allowedTypes: FILE_TYPE_PRESETS.images,
      });

      if (!validation.valid) {
        setTestimonialError(validation.error || "Invalid profile image.");
        if (testimonialProfileInputRef.current) {
          testimonialProfileInputRef.current.value = "";
        }
        return;
      }

      try {
        setTestimonialProfileUploading(true);
        setTestimonialError(null);

        const result = await uploadFile(file, { folder: "users" });

        if (!result.success) {
          throw new Error(result.error || "Failed to upload profile image.");
        }

        setTestimonialForm((current) => ({
          ...current,
          reviewerProfileImg: result.publicUrl,
        }));
      } catch (error) {
        setTestimonialError(
          safeMessage(error, "Failed to upload profile image."),
        );
      } finally {
        setTestimonialProfileUploading(false);
        if (testimonialProfileInputRef.current) {
          testimonialProfileInputRef.current.value = "";
        }
      }
    },
    [],
  );

  const handleEditTestimonial = (review: ExpertReview) => {
    setActiveTab("testimonials");
    setTestimonialForm({
      reviewId: review.id,
      rating: review.rating,
      reviewMessage: review.reviewMessage,
      reviewerName: review.reviewByInfo.name,
      reviewerProfileImg: review.reviewByInfo.profileImg,
      reviewerDesignation: review.reviewByInfo.designation,
      isActive: review.isActive,
    });
  };

  const handleDeleteTestimonial = async (reviewId: string) => {
    const confirmed = window.confirm(
      "Delete this testimonial review? This cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setTestimonialDeletingId(reviewId);
      setTestimonialError(null);
      await deleteExpertReview(reviewId);

      if (testimonialForm.reviewId === reviewId) {
        setTestimonialForm(EMPTY_TESTIMONIAL_FORM);
      }

      await loadTestimonials(testimonialPage);
    } catch (error) {
      setTestimonialError(
        safeMessage(error, "Failed to delete the testimonial review."),
      );
    } finally {
      setTestimonialDeletingId(null);
    }
  };

  const handleSelectProduct = (product: AdminProductListItem) => {
    setProductIdInput(product.id);
    setSelectedProduct(product);
    void loadProductReviews(product.id, 1);
  };

  const productSummaryValue = productSummary
    ? Number.parseFloat(productSummary.averageRating || "0").toFixed(1)
    : "0.0";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <PageTitle
          title="Reviews and testimonials"
          subtitle="Manage product reviews and the testimonial reviews that power the public homepage."
        />

        <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab("products")}
            className={[
              "rounded-xl px-4 py-2 text-sm font-semibold transition",
              activeTab === "products"
                ? "bg-sky-50 text-sky-700 ring-1 ring-sky-100"
                : "text-slate-600 hover:bg-slate-50",
            ].join(" ")}
          >
            Product Reviews
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("testimonials")}
            className={[
              "rounded-xl px-4 py-2 text-sm font-semibold transition",
              activeTab === "testimonials"
                ? "bg-sky-50 text-sky-700 ring-1 ring-sky-100"
                : "text-slate-600 hover:bg-slate-50",
            ].join(" ")}
          >
            Testimonials
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Product reviews
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {productMeta?.total ?? 0}
          </p>
          <p className="mt-1 text-sm text-slate-500">Loaded for the selected product</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Testimonials
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {testimonialMeta.total}
          </p>
          <p className="mt-1 text-sm text-slate-500">Homepage expert reviews</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Testimonial visibility
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {testimonials.filter((item) => item.isActive).length}
          </p>
          <p className="mt-1 text-sm text-slate-500">Active testimonial entries</p>
        </Card>
      </div>

      {activeTab === "products" ? (
        <div className="space-y-6">
          <Card className="space-y-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Browse products and review activity
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Pick a product from the catalog, filter by category or review status, and open its review summary in one click.
                </p>
              </div>

              <Button
                variant="secondary"
                shape="rounded"
                onClick={() => {
                  void loadProductCatalog(catalogPage);
                }}
                disabled={catalogLoading}
              >
                {catalogLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Refreshing catalog
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4" />
                    Refresh catalog
                  </>
                )}
              </Button>
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="flex-1">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Search products
                  </label>
                  <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3">
                    <Search className="h-4 w-4 text-slate-400" />
                    <input
                      value={catalogQuery}
                      onChange={(event) => {
                        setCatalogQuery(event.target.value);
                        setCatalogPage(1);
                      }}
                      placeholder="Search by product name, SKU, or tag"
                      className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2 lg:w-105">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Category
                    </label>
                    <select
                      value={catalogCategory}
                      onChange={(event) => {
                        setCatalogCategory(event.target.value);
                        setCatalogPage(1);
                      }}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-300"
                    >
                      <option value="All">All categories</option>
                      {productCategories.map((category) => (
                        <option key={category.name} value={category.name}>
                          {category.name} ({category.productCount})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Review status
                    </label>
                    <select
                      value={catalogReviewFilter}
                      onChange={(event) => setCatalogReviewFilter(event.target.value as ReviewPresenceFilter)}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-300"
                    >
                      <option value="all">All products</option>
                      <option value="withReviews">Products with reviews</option>
                      <option value="withoutReviews">Products with no reviews</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-4">
                <p className="text-sm font-medium text-slate-700">
                  Direct ID fallback
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  If you already know the product ID, you can still paste it here.
                </p>
                <form
                  className="mt-3 flex flex-col gap-3 md:flex-row"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void loadProductReviews(productIdInput, 1);
                  }}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                      <Search className="h-4 w-4 text-slate-400" />
                      <input
                        value={productIdInput}
                        onChange={(event) => setProductIdInput(event.target.value)}
                        placeholder="Paste a product ID"
                        className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                      />
                    </div>
                  </div>

                  <Button type="submit" shape="rounded" className="md:self-end" disabled={productLoading}>
                    {productLoading ? "Loading..." : "Load reviews"}
                  </Button>
                </form>
              </div>

              {catalogError ? (
                <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{catalogError}</span>
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-slate-500">
                  Showing {filteredProductCatalog.length} products
                </p>
                <p className="text-sm text-slate-500">
                  Loaded {productCatalog.length} products
                </p>
              </div>

              {catalogLoading ? (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <Card key={index} className="min-h-55 bg-slate-50">
                      <div className="h-full min-h-40 animate-pulse rounded-2xl bg-slate-100" />
                    </Card>
                  ))}
                </div>
              ) : filteredProductCatalog.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {filteredProductCatalog.map((product) => {
                    const isSelected = selectedProduct?.id === product.id;
                    const categoryCount = product.categoryId?.length ?? 0;

                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => handleSelectProduct(product)}
                        className={[
                          "group rounded-3xl border p-4 text-left shadow-sm transition",
                          isSelected
                            ? "border-sky-300 bg-sky-50/70 ring-2 ring-sky-100"
                            : "border-slate-200 bg-white hover:-translate-y-0.5 hover:shadow-md",
                        ].join(" ")}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-base font-semibold text-slate-900">
                              {product.name}
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                              SKU: {product.sku}
                            </p>
                          </div>
                          <span
                            className={[
                              "rounded-full px-3 py-1 text-[11px] font-medium",
                              product.isActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-500",
                            ].join(" ")}
                          >
                            {product.isActive ? "Active" : "Draft"}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
                          <span>
                            Price: {product.offerPrice || product.actualPrice}
                          </span>
                          <span>{categoryCount} categories</span>
                        </div>

                        <div className="mt-3 flex items-center justify-between rounded-2xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">
                          {productReviewStats[product.id]?.reviewsCount > 0 ? (
                            <>
                              <span className="inline-flex items-center gap-1 text-emerald-700">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {productReviewStats[product.id]?.reviewsCount} reviews
                              </span>
                              <span className="text-slate-500">
                                Avg {Number.parseFloat(productReviewStats[product.id]?.averageRating || "0").toFixed(1)}
                              </span>
                            </>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-amber-700">
                              <AlertCircle className="h-3.5 w-3.5" />
                              No reviews yet
                            </span>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between">
                          <span className="text-xs text-slate-400">
                            Stock {product.stockQuantity}
                          </span>
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 group-hover:bg-sky-100 group-hover:text-sky-700">
                            Inspect reviews
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <Card className="flex min-h-55 items-center justify-center text-center">
                  <div>
                    <CheckCircle2 className="mx-auto h-10 w-10 text-slate-300" />
                    <h3 className="mt-4 text-lg font-semibold text-slate-900">
                      No matching products found
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">
                      Try a different category, review filter, or search term.
                    </p>
                  </div>
                </Card>
              )}
            </div>

            {productError ? (
              <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{productError}</span>
              </div>
            ) : null}
          </Card>

          {activeProductId ? (
            <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
              <Card className="space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Selected product
                  </p>
                  <h3 className="mt-1 break-all text-lg font-semibold text-slate-900">
                    {selectedProduct?.name ?? activeProductId}
                  </h3>
                  {selectedProduct ? (
                    <p className="mt-1 text-sm text-slate-500">
                      {selectedProduct.sku} • Stock {selectedProduct.stockQuantity}
                    </p>
                  ) : null}
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Rating summary
                  </p>
                  <div className="mt-3 flex items-end gap-3">
                    <span className="text-4xl font-bold text-slate-900">
                      {productSummaryValue}
                    </span>
                    <div className="pb-1">
                      <div className="flex items-center gap-1">
                        {renderStars(Math.round(Number(productSummaryValue)))}
                      </div>
                      <p className="mt-1 text-sm text-slate-500">
                        Based on {productSummary?.reviewsCount ?? 0} reviews
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-wider text-slate-500">
                      Current page
                    </p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">
                      {productMeta?.page ?? 0}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-wider text-slate-500">
                      Total pages
                    </p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">
                      {productMeta?.totalPages ?? 0}
                    </p>
                  </div>
                </div>
              </Card>

              <div className="space-y-4">
                {productLoading ? (
                  <Card className="flex min-h-70 items-center justify-center">
                    <div className="flex items-center gap-3 text-slate-500">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Loading product reviews...
                    </div>
                  </Card>
                ) : productReviews.length > 0 ? (
                  productReviews.map((review) => (
                    <Card key={review.id} className="space-y-4">
                      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div className="flex items-start gap-4">
                          <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-slate-100 text-sm font-semibold text-slate-500">
                            {review.user.photo ? (
                              <img
                                src={review.user.photo}
                                alt={review.user.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span>{review.user.name.charAt(0).toUpperCase()}</span>
                            )}
                          </div>

                          <div>
                            <h4 className="text-base font-semibold text-slate-900">
                              {review.user.name}
                            </h4>
                            <p className="text-sm text-slate-500">
                              {review.user.professionalRole || "Customer review"}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {format(new Date(review.createdAt), "MMM dd, yyyy h:mm a")}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <div className="flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-amber-700">
                            {renderStars(review.rating)}
                          </div>
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                            {reviewStatusLabel(review)}
                          </span>
                          {review.isVerifiedPurchase ? (
                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                              Verified purchase
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <p className="text-sm leading-7 text-slate-600">
                        {review.comment}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span>Helpful votes: {review.helpfulCount}</span>
                        <span>Review ID: {review.id}</span>
                      </div>

                      <div className="flex justify-end">
                        <Button
                          variant="secondary"
                          shape="rounded"
                          size="sm"
                          onClick={() => handleDeleteProductReview(review.id)}
                          disabled={productReviewDeletingId === review.id}
                        >
                          {productReviewDeletingId === review.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                          Delete review
                        </Button>
                      </div>
                    </Card>
                  ))
                ) : (
                  <Card className="flex min-h-55 items-center justify-center text-center">
                    <div>
                      <CheckCircle2 className="mx-auto h-10 w-10 text-slate-300" />
                      <h3 className="mt-4 text-base font-semibold text-slate-900">
                        No product reviews found
                      </h3>
                      <p className="mt-2 text-sm text-slate-500">
                        Try another product ID to inspect its reviews.
                      </p>
                    </div>
                  </Card>
                )}

                {productMeta && productMeta.totalPages > 1 ? (
                  <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
                    <p className="text-sm text-slate-500">
                      Page {productMeta.page} of {productMeta.totalPages}
                    </p>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        shape="rounded"
                        size="sm"
                        onClick={() =>
                          void loadProductReviews(
                            activeProductId,
                            Math.max(1, productPage - 1),
                          )
                        }
                        disabled={productPage <= 1 || productLoading}
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Prev
                      </Button>
                      <Button
                        variant="secondary"
                        shape="rounded"
                        size="sm"
                        onClick={() =>
                          void loadProductReviews(
                            activeProductId,
                            Math.min(productMeta.totalPages, productPage + 1),
                          )
                        }
                        disabled={
                          productPage >= productMeta.totalPages || productLoading
                        }
                      >
                        Next
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          ) : (
            <Card className="flex min-h-65 items-center justify-center text-center">
              <div>
                <Search className="mx-auto h-10 w-10 text-slate-300" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  No product selected yet
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Choose a product card above or use the direct ID fallback to inspect its reviews.
                </p>
              </div>
            </Card>
          )}
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_420px]">
          <div className="space-y-4">
            <Card className="space-y-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Testimonial reviews
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    These testimonials feed the public homepage section.
                  </p>
                </div>

                <Button
                  variant="secondary"
                  shape="rounded"
                  onClick={() => void loadTestimonials(testimonialPage)}
                  disabled={testimonialLoading}
                >
                  {testimonialLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Refreshing
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4" />
                      Refresh
                    </>
                  )}
                </Button>
              </div>

              {testimonialError ? (
                <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{testimonialError}</span>
                </div>
              ) : null}
            </Card>

            {testimonialLoading ? (
              <Card className="flex min-h-75 items-center justify-center">
                <div className="flex items-center gap-3 text-slate-500">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Loading testimonial reviews...
                </div>
              </Card>
            ) : testimonials.length > 0 ? (
              testimonials.map((review) => (
                <Card key={review.id} className="space-y-4">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex items-start gap-4">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-slate-100">
                        {review.reviewByInfo.profileImg ? (
                          <img
                            src={review.reviewByInfo.profileImg}
                            alt={review.reviewByInfo.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="grid h-full w-full place-items-center text-sm font-semibold text-slate-500">
                            {review.reviewByInfo.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-semibold text-slate-900">
                            {review.reviewByInfo.name}
                          </h3>
                          <span
                            className={[
                              "rounded-full px-3 py-1 text-xs font-medium",
                              review.isActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-500",
                            ].join(" ")}
                          >
                            {review.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>

                        <p className="text-sm text-slate-500">
                          {review.reviewByInfo.designation}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Updated {format(new Date(review.updatedAt), "MMM dd, yyyy h:mm a")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-amber-700">
                      {renderStars(review.rating)}
                    </div>
                  </div>

                  <p className="text-sm leading-7 text-slate-600">
                    {review.reviewMessage}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button
                      variant="secondary"
                      shape="rounded"
                      size="sm"
                      onClick={() => handleEditTestimonial(review)}
                    >
                      <PencilLine className="h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      variant="secondary"
                      shape="rounded"
                      size="sm"
                      onClick={() => handleDeleteTestimonial(review.id)}
                      disabled={testimonialDeletingId === review.id}
                    >
                      {testimonialDeletingId === review.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                      Delete
                    </Button>
                  </div>
                </Card>
              ))
            ) : (
              <Card className="flex min-h-65 items-center justify-center text-center">
                <div>
                  <CheckCircle2 className="mx-auto h-10 w-10 text-slate-300" />
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">
                    No testimonials yet
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Add the first expert review to populate the homepage.
                  </p>
                </div>
              </Card>
            )}

            {testimonialMeta.totalPages > 1 ? (
              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
                <p className="text-sm text-slate-500">
                  Page {testimonialMeta.page} of {testimonialMeta.totalPages}
                </p>

                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    shape="rounded"
                    size="sm"
                    onClick={() => loadTestimonials(Math.max(1, testimonialPage - 1))}
                    disabled={testimonialPage <= 1 || testimonialLoading}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Prev
                  </Button>
                  <Button
                    variant="secondary"
                    shape="rounded"
                    size="sm"
                    onClick={() =>
                      loadTestimonials(
                        Math.min(testimonialMeta.totalPages, testimonialPage + 1),
                      )
                    }
                    disabled={
                      testimonialPage >= testimonialMeta.totalPages ||
                      testimonialLoading
                    }
                  >
                    Next
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : null}
          </div>

          <Card className="space-y-5">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {testimonialForm.reviewId ? "Edit testimonial" : "New testimonial"}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900">
                    {testimonialForm.reviewId ? "Update review entry" : "Create review entry"}
                  </h2>
                </div>

                {testimonialForm.reviewId ? (
                  <Button
                    variant="secondary"
                    shape="rounded"
                    size="sm"
                    onClick={() => setTestimonialForm(EMPTY_TESTIMONIAL_FORM)}
                  >
                    Reset
                  </Button>
                ) : null}
              </div>

              <p className="mt-2 text-sm text-slate-500">
                This form creates or updates the expert-review dataset that powers the homepage testimonials section.
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmitTestimonial}>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Reviewer name
                </label>
                <input
                  value={testimonialForm.reviewerName}
                  onChange={(event) =>
                    setTestimonialForm((current) => ({
                      ...current,
                      reviewerName: event.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-300 focus:bg-white"
                  placeholder="Dr. Emily Rivera"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Designation
                </label>
                <input
                  value={testimonialForm.reviewerDesignation}
                  onChange={(event) =>
                    setTestimonialForm((current) => ({
                      ...current,
                      reviewerDesignation: event.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-300 focus:bg-white"
                  placeholder="ER Physician"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Profile image
                </label>
                <input
                  ref={testimonialProfileInputRef}
                  type="file"
                  accept={FILE_TYPE_PRESETS.images.join(",")}
                  onChange={(event) =>
                    void handleTestimonialProfileImageUpload(event.target.files)
                  }
                  className="hidden"
                />
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Button
                    type="button"
                    shape="rounded"
                    onClick={() => testimonialProfileInputRef.current?.click()}
                    disabled={testimonialProfileUploading}
                  >
                    {testimonialProfileUploading
                      ? "Uploading image..."
                      : testimonialForm.reviewerProfileImg
                        ? "Replace image"
                        : "Upload image"}
                  </Button>
                  <input
                    value={testimonialForm.reviewerProfileImg}
                    readOnly
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400"
                    placeholder="Uploaded image URL will appear here"
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Upload a profile photo and the public URL will be filled in automatically.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Rating
                </label>
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: 5 }).map((_, index) => {
                    const value = index + 1;

                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() =>
                          setTestimonialForm((current) => ({
                            ...current,
                            rating: value,
                          }))
                        }
                        className={[
                          "flex h-11 w-11 items-center justify-center rounded-xl border text-sm font-semibold transition",
                          testimonialForm.rating === value
                            ? "border-amber-200 bg-amber-50 text-amber-700"
                            : "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100",
                        ].join(" ")}
                      >
                        {value}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Review message
                </label>
                <textarea
                  value={testimonialForm.reviewMessage}
                  onChange={(event) =>
                    setTestimonialForm((current) => ({
                      ...current,
                      reviewMessage: event.target.value,
                    }))
                  }
                  rows={6}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-300 focus:bg-white"
                  placeholder="The training methodology is excellent and highly practical."
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <Button type="submit" shape="rounded" disabled={testimonialSaving}>
                  {testimonialSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving
                    </>
                  ) : testimonialForm.reviewId ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Update
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Create
                    </>
                  )}
                </Button>
              </div>

              {testimonialForm.reviewId ? (
                <p className="text-xs text-slate-400">
                  Editing review ID: {testimonialForm.reviewId}
                </p>
              ) : null}
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}