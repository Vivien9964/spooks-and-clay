
package com.spooksandclay.backend.order;

import com.spooksandclay.backend.user.User;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import static jakarta.persistence.GenerationType.IDENTITY;

@Entity
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = true)
    private User user;
    private String recipientName;
    private String street;
    private String addressLine2;
    private String city;
    private String region;
    private String postalCode;
    private String country;
    private String phone;
    private String guestEmail;
    @Column(length = 1000)
    private String customerNote;

    @Enumerated(EnumType.STRING)
    private OrderStatus status;

    @Column(precision = 10, scale = 2, nullable = false)
    private BigDecimal totalAmount;

    @Column(length = 3)
    private String currency;

    @CreationTimestamp
    private Instant createdAt;

    @Column(length = 100)
    private String carrier;

    @Column(length = 100)
    private String trackingNumber;

    private Instant shippedAt;

    private Instant deliveredAt;

    @Version
    private Long version;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
    private List<OrderItem> items = new ArrayList<>();

    public Order() {}

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }
    public String getRecipientName() { return recipientName; }

    public String getStreet() { return street; }

    public String getAddressLine2() { return addressLine2; }

    public String getCity() { return city; }

    public String getRegion() { return region; }

    public String getPostalCode() { return postalCode; }

    public String getCountry() { return country; }

    public String getPhone() { return phone; }

    public String getGuestEmail() { return guestEmail; }

    public String getCustomerNote() { return customerNote; }

    public OrderStatus getStatus() {
        return status;
    }

    public BigDecimal getTotalAmount() { return totalAmount; }

    public String getCurrency() { return currency; }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public String getCarrier() { return carrier; }

    public String getTrackingNumber() { return trackingNumber; }

    public Instant getShippedAt() { return shippedAt; }

    public Instant getDeliveredAt() { return deliveredAt; }

    public List<OrderItem> getItems() {
        return items;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public void setRecipientName(String recipientName) { this.recipientName = recipientName; }

    public void setStreet(String street) { this.street = street; }

    public void setAddressLine2(String addressLine2) { this.addressLine2 = addressLine2; }

    public void setCity(String city) { this.city = city; }

    public void setRegion(String region) { this.region = region; }

    public void setPostalCode(String postalCode) { this.postalCode = postalCode; }

    public void setCountry(String country) { this.country = country; }

    public void setPhone(String phone) { this.phone = phone; }

    public void setGuestEmail(String guestEmail) { this.guestEmail = guestEmail; }

    public void setCustomerNote(String customerNote) { this.customerNote = customerNote; }

    public void setStatus(OrderStatus status) {
        this.status = status;
    }

    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public void setCurrency(String currency) { this.currency = currency; }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public void setCarrier(String carrier) { this.carrier = carrier; }

    public void setTrackingNumber(String trackingNumber) { this.trackingNumber = trackingNumber; }

    public void setShippedAt(Instant shippedAt) { this.shippedAt = shippedAt; }

    public void setDeliveredAt(Instant deliveredAt) { this.deliveredAt = deliveredAt; }

    public void setItems(List<OrderItem> items) {
        this.items = items;
    }
}
