package com.freshcuts.service;

import com.freshcuts.dto.CartDto.*;
import com.freshcuts.entity.CartItem;
import com.freshcuts.entity.Product;
import com.freshcuts.entity.User;
import com.freshcuts.exception.ApiException;
import com.freshcuts.repository.CartItemRepository;
import com.freshcuts.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CartService {

    private static final BigDecimal FREE_DELIVERY_THRESHOLD = new BigDecimal("499.00");
    private static final BigDecimal STANDARD_DELIVERY_FEE = new BigDecimal("39.00");
    private static final BigDecimal COLD_CHAIN_PACKAGING_FEE = new BigDecimal("10.00");

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;

    public CartService(CartItemRepository cartItemRepository, ProductRepository productRepository) {
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
    }

    public CartSummaryDto getCart(User user) {
        List<CartItem> entities = cartItemRepository.findByUserIdOrderByUpdatedAtDesc(user.getId());
        return buildSummary(entities);
    }

    @Transactional
    public CartSummaryDto updateCartItem(User user, CartUpdateRequest req) {
        Product product = productRepository.findById(req.productId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        if (!product.isActive()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Product is currently unavailable");
        }

        CartItem existing = cartItemRepository.findByUserIdAndProductId(user.getId(), product.getId()).orElse(null);

        if (req.quantity() <= 0) {
            if (existing != null) {
                cartItemRepository.delete(existing);
            }
        } else {
            int qty = Math.min(req.quantity(), Math.max(product.getStockQuantity(), 1));
            if (product.getStockQuantity() <= 0) {
                throw new ApiException(HttpStatus.BAD_REQUEST, product.getName() + " is out of stock");
            }
            if (existing == null) {
                existing = new CartItem();
                existing.setUser(user);
                existing.setProduct(product);
            }
            existing.setQuantity(qty);
            cartItemRepository.save(existing);
        }
        return getCart(user);
    }

    @Transactional
    public CartSummaryDto syncGuestCart(User user, CartSyncRequest req) {
        for (CartUpdateRequest item : req.items()) {
            if (item.quantity() > 0) {
                Product product = productRepository.findById(item.productId()).orElse(null);
                if (product == null || !product.isActive() || product.getStockQuantity() <= 0) {
                    continue;
                }
                CartItem existing = cartItemRepository.findByUserIdAndProductId(user.getId(), product.getId()).orElse(null);
                int targetQty = existing != null
                        ? Math.max(existing.getQuantity(), item.quantity())
                        : item.quantity();
                targetQty = Math.min(targetQty, product.getStockQuantity());
                if (existing == null) {
                    existing = new CartItem();
                    existing.setUser(user);
                    existing.setProduct(product);
                }
                existing.setQuantity(targetQty);
                cartItemRepository.save(existing);
            }
        }
        return getCart(user);
    }

    @Transactional
    public CartSummaryDto clearCart(User user) {
        cartItemRepository.deleteByUserId(user.getId());
        return getCart(user);
    }

    private CartSummaryDto buildSummary(List<CartItem> entities) {
        List<CartItemDto> items = entities.stream().map(ci -> {
            Product p = ci.getProduct();
            BigDecimal lineTotal = p.getSellingPrice().multiply(BigDecimal.valueOf(ci.getQuantity()));
            return new CartItemDto(
                    ci.getId(),
                    p.getId(),
                    p.getName(),
                    p.getSlug(),
                    p.getCategory().getName(),
                    p.getImageUrl(),
                    p.getWeightLabel(),
                    p.getPiecesCount(),
                    p.getServesCount(),
                    p.getMrp(),
                    p.getSellingPrice(),
                    p.getDiscountPercent(),
                    ci.getQuantity(),
                    lineTotal,
                    p.getStockQuantity(),
                    p.isExpressDelivery(),
                    p.getDeliverySlotLabel()
            );
        }).toList();

        int totalItems = entities.stream().mapToInt(CartItem::getQuantity).sum();
        BigDecimal subtotalMrp = entities.stream()
                .map(ci -> ci.getProduct().getMrp().multiply(BigDecimal.valueOf(ci.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal subtotalSelling = items.stream()
                .map(CartItemDto::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal savings = subtotalMrp.subtract(subtotalSelling).max(BigDecimal.ZERO);

        BigDecimal deliveryFee = subtotalSelling.compareTo(BigDecimal.ZERO) == 0 || subtotalSelling.compareTo(FREE_DELIVERY_THRESHOLD) >= 0
                ? BigDecimal.ZERO
                : STANDARD_DELIVERY_FEE;
        BigDecimal packagingFee = subtotalSelling.compareTo(BigDecimal.ZERO) == 0
                ? BigDecimal.ZERO
                : COLD_CHAIN_PACKAGING_FEE;
        BigDecimal amountForFree = subtotalSelling.compareTo(FREE_DELIVERY_THRESHOLD) >= 0
                ? BigDecimal.ZERO
                : FREE_DELIVERY_THRESHOLD.subtract(subtotalSelling);
        BigDecimal grandTotal = subtotalSelling.add(deliveryFee).add(packagingFee);

        return new CartSummaryDto(
                items, totalItems, subtotalMrp, savings, subtotalSelling,
                deliveryFee, packagingFee, FREE_DELIVERY_THRESHOLD, amountForFree, grandTotal
        );
    }
}
