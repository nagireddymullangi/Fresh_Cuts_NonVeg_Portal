package com.freshcuts;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class FreshCutsEndToEndTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void catalogZonesAndCouponsAreSeeded() throws Exception {
        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(21)))
                .andExpect(jsonPath("$[0].slug", is("chicken")))
                .andExpect(jsonPath("$[0].subcategories", hasSize(greaterThanOrEqualTo(3))));

        mockMvc.perform(get("/api/zones/search").param("q", "Hyderabad"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$[0].city", is("Hyderabad")));

        mockMvc.perform(get("/api/products")
                        .param("category", "fish-seafood")
                        .param("boneType", "DEVEINED"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].slug", is("white-prawns-deveined")))
                .andExpect(jsonPath("$[0].netWeightGrams", is(250)))
                .andExpect(jsonPath("$[0].grossWeightGrams", is(520)));

        mockMvc.perform(get("/api/products").param("search", "seekh"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(2))));

        mockMvc.perform(get("/api/zones/check/560001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.serviceable", is(true)))
                .andExpect(jsonPath("$.city", is("Bengaluru")));

        mockMvc.perform(get("/api/coupons/validate")
                        .param("code", "FIRSTMEAT")
                        .param("subtotal", "500"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valid", is(true)))
                .andExpect(jsonPath("$.discountAmount", is(100.0)));
    }

    @Test
    void fullCustomerCheckoutReviewAndAdminFlow() throws Exception {
        // 1. Login as seeded customer
        MvcResult loginRes = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"aarav@freshcuts.in\",\"password\":\"Fresh@123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", notNullValue()))
                .andReturn();
        String customerToken = objectMapper.readTree(loginRes.getResponse().getContentAsString()).get("token").asText();

        // 2. Fetch first product ID
        MvcResult prodRes = mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andReturn();
        long productId = objectMapper.readTree(prodRes.getResponse().getContentAsString()).get(0).get("id").asLong();

        // 3. Sync guest cart & verify cart summary
        mockMvc.perform(post("/api/cart/sync")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"productId\":" + productId + ",\"quantity\":2}]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems", is(2)));

        // 4. Post a product review
        mockMvc.perform(post("/api/products/" + productId + "/reviews")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"rating\":5,\"title\":\"Super fresh\",\"comment\":\"Delivered chilled in 25 mins.\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.authorName", is("Aarav Sharma")));

        // 5. Get default address
        MvcResult addrRes = mockMvc.perform(get("/api/addresses")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andReturn();
        long addressId = objectMapper.readTree(addrRes.getResponse().getContentAsString()).get(0).get("id").asLong();

        // 6. Place order
        MvcResult orderRes = mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"addressId\":" + addressId + ",\"deliverySlot\":\"Express in 30 mins\",\"paymentMethod\":\"UPI\",\"couponCode\":\"FIRSTMEAT\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("CONFIRMED")))
                .andExpect(jsonPath("$.items", hasSize(1)))
                .andReturn();
        JsonNode orderNode = objectMapper.readTree(orderRes.getResponse().getContentAsString());
        long orderId = orderNode.get("id").asLong();

        // 7. Verify cart cleared
        mockMvc.perform(get("/api/cart")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems", is(0)));

        // 8. Admin updates order status
        MvcResult adminLogin = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"admin@freshcuts.in\",\"password\":\"Admin@123\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String adminToken = objectMapper.readTree(adminLogin.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(patch("/api/admin/orders/" + orderId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CHILLED_DISPATCH\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("CHILLED_DISPATCH")));
    }
}
