package com.freshcuts.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.freshcuts.dto.CatalogDto.*;
import com.freshcuts.entity.Category;
import com.freshcuts.entity.Product;
import com.freshcuts.entity.ProductReview;
import com.freshcuts.entity.User;
import com.freshcuts.entity.enums.BoneType;
import com.freshcuts.entity.enums.SpiceLevel;
import com.freshcuts.exception.ApiException;
import com.freshcuts.repository.CategoryRepository;
import com.freshcuts.repository.ProductRepository;
import com.freshcuts.repository.ProductReviewRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class CatalogService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductReviewRepository reviewRepository;
    private final ObjectMapper objectMapper;

    public CatalogService(
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            ProductReviewRepository reviewRepository,
            ObjectMapper objectMapper) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.reviewRepository = reviewRepository;
        this.objectMapper = objectMapper;
    }

    public List<CategoryDto> listCategories(boolean includeInactive) {
        List<Category> categories = includeInactive
                ? categoryRepository.findAllByOrderByDisplayOrderAsc()
                : categoryRepository.findByActiveTrueOrderByDisplayOrderAsc();
        Map<Long, Long> counts = productRepository.findAll().stream()
                .filter(Product::isActive)
                .collect(Collectors.groupingBy(p -> p.getCategory().getId(), Collectors.counting()));
        return categories.stream()
                .map(c -> toCategoryDto(c, counts.getOrDefault(c.getId(), 0L)))
                .toList();
    }

    public List<ProductDto> searchProducts(
            String categorySlug,
            String subcategory,
            BoneType boneType,
            SpiceLevel spiceLevel,
            Boolean expressOnly,
            Boolean bestSeller,
            Boolean trending,
            String search,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            String sortBy,
            boolean includeInactive) {

        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (!includeInactive) {
                predicates.add(cb.isTrue(root.get("active")));
            }
            if (categorySlug != null && !categorySlug.isBlank() && !"all".equalsIgnoreCase(categorySlug)) {
                String cleanSlug = categorySlug.trim().toLowerCase();
                if ("bestsellers".equals(cleanSlug)) {
                    predicates.add(cb.isTrue(root.get("isBestSeller")));
                } else {
                    predicates.add(cb.or(
                            cb.equal(cb.lower(root.get("category").get("slug")), cleanSlug),
                            cb.like(cb.lower(root.get("collectionTags")), "%" + cleanSlug + "%")
                    ));
                }
            }
            if (subcategory != null && !subcategory.isBlank() && !"all".equalsIgnoreCase(subcategory)) {
                predicates.add(cb.equal(cb.lower(root.get("subcategory")), subcategory.trim().toLowerCase()));
            }
            if (boneType != null) {
                predicates.add(cb.equal(root.get("boneType"), boneType));
            }
            if (spiceLevel != null) {
                predicates.add(cb.equal(root.get("spiceLevel"), spiceLevel));
            }
            if (Boolean.TRUE.equals(expressOnly)) {
                predicates.add(cb.isTrue(root.get("expressDelivery")));
            }
            if (Boolean.TRUE.equals(bestSeller)) {
                predicates.add(cb.isTrue(root.get("isBestSeller")));
            }
            if (Boolean.TRUE.equals(trending)) {
                predicates.add(cb.isTrue(root.get("isTrending")));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("sellingPrice"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("sellingPrice"), maxPrice));
            }
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), pattern),
                        cb.like(cb.lower(root.get("subtitle")), pattern),
                        cb.like(cb.lower(root.get("subcategory")), pattern),
                        cb.like(cb.lower(root.get("cutType")), pattern),
                        cb.like(cb.lower(root.get("category").get("name")), pattern)
                ));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort sort = switch (sortBy != null ? sortBy : "popular") {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "sellingPrice");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "sellingPrice");
            case "discount" -> Sort.by(Sort.Direction.DESC, "discountPercent");
            case "rating" -> Sort.by(Sort.Direction.DESC, "rating");
            default -> Sort.by(Sort.Direction.DESC, "isBestSeller").and(Sort.by(Sort.Direction.DESC, "reviewCount"));
        };

        return productRepository.findAll(spec, sort).stream().map(this::toProductDto).toList();
    }

    public ProductDto getProductBySlug(String slug) {
        Product p = productRepository.findBySlug(slug)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        return toProductDto(p);
    }

    public ProductDto getProductById(Long id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        return toProductDto(p);
    }

    public List<ReviewDto> getReviews(Long productId) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId).stream()
                .map(r -> new ReviewDto(r.getId(), productId, r.getAuthorName(), r.getRating(),
                        r.getTitle(), r.getComment(), r.isVerifiedPurchase(), r.getCreatedAt()))
                .toList();
    }

    @Transactional
    public ReviewDto addReview(Long productId, User user, ReviewRequest req) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));

        ProductReview review = new ProductReview();
        review.setProduct(product);
        review.setUser(user);
        review.setAuthorName(user.getFullName());
        review.setRating(req.rating());
        review.setTitle(req.title().trim());
        review.setComment(req.comment().trim());
        review.setVerifiedPurchase(true);
        ProductReview saved = reviewRepository.save(review);

        int prevCount = product.getReviewCount() != null ? product.getReviewCount() : 0;
        BigDecimal prevTotal = product.getRating().multiply(BigDecimal.valueOf(prevCount));
        int nextCount = prevCount + 1;
        BigDecimal nextRating = prevTotal.add(BigDecimal.valueOf(req.rating()))
                .divide(BigDecimal.valueOf(nextCount), 2, RoundingMode.HALF_UP);
        product.setReviewCount(nextCount);
        product.setRating(nextRating);
        productRepository.save(product);

        return new ReviewDto(saved.getId(), productId, saved.getAuthorName(), saved.getRating(),
                saved.getTitle(), saved.getComment(), saved.isVerifiedPurchase(), saved.getCreatedAt());
    }

    @Transactional
    public CategoryDto upsertCategory(Long id, CategoryRequest req) {
        Category category = id != null
                ? categoryRepository.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found"))
                : new Category();
        category.setName(req.name().trim());
        category.setSlug(req.slug().trim().toLowerCase());
        category.setTagline(req.tagline());
        category.setDescription(req.description());
        category.setImageUrl(req.imageUrl());
        category.setIconName(req.iconName());
        category.setBadgeText(req.badgeText());
        if (req.subcategories() != null) {
            category.setSubcategoriesCsv(String.join(",", req.subcategories()));
        }
        category.setDisplayOrder(req.displayOrder() != null ? req.displayOrder() : 0);
        if (req.active() != null) {
            category.setActive(req.active());
        }
        Category saved = categoryRepository.save(category);
        return toCategoryDto(saved, 0L);
    }

    @Transactional
    public ProductDto upsertProduct(Long id, ProductRequest req) {
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid category"));
        Product p = id != null
                ? productRepository.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"))
                : new Product();

        p.setSku(req.sku().trim().toUpperCase());
        p.setName(req.name().trim());
        p.setSlug(req.slug().trim().toLowerCase());
        p.setSubtitle(req.subtitle());
        p.setCategory(category);
        p.setSubcategory(req.subcategory().trim());
        p.setDescription(req.description());
        p.setCutDescription(req.cutDescription());
        p.setSourcingInfo(req.sourcingInfo());
        p.setStorageInstructions(req.storageInstructions());
        p.setCookingTips(req.cookingTips());
        p.setIngredients(req.ingredients());
        p.setGrossWeightGrams(req.grossWeightGrams());
        p.setNetWeightGrams(req.netWeightGrams());
        p.setWeightLabel(req.weightLabel().trim());
        p.setPiecesCount(req.piecesCount().trim());
        p.setServesCount(req.servesCount().trim());
        p.setBoneType(req.boneType());
        p.setCutType(req.cutType().trim());
        p.setSpiceLevel(req.spiceLevel());
        p.setPrepTimeMinutes(req.prepTimeMinutes());
        p.setMrp(req.mrp());
        p.setSellingPrice(req.sellingPrice());
        p.setDiscountPercent(computeDiscountPercent(req.mrp(), req.sellingPrice()));
        p.setDeliveryEtaMinutes(req.deliveryEtaMinutes() != null ? req.deliveryEtaMinutes() : 30);
        p.setExpressDelivery(req.expressDelivery() == null || req.expressDelivery());
        p.setDeliverySlotLabel(req.deliverySlotLabel() != null && !req.deliverySlotLabel().isBlank()
                ? req.deliverySlotLabel() : "Today in " + p.getDeliveryEtaMinutes() + " mins");
        p.setBestSeller(Boolean.TRUE.equals(req.isBestSeller()));
        p.setTrending(Boolean.TRUE.equals(req.isTrending()));
        p.setNewArrival(Boolean.TRUE.equals(req.isNewArrival()));
        p.setHalalCertified(req.isHalalCertified() == null || req.isHalalCertified());
        p.setColdChainVerified(req.isColdChainVerified() == null || req.isColdChainVerified());
        p.setStockQuantity(req.stockQuantity());
        if (req.active() != null) {
            p.setActive(req.active());
        }
        p.setCaloriesPer100g(req.caloriesPer100g());
        p.setProteinGrams(req.proteinGrams());
        p.setFatGrams(req.fatGrams());
        p.setCarbsGrams(req.carbsGrams());
        p.setImageUrl(req.imageUrl().trim());
        p.setCollectionTags(req.collectionTags());
        if (req.fssaiLicense() != null && !req.fssaiLicense().isBlank()) p.setFssaiLicense(req.fssaiLicense());
        if (req.marketedBy() != null && !req.marketedBy().isBlank()) p.setMarketedBy(req.marketedBy());
        p.setWhatYouGetPoints(req.whatYouGetPoints());
        p.setWhatIsExcluded(req.whatIsExcluded());
        try {
            List<String> gallery = req.galleryImages() != null && !req.galleryImages().isEmpty()
                    ? req.galleryImages() : List.of(req.imageUrl().trim());
            p.setGalleryImagesJson(objectMapper.writeValueAsString(gallery));
        } catch (Exception e) {
            p.setGalleryImagesJson("[]");
        }
        return toProductDto(productRepository.save(p));
    }

    private int computeDiscountPercent(BigDecimal mrp, BigDecimal selling) {
        if (mrp == null || selling == null || mrp.compareTo(BigDecimal.ZERO) <= 0 || selling.compareTo(mrp) >= 0) {
            return 0;
        }
        return mrp.subtract(selling)
                .multiply(BigDecimal.valueOf(100))
                .divide(mrp, 0, RoundingMode.HALF_UP)
                .intValue();
    }

    private CategoryDto toCategoryDto(Category c, long count) {
        List<String> subs = (c.getSubcategoriesCsv() != null && !c.getSubcategoriesCsv().isBlank())
                ? java.util.Arrays.stream(c.getSubcategoriesCsv().split(","))
                    .map(String::trim)
                    .filter(s -> !s.isBlank())
                    .toList()
                : List.of();
        return new CategoryDto(
                c.getId(), c.getName(), c.getSlug(), c.getTagline(), c.getDescription(),
                c.getImageUrl(), c.getIconName(), c.getBadgeText(), subs, c.getDisplayOrder(), c.isActive(), count
        );
    }

    public ProductDto toProductDto(Product p) {
        List<String> gallery = List.of(p.getImageUrl());
        if (p.getGalleryImagesJson() != null && !p.getGalleryImagesJson().isBlank()) {
            try {
                gallery = objectMapper.readValue(p.getGalleryImagesJson(), new TypeReference<>() {});
            } catch (Exception ignored) {
                gallery = List.of(p.getImageUrl());
            }
        }
        return new ProductDto(
                p.getId(), p.getSku(), p.getName(), p.getSlug(), p.getSubtitle(),
                p.getCategory().getId(), p.getCategory().getName(), p.getCategory().getSlug(),
                p.getSubcategory(), p.getDescription(), p.getCutDescription(), p.getSourcingInfo(),
                p.getStorageInstructions(), p.getCookingTips(), p.getIngredients(),
                p.getGrossWeightGrams(), p.getNetWeightGrams(), p.getWeightLabel(),
                p.getPiecesCount(), p.getServesCount(), p.getBoneType(), p.getCutType(),
                p.getSpiceLevel(), p.getPrepTimeMinutes(), p.getMrp(), p.getSellingPrice(),
                p.getDiscountPercent(), p.getDeliveryEtaMinutes(), p.isExpressDelivery(),
                p.getDeliverySlotLabel(), p.isBestSeller(), p.isTrending(), p.isNewArrival(),
                p.isHalalCertified(), p.isColdChainVerified(), p.getRating(), p.getReviewCount(),
                p.getStockQuantity(), p.isActive(),
                new NutritionDto(p.getCaloriesPer100g(), p.getProteinGrams(), p.getFatGrams(), p.getCarbsGrams()),
                p.getImageUrl(), gallery,
                p.getCollectionTags(), p.getFssaiLicense(), p.getMarketedBy(),
                p.getWhatYouGetPoints(), p.getWhatIsExcluded()
        );
    }
}
