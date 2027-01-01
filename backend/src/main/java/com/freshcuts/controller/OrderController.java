package com.freshcuts.controller;

import com.freshcuts.dto.OrderDto.OrderResponse;
import com.freshcuts.dto.OrderDto.PlaceOrderRequest;
import com.freshcuts.entity.User;
import com.freshcuts.security.SecurityUtils;
import com.freshcuts.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final SecurityUtils securityUtils;

    public OrderController(OrderService orderService, SecurityUtils securityUtils) {
        this.orderService = orderService;
        this.securityUtils = securityUtils;
    }

    @PostMapping
    public OrderResponse placeOrder(@Valid @RequestBody PlaceOrderRequest req) {
        User user = securityUtils.getCurrentUser();
        return orderService.placeOrder(user, req);
    }

    @GetMapping
    public List<OrderResponse> listOrders() {
        User user = securityUtils.getCurrentUser();
        return orderService.getUserOrders(user);
    }

    @GetMapping("/{orderNumber}")
    public OrderResponse getOrder(@PathVariable String orderNumber) {
        User user = securityUtils.getCurrentUser();
        return orderService.getUserOrder(user, orderNumber);
    }

    @PostMapping("/{orderNumber}/cancel")
    public OrderResponse cancelOrder(@PathVariable String orderNumber) {
        User user = securityUtils.getCurrentUser();
        return orderService.cancelOrder(user, orderNumber);
    }
}
