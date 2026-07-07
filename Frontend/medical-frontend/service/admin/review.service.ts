import { serviceClient } from "@/service/base/axios_client";
import type {
  Review,
  ReviewsResponse,
  ReviewStatus,
} from "@/types/public/review/review.types";

export type AdminReviewListParams = {
  page?: number;
  limit?: number;
};

export type AdminReviewUpdateRequest = {
  status?: ReviewStatus;
  rating?: number;
};

type AdminReviewsApiResponse = {
  data?: Review[];
  items?: Review[];
  page?: number;
  limit?: number;
  total?: number;
};

export const getAdminReviews = async (
  params?: AdminReviewListParams,
): Promise<ReviewsResponse> => {
  const response = await serviceClient.get<AdminReviewsApiResponse>(
    "/admin/reviews",
    { params },
  );

  const data = response.data;
  const items = data.items ?? data.data ?? [];
  const page = Number(data.page) || params?.page || 1;
  const limit = Number(data.limit) || params?.limit || items.length || 10;
  const total = Number(data.total) || items.length || 0;
  const totalPages = limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1;

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages,
    },
  };
};

export const updateAdminReview = async (
  reviewId: string,
  data: AdminReviewUpdateRequest,
): Promise<Review> => {
  const response = await serviceClient.patch<Review>(
    `/admin/reviews/${reviewId}`,
    data,
  );

  return response.data;
};

export const deleteAdminReview = async (reviewId: string): Promise<void> => {
  await serviceClient.delete(`/admin/reviews/${reviewId}`);
};