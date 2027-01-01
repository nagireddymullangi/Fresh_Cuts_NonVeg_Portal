package com.freshcuts.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "serviceable_zones")
public class ServiceableZone {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 10)
    private String pincode;

    @Column(nullable = false, length = 80)
    private String city;

    @Column(nullable = false, length = 120)
    private String areaName;

    @Column(nullable = false)
    private Integer expressEtaMinutes = 30;

    @Column(nullable = false)
    private boolean expressAvailable = true;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal minFreeDeliveryAmount = new BigDecimal("499.00");

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal deliveryFee = new BigDecimal("39.00");

    @Column(nullable = false)
    private boolean active = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPincode() { return pincode; }
    public void setPincode(String pincode) { this.pincode = pincode; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getAreaName() { return areaName; }
    public void setAreaName(String areaName) { this.areaName = areaName; }
    public Integer getExpressEtaMinutes() { return expressEtaMinutes; }
    public void setExpressEtaMinutes(Integer expressEtaMinutes) { this.expressEtaMinutes = expressEtaMinutes; }
    public boolean isExpressAvailable() { return expressAvailable; }
    public void setExpressAvailable(boolean expressAvailable) { this.expressAvailable = expressAvailable; }
    public BigDecimal getMinFreeDeliveryAmount() { return minFreeDeliveryAmount; }
    public void setMinFreeDeliveryAmount(BigDecimal minFreeDeliveryAmount) { this.minFreeDeliveryAmount = minFreeDeliveryAmount; }
    public BigDecimal getDeliveryFee() { return deliveryFee; }
    public void setDeliveryFee(BigDecimal deliveryFee) { this.deliveryFee = deliveryFee; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
