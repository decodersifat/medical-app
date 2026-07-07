import { serviceClient } from "@/service/base/axios_client";
import {
  QueryReviewsDto,
  ReviewsResponse,
  CreateReviewDto,
  ReviewSummary,
} from "@/types/public/review/review.types";

/**
 * Get reviews for a product (Public)
 */
export const getProductReviews = async (
  productId: string,
  query?: QueryReviewsDto,
): Promise<ReviewsResponse> => {
  const response = await serviceClient.get(`/public/reviews/product/${productId}`, {
    params: query,
  });

  const data = response.data;

  // Normalize different API shapes:
  // - { items: Review[], meta: { page, limit, total, totalPages } }
  // - { data: Review[], page, limit, total }
  if (data && typeof data === "object") {
    if (Array.isArray(data.items) && data.meta) {
      return data as ReviewsResponse;
    }

    if (Array.isArray(data.data)) {
      const page = Number(data.page) || (query?.page ?? 1);
      const queryLimit = query?.limit ?? 10;
      const limit = Number(data.limit) || queryLimit || data.data.length || 10;
      const total = Number(data.total) || data.data.length || 0;
      const totalPages = limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1;

      return {
        items: data.data,
        meta: {
          page,
          limit,
          total,
          totalPages,
        },
      };
    }
  }

  // Fallback: assume the response is already in the expected shape
  return data as ReviewsResponse;
};

/**
 * Get rating summary for a product (Public)
 */
export const getProductRatingSummary = async (
  productId: string,
): Promise<ReviewSummary> => {
  const response = await serviceClient.get(
    `/public/reviews/product/${productId}/summary`,
  );

  const data = response.data;

  // Normalize summary shapes. Known variants use `averageRating` (number|string)
  // and either `ratingDistribution` or `distribution`.
  const avg = data?.averageRating ?? data?.avg ?? 0;
  const reviewsCount = Number(data?.reviewsCount ?? data?.total ?? 0);

  const rawDist = data?.ratingDistribution ?? data?.distribution ?? {};

  const ratingDistribution: ReviewSummary["ratingDistribution"] = {
    1: Number(rawDist["1"] ?? rawDist[1] ?? 0),
    2: Number(rawDist["2"] ?? rawDist[2] ?? 0),
    3: Number(rawDist["3"] ?? rawDist[3] ?? 0),
    4: Number(rawDist["4"] ?? rawDist[4] ?? 0),
    5: Number(rawDist["5"] ?? rawDist[5] ?? 0),
  };

  return {
    averageRating: String(avg),
    reviewsCount,
    ratingDistribution,
  };
};



/**
 * Create a new review (Authenticated)
 */
export const submitReview = async (dto: CreateReviewDto): Promise<any> => {
  const response = await serviceClient.post(`/reviews`, dto);
  return response.data;
};

/**
 * Get current user's review for a product (Authenticated)
 */
export const getMyReview = async (productId: string): Promise<any> => {
  const response = await serviceClient.get(`/reviews/my-review/${productId}`);
  return response.data;
};
