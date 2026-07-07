"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";
import Card from "@/components/cards/card";
import Button from "@/components/buttons/button";
import type { CartCalculateResponse } from "@/types/public/cart/cart.types";
import { money } from "./cart-page-content";

interface CartOrderSummaryCardProps {
    calculatedData: CartCalculateResponse | null;
    hasInvalidQuantity: boolean;
}

export default function CartOrderSummaryCard({
    calculatedData,
    hasInvalidQuantity,
}: CartOrderSummaryCardProps) {
    const router = useRouter();

    const items = calculatedData?.items ?? [];

    const resolvedItemTotal = (item: (typeof items)[number]) => {
        const lineTotal = Number(item.itemTotal || 0);

        if (lineTotal > 0) {
            return lineTotal;
        }

        const actualPrice = Number(item.actualPrice || item.price || 0);
        const offerPrice = Number(item.offerPrice || 0);
        const unitPrice = offerPrice > 0 && offerPrice < actualPrice
            ? offerPrice
            : actualPrice;

        return unitPrice * item.quantity;
    };

    const calculatedSubtotal = items.reduce(
        (sum, item) => sum + resolvedItemTotal(item),
        0,
    );

    const backendSubtotal = Number(calculatedData?.orderSummary?.subtotal || 0);
    const backendTax = Number(calculatedData?.orderSummary?.estimatedTax || 0);
    const backendTotal = Number(calculatedData?.orderSummary?.orderTotal || 0);

    const displaySubtotal = backendSubtotal > 0 ? backendSubtotal : calculatedSubtotal;
    const displayTax = backendTax > 0 ? backendTax : 0;
    const displayTotal = backendTotal > 0 ? backendTotal : displaySubtotal + displayTax;

    const handleProceedToCheckout = () => {
        const token =
            typeof document !== "undefined"
                ? document.cookie.match(/(?:^|;\s*)access_token=([^;]+)/)?.[1]
                : null;

        const checkoutUrl = "/public/checkout";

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
    };

    return (
        <Card>
            <div className="text-lg font-bold text-black">Order Summary</div>
            <div className="mt-4 border-t border-slate-100" />

            <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between text-light-slate">
                    <span>Subtotal</span>
                    <span className="font-bold text-black">
                        {money(displaySubtotal)}
                    </span>
                </div>

                <div className="flex items-center justify-between text-light-slate">
                    <span>Estimated Shipping</span>
                    <span className="text-xs italic text-light-slate">
                        Calculated in next step
                    </span>
                </div>

                <div className="flex items-center justify-between text-light-slate">
                    <span>Estimated Tax</span>
                    <span className="font-bold text-black">
                        {money(displayTax)}
                    </span>
                </div>
            </div>

            {/* Promo section removed */}

            <div className="mt-6 border-t border-slate-100 pt-5">
                <div className="flex items-end justify-between">
                    <div className="text-sm font-bold text-black">Order Total</div>
                    <div className="text-2xl font-bold text-black">
                        {money(displayTotal)}
                    </div>
                </div>

                {hasInvalidQuantity ? (
                    <Button
                        disabled
                        className="mt-5 h-14 w-full cursor-not-allowed bg-gray-300 text-white shadow-sm"
                    >
                        Fix cart before checkout
                    </Button>
                ) : (
                    <Button
                        onClick={handleProceedToCheckout}
                        className="mt-5 h-14 w-full bg-primary text-white shadow-sm"
                    >
                        Proceed to Checkout
                        <ArrowRight className="h-5 w-5" />
                    </Button>
                )}

                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-light-slate">
                    <Lock className="h-4 w-4" />
                    Secure Checkout
                </div>

                <div className="mt-3 flex items-center justify-center gap-2">
                    <span className="rounded-md bg-light-slate/10 px-3 py-1 text-[10px] text-light-slate">
                        VISA
                    </span>
                    <span className="rounded-md bg-light-slate/10 px-3 py-1 text-[10px] text-light-slate">
                        MC
                    </span>
                    <span className="rounded-md bg-light-slate/10 px-3 py-1 text-[10px] text-light-slate">
                        AMEX
                    </span>
                    <span className="rounded-md bg-light-slate/10 px-3 py-1 text-[10px] text-light-slate">
                        PAYPAL
                    </span>
                </div>
            </div>
        </Card>
    );
}