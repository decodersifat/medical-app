"use client";

import { useMemo, useState } from "react";
import {
  Minus,
  Plus,
  ShoppingBag,
  Star,
  CreditCard,
  Heart,
} from "lucide-react";
import { ProductDetails } from "@/app/public/types/product.details";
import Card from "@/components/cards/card";
import Button from "@/components/buttons/button";
import { useRouter } from "next/navigation";
import { useCart } from "@/app/public/context/cart-context";
import { useWishlist } from "@/app/public/context/wishlist-context";
import { toast } from "react-hot-toast";

function money(n: number) {
  return `$${n.toFixed(2)}`;
}

export default function PurchasePanelClient({
  product,
}: {
  product: ProductDetails;
}) {
  const router = useRouter();
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [qty, setQty] = useState(1);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const wishlisted = isInWishlist(product.id);

  const stockQty: number = (product as any).stockQuantity ?? 0;
  const inStock: boolean =
    (product as any).inStock !== undefined
      ? Boolean((product as any).inStock)
      : stockQty > 0;

  const maxQty = inStock ? Math.max(stockQty, 1) : 0;
  const safeQty = inStock ? Math.min(qty, maxQty) : 1;

  const unitActualPrice = product.price.strikePrice || 0;
  const unitOfferPrice = product.price.offerPrice || 0;

  const hasOfferPrice = unitOfferPrice > 0 && unitOfferPrice < unitActualPrice;

  const totalActualPrice = unitActualPrice * safeQty;
  const totalDisplayPrice = hasOfferPrice
    ? unitOfferPrice * safeQty
    : totalActualPrice;

  const stars = useMemo(() => {
    const full = Math.round(product.rating.value);
    return Array.from({ length: 5 }).map((_, i) => i < full);
  }, [product.rating.value]);

  const handleBuyNow = async () => {
    if (isProcessingPayment) return;

    try {
      setIsProcessingPayment(true);

      const params = new URLSearchParams({
        mode: "buy-now",
        productId: product.id,
        quantity: String(safeQty),
      });

      const checkoutUrl = `/public/checkout?${params.toString()}`;

      const token =
        typeof document !== "undefined"
          ? document.cookie.match(/(?:^|;\s*)access_token=([^;]+)/)?.[1]
          : null;

      if (!token) {
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem(
            "publicCoursePostAuthRedirect",
            JSON.stringify({
              checkoutRoute: checkoutUrl,
            }),
          );
        }

        router.push("/public/auth/sign-in");
        return;
      }

      router.push(checkoutUrl);
    } catch (error: any) {
      console.error("Buy now error:", error);
      alert(
        error.message || "Failed to continue to checkout. Please try again.",
      );
    } finally {
      setIsProcessingPayment(false);
    }
  };

  return (
    <div className="flex h-full w-full flex-col">
      <h1 className="whitespace-pre-line text-4xl font-bold leading-tight text-black">
        {product.title}
      </h1>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-light-slate">
        <span>SKU: {product.sku}</span>
        <span className="opacity-50">•</span>
        <span>Category: {product.categoryLabel}</span>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <div className="flex items-center gap-1">
          {stars.map((on, idx) => (
            <Star
              key={idx}
              className={`h-4 w-4 ${on ? "text-primary" : "text-slate-200"}`}
              fill={on ? "currentColor" : "none"}
            />
          ))}
        </div>

        <div className="text-sm">
          <span className="font-semibold text-primary">
            {product.rating.value.toFixed(1)}
          </span>{" "}
          <span className="text-light-slate">
            ({product.rating.reviewsCount} {product.rating.label ?? "Reviews"})
          </span>
        </div>
      </div>

      <Card className="mt-6 flex-1">
        <div className="rounded-3xl p-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              {hasOfferPrice ? (
                <div className="text-xl font-semibold text-light-slate line-through">
                  {money(totalActualPrice)}
                </div>
              ) : null}

              <div className="mt-1 text-5xl font-bold tracking-tight text-black">
                {money(totalDisplayPrice)}
              </div>
            </div>

            <div className="flex flex-col items-end justify-center gap-2 text-sm text-light-slate">
              <div>
                {hasOfferPrice
                  ? safeQty === 1
                    ? product.price.actualLabel
                    : `Actual price of ${safeQty} units`
                  : safeQty === 1
                    ? "Price"
                    : `Price of ${safeQty} units`}
              </div>

              {hasOfferPrice ? (
                <div>
                  {safeQty === 1
                    ? product.price.offerLabel
                    : `Offer Price of ${safeQty} units`}
                </div>
              ) : null}
            </div>
          </div>

          <div
            className={`mt-5 rounded-full px-5 py-3 text-center text-xs font-semibold ${
              inStock
                ? "bg-primary/10 text-green-600"
                : "bg-red-50 text-red-600"
            }`}
          >
            {inStock
              ? stockQty <= 10 && stockQty > 0
                ? `Only ${stockQty} left in stock`
                : product.stock.label
              : "Out of Stock"}
          </div>

          <div className="mt-6">
            <div className="text-sm font-semibold text-black">Quantity</div>

            <div className="mt-3 grid grid-cols-12 gap-4">
              <div className="col-span-5">
                <div className="flex items-center justify-between rounded-full border border-slate-200 bg-white px-4 py-2">
                  <button
                    type="button"
                    onClick={() => setQty((p) => Math.max(1, p - 1))}
                    disabled={!inStock || qty <= 1}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-light-slate/10 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4 text-light-slate" />
                  </button>

                  <div className="text-base font-semibold text-black">
                    {safeQty}
                  </div>

                  <button
                    type="button"
                    onClick={() => setQty((p) => Math.min(maxQty, p + 1))}
                    disabled={!inStock || qty >= maxQty}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-light-slate/10 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4 text-light-slate" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:text-red-500 active:scale-95"
                >
                  <Heart
                    size={18}
                    className={wishlisted ? "fill-red-500 text-red-500" : ""}
                  />
                  {wishlisted ? "In Wishlist" : "Add to Wishlist"}
                </button>
              </div>

              <div className="col-span-7 space-y-3">
                <Button
                  className={`h-14 w-full justify-center shadow-sm ${
                    inStock
                      ? "bg-primary text-white"
                      : "cursor-not-allowed bg-slate-200 text-slate-400"
                  }`}
                  shape="pill"
                  onClick={handleBuyNow}
                  disabled={!inStock || isProcessingPayment}
                >
                  <CreditCard className="h-5 w-5" />
                  {isProcessingPayment ? "Processing..." : "Buy Now"}
                </Button>

                <Button
                  className={`h-12 w-full justify-center bg-white shadow-sm ${
                    inStock
                      ? "border border-primary !text-primary"
                      : "cursor-not-allowed border border-slate-200 !text-slate-400"
                  }`}
                  shape="pill"
                  disabled={!inStock || isAddingToCart}
                  onClick={async () => {
                    if (!inStock || isAddingToCart) return;

                    try {
                      setIsAddingToCart(true);
                      await addItem(product.id, safeQty);
                      toast.success("Added to cart");
                    } catch (error) {
                      console.error("Failed to add to cart", error);
                      toast.error("Failed to add to cart");
                    } finally {
                      setIsAddingToCart(false);
                    }
                  }}
                >
                  <ShoppingBag className="h-5 w-5" />
                  {isAddingToCart ? "Adding..." : "Add to Cart"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
