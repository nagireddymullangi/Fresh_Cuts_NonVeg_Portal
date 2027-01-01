package com.freshcuts.controller;

import com.freshcuts.dto.CatalogDto.*;
import com.freshcuts.entity.User;
import com.freshcuts.entity.enums.BoneType;
import com.freshcuts.entity.enums.SpiceLevel;
import com.freshcuts.security.SecurityUtils;
import com.freshcuts.service.CatalogService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class CatalogController {

    private final CatalogService catalogService;
    private final SecurityUtils securityUtils;

    public CatalogController(CatalogService catalogService, SecurityUtils securityUtils) {
        this.catalogService = catalogService;
        this.securityUtils = securityUtils;
    }

    @GetMapping("/categories")
    public List<CategoryDto> listCategories() {
        return catalogService.listCategories(false);
    }

    @GetMapping("/products")
    public List<ProductDto> listProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String subcategory,
            @RequestParam(required = false) BoneType boneType,
            @RequestParam(required = false) SpiceLevel spiceLevel,
            @RequestParam(required = false) Boolean expressOnly,
            @RequestParam(required = false) Boolean bestSeller,
            @RequestParam(required = false) Boolean trending,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false, defaultValue = "popular") String sort) {
        return catalogService.searchProducts(
                category, subcategory, boneType, spiceLevel, expressOnly,
                bestSeller, trending, search, minPrice, maxPrice, sort, false
        );
    }

    @GetMapping("/products/{slug}")
    public ProductDto getBySlug(@PathVariable String slug) {
        return catalogService.getProductBySlug(slug);
    }

    @GetMapping("/products/id/{id}")
    public ProductDto getById(@PathVariable Long id) {
        return catalogService.getProductById(id);
    }

    @GetMapping("/products/{id}/reviews")
    public List<ReviewDto> getReviews(@PathVariable Long id) {
        return catalogService.getReviews(id);
    }

    @PostMapping("/products/{id}/reviews")
    public ReviewDto addReview(@PathVariable Long id, @Valid @RequestBody ReviewRequest req) {
        User user = securityUtils.getCurrentUser();
        return catalogService.addReview(id, user, req);
    }
}
