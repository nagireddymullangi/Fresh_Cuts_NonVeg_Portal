package com.freshcuts.controller;

import com.freshcuts.dto.CatalogDto.*;
import com.freshcuts.dto.OrderDto.OrderResponse;
import com.freshcuts.dto.OrderDto.OrderStatusUpdateRequest;
import com.freshcuts.service.CatalogService;
import com.freshcuts.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final CatalogService catalogService;
    private final OrderService orderService;

    public AdminController(CatalogService catalogService, OrderService orderService) {
        this.catalogService = catalogService;
        this.orderService = orderService;
    }

    @GetMapping("/categories")
    public List<CategoryDto> allCategories() {
        return catalogService.listCategories(true);
    }

    @PostMapping("/categories")
    public CategoryDto createCategory(@Valid @RequestBody CategoryRequest req) {
        return catalogService.upsertCategory(null, req);
    }

    @PutMapping("/categories/{id}")
    public CategoryDto updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryRequest req) {
        return catalogService.upsertCategory(id, req);
    }

    @GetMapping("/products")
    public List<ProductDto> allProducts() {
        return catalogService.searchProducts(null, null, null, null, null, null, null, null, null, null, "popular", true);
    }

    @PostMapping("/products")
    public ProductDto createProduct(@Valid @RequestBody ProductRequest req) {
        return catalogService.upsertProduct(null, req);
    }

    @PutMapping("/products/{id}")
    public ProductDto updateProduct(@PathVariable Long id, @Valid @RequestBody ProductRequest req) {
        return catalogService.upsertProduct(id, req);
    }

    @GetMapping("/orders")
    public List<OrderResponse> allOrders() {
        return orderService.getAllOrdersAdmin();
    }

    @PatchMapping("/orders/{id}/status")
    public OrderResponse updateOrderStatus(@PathVariable Long id, @Valid @RequestBody OrderStatusUpdateRequest req) {
        return orderService.updateOrderStatusAdmin(id, req.status());
    }
}
