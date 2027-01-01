package com.freshcuts.service;

import com.freshcuts.dto.CartDto.CouponCheckResponse;
import com.freshcuts.dto.OrderDto.*;
import com.freshcuts.entity.*;
import com.freshcuts.entity.enums.OrderStatus;
import com.freshcuts.entity.enums.PaymentMethod;
import com.freshcuts.entity.enums.PaymentStatus;
import com.freshcuts.exception.ApiException;
import com.freshcuts.repository.CartItemRepository;
import com.freshcuts.repository.OrderRepository;
import com.freshcuts.repository.ProductRepository;
import com.freshcuts.repository.UserAddressRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class OrderService {

    private static final BigDecimal FREE_DELIVERY_THRESHOLD = new BigDecimal("499.00");
    private static final BigDecimal STANDARD_DELIVERY_FEE = new BigDecimal("39.00");
    private static final BigDecimal PACKAGING_FEE = new BigDecimal("10.00");

    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserAddressRepository addressRepository;
    private final ZoneAndCouponService zoneAndCouponService;

    public OrderService(
            OrderRepository orderRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            UserAddressRepository addressRepository,
            ZoneAndCouponService zoneAndCouponService) {
        this.orderRepository = orderRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.addressRepository = addressRepository;
        this.zoneAndCouponService = zoneAndCouponService;
    }

    @Transactional
    public OrderResponse placeOrder(User user, PlaceOrderRequest req) {
        List<CartItem> cartItems = cartItemRepository.findByUserIdOrderByUpdatedAtDesc(user.getId());
        if (cartItems.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Your cart is empty");
        }

        String name;
        String phone;
        String fullAddr;
        String city;
        String pincode;

        if (req.addressId() != null) {
            UserAddress addr = addressRepository.findByIdAndUserId(req.addressId(), user.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Selected address not found"));
            name = addr.getRecipientName();
            phone = addr.getPhone();
            fullAddr = addr.getAddressLine1()
                    + (addr.getAddressLine2() != null && !addr.getAddressLine2().isBlank() ? ", " + addr.getAddressLine2() : "")
                    + (addr.getLandmark() != null && !addr.getLandmark().isBlank() ? " (Near " + addr.getLandmark() + ")" : "");
            city = addr.getCity();
            pincode = addr.getPincode();
        } else {
            if (isBlank(req.shippingName()) || isBlank(req.shippingPhone())
                    || isBlank(req.shippingAddress()) || isBlank(req.shippingCity()) || isBlank(req.shippingPincode())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Complete shipping address details are required");
            }
            name = req.shippingName().trim();
            phone = req.shippingPhone().trim();
            fullAddr = req.shippingAddress().trim();
            city = req.shippingCity().trim();
            pincode = req.shippingPincode().trim();
        }

        BigDecimal subtotalMrp = BigDecimal.ZERO;
        BigDecimal subtotalSelling = BigDecimal.ZERO;

        Order order = new Order();
        order.setOrderNumber(generateOrderNumber());
        order.setUser(user);
        order.setStatus(OrderStatus.CONFIRMED);
        order.setPaymentMethod(req.paymentMethod());
        order.setPaymentStatus(req.paymentMethod() == PaymentMethod.COD ? PaymentStatus.PENDING : PaymentStatus.PAID);
        order.setDeliverySlot(req.deliverySlot().trim());
        order.setDeliveryEtaLabel(req.deliverySlot().contains("Express") ? "Arriving chilled in 30 mins" : req.deliverySlot());
        order.setShippingName(name);
        order.setShippingPhone(phone);
        order.setShippingAddress(fullAddr);
        order.setShippingCity(city);
        order.setShippingPincode(pincode);
        order.setNotes(req.notes());

        for (CartItem ci : cartItems) {
            Product product = ci.getProduct();
            if (!product.isActive() || product.getStockQuantity() < ci.getQuantity()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Insufficient stock for " + product.getName());
            }
            product.setStockQuantity(product.getStockQuantity() - ci.getQuantity());
            productRepository.save(product);

            BigDecimal lineMrp = product.getMrp().multiply(BigDecimal.valueOf(ci.getQuantity()));
            BigDecimal lineSelling = product.getSellingPrice().multiply(BigDecimal.valueOf(ci.getQuantity()));
            subtotalMrp = subtotalMrp.add(lineMrp);
            subtotalSelling = subtotalSelling.add(lineSelling);

            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setProductId(product.getId());
            oi.setProductName(product.getName());
            oi.setProductImageUrl(product.getImageUrl());
            oi.setWeightLabel(product.getWeightLabel());
            oi.setPiecesCount(product.getPiecesCount());
            oi.setUnitMrp(product.getMrp());
            oi.setUnitPrice(product.getSellingPrice());
            oi.setQuantity(ci.getQuantity());
            oi.setLineTotal(lineSelling);
            order.getItems().add(oi);
        }

        BigDecimal couponDiscount = BigDecimal.ZERO;
        if (req.couponCode() != null && !req.couponCode().isBlank()) {
            CouponCheckResponse couponRes = zoneAndCouponService.validateCoupon(req.couponCode(), subtotalSelling);
            if (!couponRes.valid()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, couponRes.message());
            }
            order.setCouponCode(couponRes.code());
            couponDiscount = couponRes.discountAmount();
        }

        BigDecimal deliveryFee = subtotalSelling.compareTo(FREE_DELIVERY_THRESHOLD) >= 0
                ? BigDecimal.ZERO : STANDARD_DELIVERY_FEE;
        BigDecimal totalAmount = subtotalSelling.subtract(couponDiscount).max(BigDecimal.ZERO)
                .add(deliveryFee).add(PACKAGING_FEE);

        order.setSubtotalMrp(subtotalMrp);
        order.setItemSavings(subtotalMrp.subtract(subtotalSelling).max(BigDecimal.ZERO));
        order.setCouponDiscount(couponDiscount);
        order.setDeliveryFee(deliveryFee);
        order.setPackagingFee(PACKAGING_FEE);
        order.setTotalAmount(totalAmount);

        Order saved = orderRepository.save(order);
        cartItemRepository.deleteByUserId(user.getId());
        return toResponse(saved);
    }

    public List<OrderResponse> getUserOrders(User user) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    public OrderResponse getUserOrder(User user, String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
        if (!order.getUser().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied");
        }
        return toResponse(order);
    }

    @Transactional
    public OrderResponse cancelOrder(User user, String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
        if (!order.getUser().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied");
        }
        if (order.getStatus() == OrderStatus.OUT_FOR_DELIVERY || order.getStatus() == OrderStatus.DELIVERED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Order cannot be cancelled at this stage");
        }
        order.setStatus(OrderStatus.CANCELLED);
        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            order.setPaymentStatus(PaymentStatus.REFUNDED);
        }
        return toResponse(orderRepository.save(order));
    }

    public List<OrderResponse> getAllOrdersAdmin() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public OrderResponse updateOrderStatusAdmin(Long orderId, OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
        order.setStatus(status);
        if (status == OrderStatus.DELIVERED && order.getPaymentMethod() == PaymentMethod.COD) {
            order.setPaymentStatus(PaymentStatus.PAID);
        }
        return toResponse(orderRepository.save(order));
    }

    private String generateOrderNumber() {
        String datePart = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyMMdd"));
        int rand = ThreadLocalRandom.current().nextInt(1000, 9999);
        return "FC-" + datePart + "-" + rand;
    }

    private boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private OrderResponse toResponse(Order o) {
        List<OrderItemDto> items = o.getItems().stream()
                .map(i -> new OrderItemDto(
                        i.getId(), i.getProductId(), i.getProductName(), i.getProductImageUrl(),
                        i.getWeightLabel(), i.getPiecesCount(), i.getUnitMrp(), i.getUnitPrice(),
                        i.getQuantity(), i.getLineTotal()
                )).toList();

        return new OrderResponse(
                o.getId(), o.getOrderNumber(), o.getStatus(), o.getPaymentMethod(), o.getPaymentStatus(),
                o.getDeliverySlot(), o.getDeliveryEtaLabel(), o.getShippingName(), o.getShippingPhone(),
                o.getShippingAddress(), o.getShippingCity(), o.getShippingPincode(), o.getCouponCode(),
                o.getSubtotalMrp(), o.getItemSavings(), o.getCouponDiscount(), o.getDeliveryFee(),
                o.getPackagingFee(), o.getTotalAmount(), o.getNotes(), items, o.getCreatedAt(), o.getUpdatedAt()
        );
    }
}
