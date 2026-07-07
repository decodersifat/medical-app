import { serviceClient } from "@/service/base/axios_client";

export const deleteAdminProductReview = async (
  reviewId: string,
): Promise<{ message: string }> => {
  const response = await serviceClient.delete<{ message: string }>(
    `/admin/product-reviews/${reviewId}`,
  );

  return response.data;
};