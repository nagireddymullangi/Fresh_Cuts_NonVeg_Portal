package com.freshcuts.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

public class CartDto {

    public record CartItemDto(
        Long id,
        Long productId,
        String productName,
        String productSlug,
        String categoryName,
        String imageUrl,
        String weightLabel,
        String piecesCount,
        String servesCount,
        BigDecimal unitMrp,
        BigDecimal unitPrice,
        Integer discountPercent,
        Integer quantity,
        BigDecimal lineTotal,
        Integer stockQuantity,
        boolean expressDelivery,
        String deliverySlotLabel
    ) {}

    public record CartUpdateRequest(
        @NotNull Long productId,
        @NotNull @Min(0) Integer quantity
    ) {}

    public record CartSyncRequest(
        @NotNull List<CartUpdateRequest> items
    ) {}

    public record CartSummaryDto(
        List<CartItemDto> items,
        int totalItems,
        BigDecimal subtotalMrp,
        BigDecimal itemDiscountSavings,
        BigDecimal subtotalSelling,
        BigDecimal deliveryFee,
        BigDecimal packagingFee,
        BigDecimal freeDeliveryThreshold,
        BigDecimal amountForFreeDelivery,
        BigDecimal grandTotal
    ) {}

    public record CouponCheckResponse(
        boolean valid,
        String code,
        String message,
        BigDecimal discountAmount
    ) {}
}
