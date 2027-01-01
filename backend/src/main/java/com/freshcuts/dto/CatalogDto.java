package com.freshcuts.dto;

import com.freshcuts.entity.enums.BoneType;
import com.freshcuts.entity.enums.SpiceLevel;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class CatalogDto {

    public record CategoryDto(
        Long id,
        String name,
        String slug,
        String tagline,
        String description,
        String imageUrl,
        String iconName,
        String badgeText,
        List<String> subcategories,
        Integer displayOrder,
        boolean active,
        long productCount
    ) {}

    public record CategoryRequest(
        @NotBlank String name,
        @NotBlank String slug,
        String tagline,
        String description,
        String imageUrl,
        String iconName,
        String badgeText,
        List<String> subcategories,
        Integer displayOrder,
        Boolean active
    ) {}

    public record NutritionDto(
        Integer caloriesPer100g,
        BigDecimal proteinGrams,
        BigDecimal fatGrams,
        BigDecimal carbsGrams
    ) {}

    public record ProductDto(
        Long id,
        String sku,
        String name,
        String slug,
        String subtitle,
        Long categoryId,
        String categoryName,
        String categorySlug,
        String subcategory,
        String description,
        String cutDescription,
        String sourcingInfo,
        String storageInstructions,
        String cookingTips,
        String ingredients,
        Integer grossWeightGrams,
        Integer netWeightGrams,
        String weightLabel,
        String piecesCount,
        String servesCount,
        BoneType boneType,
        String cutType,
        SpiceLevel spiceLevel,
        Integer prepTimeMinutes,
        BigDecimal mrp,
        BigDecimal sellingPrice,
        Integer discountPercent,
        Integer deliveryEtaMinutes,
        boolean expressDelivery,
        String deliverySlotLabel,
        boolean isBestSeller,
        boolean isTrending,
        boolean isNewArrival,
        boolean isHalalCertified,
        boolean isColdChainVerified,
        BigDecimal rating,
        Integer reviewCount,
        Integer stockQuantity,
        boolean active,
        NutritionDto nutrition,
        String imageUrl,
        List<String> galleryImages,
        String collectionTags,
        String fssaiLicense,
        String marketedBy,
        String whatYouGetPoints,
        String whatIsExcluded
    ) {}

    public record ProductRequest(
        @NotBlank String sku,
        @NotBlank String name,
        @NotBlank String slug,
        String subtitle,
        @NotNull Long categoryId,
        @NotBlank String subcategory,
        String description,
        String cutDescription,
        String sourcingInfo,
        String storageInstructions,
        String cookingTips,
        String ingredients,
        @NotNull @Min(1) Integer grossWeightGrams,
        @NotNull @Min(1) Integer netWeightGrams,
        @NotBlank String weightLabel,
        @NotBlank String piecesCount,
        @NotBlank String servesCount,
        @NotNull BoneType boneType,
        @NotBlank String cutType,
        @NotNull SpiceLevel spiceLevel,
        @NotNull @Min(0) Integer prepTimeMinutes,
        @NotNull @DecimalMin("1.0") BigDecimal mrp,
        @NotNull @DecimalMin("1.0") BigDecimal sellingPrice,
        Integer deliveryEtaMinutes,
        Boolean expressDelivery,
        String deliverySlotLabel,
        Boolean isBestSeller,
        Boolean isTrending,
        Boolean isNewArrival,
        Boolean isHalalCertified,
        Boolean isColdChainVerified,
        @NotNull @Min(0) Integer stockQuantity,
        Boolean active,
        Integer caloriesPer100g,
        BigDecimal proteinGrams,
        BigDecimal fatGrams,
        BigDecimal carbsGrams,
        @NotBlank String imageUrl,
        List<String> galleryImages,
        String collectionTags,
        String fssaiLicense,
        String marketedBy,
        String whatYouGetPoints,
        String whatIsExcluded
    ) {}

    public record ReviewDto(
        Long id,
        Long productId,
        String authorName,
        Integer rating,
        String title,
        String comment,
        boolean verifiedPurchase,
        LocalDateTime createdAt
    ) {}

    public record ReviewRequest(
        @NotNull @Min(1) @Max(5) Integer rating,
        @NotBlank @Size(max = 140) String title,
        @NotBlank @Size(max = 1000) String comment
    ) {}
}
