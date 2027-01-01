package com.freshcuts.entity;

import com.freshcuts.entity.enums.BoneType;
import com.freshcuts.entity.enums.SpiceLevel;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "products", indexes = {
    @Index(name = "idx_product_slug", columnList = "slug"),
    @Index(name = "idx_product_category", columnList = "category_id"),
    @Index(name = "idx_product_subcategory", columnList = "subcategory")
})
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 40)
    private String sku;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(nullable = false, unique = true, length = 160)
    private String slug;

    @Column(length = 220)
    private String subtitle;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(nullable = false, length = 80)
    private String subcategory;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(length = 300)
    private String cutDescription;

    @Column(length = 300)
    private String sourcingInfo;

    @Column(length = 300)
    private String storageInstructions;

    @Column(length = 300)
    private String cookingTips;

    @Column(length = 500)
    private String ingredients;

    @Column(nullable = false)
    private Integer grossWeightGrams;

    @Column(nullable = false)
    private Integer netWeightGrams;

    @Column(nullable = false, length = 40)
    private String weightLabel;

    @Column(nullable = false, length = 50)
    private String piecesCount;

    @Column(nullable = false, length = 40)
    private String servesCount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BoneType boneType = BoneType.BONE_IN;

    @Column(nullable = false, length = 60)
    private String cutType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SpiceLevel spiceLevel = SpiceLevel.NONE;

    @Column(nullable = false)
    private Integer prepTimeMinutes = 0;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal mrp;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal sellingPrice;

    @Column(nullable = false)
    private Integer discountPercent = 0;

    @Column(nullable = false)
    private Integer deliveryEtaMinutes = 30;

    @Column(nullable = false)
    private boolean expressDelivery = true;

    @Column(nullable = false, length = 80)
    private String deliverySlotLabel = "Today in 30 mins";

    @Column(nullable = false)
    private boolean isBestSeller = false;

    @Column(nullable = false)
    private boolean isTrending = false;

    @Column(nullable = false)
    private boolean isNewArrival = false;

    @Column(nullable = false)
    private boolean isHalalCertified = true;

    @Column(nullable = false)
    private boolean isColdChainVerified = true;

    @Column(nullable = false, precision = 3, scale = 2)
    private BigDecimal rating = new BigDecimal("4.70");

    @Column(nullable = false)
    private Integer reviewCount = 0;

    @Column(nullable = false)
    private Integer stockQuantity = 100;

    @Column(nullable = false)
    private boolean active = true;

    private Integer caloriesPer100g;

    @Column(precision = 5, scale = 1)
    private BigDecimal proteinGrams;

    @Column(precision = 5, scale = 1)
    private BigDecimal fatGrams;

    @Column(precision = 5, scale = 1)
    private BigDecimal carbsGrams;

    @Column(nullable = false, length = 500)
    private String imageUrl;

    @Column(columnDefinition = "TEXT")
    private String galleryImagesJson;

    @Column(length = 300)
    private String collectionTags;

    @Column(length = 40)
    private String fssaiLicense = "10019043002895";

    @Column(length = 260)
    private String marketedBy = "FreshCuts Gourmet Pvt Ltd., Maruti Infotech Center, Domlur, Bengaluru - 560071";

    @Column(length = 600)
    private String whatYouGetPoints;

    @Column(length = 300)
    private String whatIsExcluded;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getSubtitle() { return subtitle; }
    public void setSubtitle(String subtitle) { this.subtitle = subtitle; }
    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }
    public String getSubcategory() { return subcategory; }
    public void setSubcategory(String subcategory) { this.subcategory = subcategory; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getCutDescription() { return cutDescription; }
    public void setCutDescription(String cutDescription) { this.cutDescription = cutDescription; }
    public String getSourcingInfo() { return sourcingInfo; }
    public void setSourcingInfo(String sourcingInfo) { this.sourcingInfo = sourcingInfo; }
    public String getStorageInstructions() { return storageInstructions; }
    public void setStorageInstructions(String storageInstructions) { this.storageInstructions = storageInstructions; }
    public String getCookingTips() { return cookingTips; }
    public void setCookingTips(String cookingTips) { this.cookingTips = cookingTips; }
    public String getIngredients() { return ingredients; }
    public void setIngredients(String ingredients) { this.ingredients = ingredients; }
    public Integer getGrossWeightGrams() { return grossWeightGrams; }
    public void setGrossWeightGrams(Integer grossWeightGrams) { this.grossWeightGrams = grossWeightGrams; }
    public Integer getNetWeightGrams() { return netWeightGrams; }
    public void setNetWeightGrams(Integer netWeightGrams) { this.netWeightGrams = netWeightGrams; }
    public String getWeightLabel() { return weightLabel; }
    public void setWeightLabel(String weightLabel) { this.weightLabel = weightLabel; }
    public String getPiecesCount() { return piecesCount; }
    public void setPiecesCount(String piecesCount) { this.piecesCount = piecesCount; }
    public String getServesCount() { return servesCount; }
    public void setServesCount(String servesCount) { this.servesCount = servesCount; }
    public BoneType getBoneType() { return boneType; }
    public void setBoneType(BoneType boneType) { this.boneType = boneType; }
    public String getCutType() { return cutType; }
    public void setCutType(String cutType) { this.cutType = cutType; }
    public SpiceLevel getSpiceLevel() { return spiceLevel; }
    public void setSpiceLevel(SpiceLevel spiceLevel) { this.spiceLevel = spiceLevel; }
    public Integer getPrepTimeMinutes() { return prepTimeMinutes; }
    public void setPrepTimeMinutes(Integer prepTimeMinutes) { this.prepTimeMinutes = prepTimeMinutes; }
    public BigDecimal getMrp() { return mrp; }
    public void setMrp(BigDecimal mrp) { this.mrp = mrp; }
    public BigDecimal getSellingPrice() { return sellingPrice; }
    public void setSellingPrice(BigDecimal sellingPrice) { this.sellingPrice = sellingPrice; }
    public Integer getDiscountPercent() { return discountPercent; }
    public void setDiscountPercent(Integer discountPercent) { this.discountPercent = discountPercent; }
    public Integer getDeliveryEtaMinutes() { return deliveryEtaMinutes; }
    public void setDeliveryEtaMinutes(Integer deliveryEtaMinutes) { this.deliveryEtaMinutes = deliveryEtaMinutes; }
    public boolean isExpressDelivery() { return expressDelivery; }
    public void setExpressDelivery(boolean expressDelivery) { this.expressDelivery = expressDelivery; }
    public String getDeliverySlotLabel() { return deliverySlotLabel; }
    public void setDeliverySlotLabel(String deliverySlotLabel) { this.deliverySlotLabel = deliverySlotLabel; }
    public boolean isBestSeller() { return isBestSeller; }
    public void setBestSeller(boolean bestSeller) { isBestSeller = bestSeller; }
    public boolean isTrending() { return isTrending; }
    public void setTrending(boolean trending) { isTrending = trending; }
    public boolean isNewArrival() { return isNewArrival; }
    public void setNewArrival(boolean newArrival) { isNewArrival = newArrival; }
    public boolean isHalalCertified() { return isHalalCertified; }
    public void setHalalCertified(boolean halalCertified) { isHalalCertified = halalCertified; }
    public boolean isColdChainVerified() { return isColdChainVerified; }
    public void setColdChainVerified(boolean coldChainVerified) { isColdChainVerified = coldChainVerified; }
    public BigDecimal getRating() { return rating; }
    public void setRating(BigDecimal rating) { this.rating = rating; }
    public Integer getReviewCount() { return reviewCount; }
    public void setReviewCount(Integer reviewCount) { this.reviewCount = reviewCount; }
    public Integer getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public Integer getCaloriesPer100g() { return caloriesPer100g; }
    public void setCaloriesPer100g(Integer caloriesPer100g) { this.caloriesPer100g = caloriesPer100g; }
    public BigDecimal getProteinGrams() { return proteinGrams; }
    public void setProteinGrams(BigDecimal proteinGrams) { this.proteinGrams = proteinGrams; }
    public BigDecimal getFatGrams() { return fatGrams; }
    public void setFatGrams(BigDecimal fatGrams) { this.fatGrams = fatGrams; }
    public BigDecimal getCarbsGrams() { return carbsGrams; }
    public void setCarbsGrams(BigDecimal carbsGrams) { this.carbsGrams = carbsGrams; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public String getGalleryImagesJson() { return galleryImagesJson; }
    public void setGalleryImagesJson(String galleryImagesJson) { this.galleryImagesJson = galleryImagesJson; }
    public String getCollectionTags() { return collectionTags; }
    public void setCollectionTags(String collectionTags) { this.collectionTags = collectionTags; }
    public String getFssaiLicense() { return fssaiLicense; }
    public void setFssaiLicense(String fssaiLicense) { this.fssaiLicense = fssaiLicense; }
    public String getMarketedBy() { return marketedBy; }
    public void setMarketedBy(String marketedBy) { this.marketedBy = marketedBy; }
    public String getWhatYouGetPoints() { return whatYouGetPoints; }
    public void setWhatYouGetPoints(String whatYouGetPoints) { this.whatYouGetPoints = whatYouGetPoints; }
    public String getWhatIsExcluded() { return whatIsExcluded; }
    public void setWhatIsExcluded(String whatIsExcluded) { this.whatIsExcluded = whatIsExcluded; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
