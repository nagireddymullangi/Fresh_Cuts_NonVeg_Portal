package com.freshcuts.dto;

import com.freshcuts.entity.enums.OrderStatus;
import com.freshcuts.entity.enums.PaymentMethod;
import com.freshcuts.entity.enums.PaymentStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class OrderDto {

    public record AddressDto(
        Long id,
        String label,
        String recipientName,
        String phone,
        String addressLine1,
        String addressLine2,
        String landmark,
        String city,
        String state,
        String pincode,
        boolean isDefault
    ) {}

    public record AddressRequest(
        @NotBlank String label,
        @NotBlank String recipientName,
        @NotBlank String phone,
        @NotBlank String addressLine1,
        String addressLine2,
        String landmark,
        @NotBlank String city,
        @NotBlank String state,
        @NotBlank String pincode,
        Boolean isDefault
    ) {}

    public record PlaceOrderRequest(
        Long addressId,
        String shippingName,
        String shippingPhone,
        String shippingAddress,
        String shippingCity,
        String shippingPincode,
        @NotBlank String deliverySlot,
        @NotNull PaymentMethod paymentMethod,
        String couponCode,
        String notes
    ) {}

    public record OrderItemDto(
        Long id,
        Long productId,
        String productName,
        String productImageUrl,
        String weightLabel,
        String piecesCount,
        BigDecimal unitMrp,
        BigDecimal unitPrice,
        Integer quantity,
        BigDecimal lineTotal
    ) {}

    public record OrderResponse(
        Long id,
        String orderNumber,
        OrderStatus status,
        PaymentMethod paymentMethod,
        PaymentStatus paymentStatus,
        String deliverySlot,
        String deliveryEtaLabel,
        String shippingName,
        String shippingPhone,
        String shippingAddress,
        String shippingCity,
        String shippingPincode,
        String couponCode,
        BigDecimal subtotalMrp,
        BigDecimal itemSavings,
        BigDecimal couponDiscount,
        BigDecimal deliveryFee,
        BigDecimal packagingFee,
        BigDecimal totalAmount,
        String notes,
        List<OrderItemDto> items,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
    ) {}

    public record OrderStatusUpdateRequest(
        @NotNull OrderStatus status
    ) {}
}
