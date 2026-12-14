package com.spooksandclay.backend.order;

import com.spooksandclay.backend.error.InsufficientStockException;
import com.spooksandclay.backend.error.ProductNotFoundException;
import com.spooksandclay.backend.error.UserNotFoundException;
import com.spooksandclay.backend.error.InvalidStatusTransitionException;
import com.spooksandclay.backend.product.Product;
import com.spooksandclay.backend.product.ProductRepository;
import com.spooksandclay.backend.user.User;
import com.spooksandclay.backend.user.UserRepository;
import com.spooksandclay.backend.product.ProductImage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;


import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.lenient;

@ExtendWith(MockitoExtension.class)
public class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ProductRepository productRepository;

    private User user;

    @InjectMocks
    private OrderService orderService;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(1L);
        user.setName("Bingu");
        user.setEmail("bingu@example.com");
        lenient().when(userRepository.findById(1L)).thenReturn(Optional.of(user));
    }

    private Product product(Long id, String price, boolean onSale, Integer discount) {
        Product p = new Product();
        p.setId(id);
        p.setName("Spook " + id);
        p.setPrice(new BigDecimal(price));
        p.setOnSale(onSale);
        p.setDiscountPercent(discount);
        p.setActive(true);
        p.setStockCount(5);
        return p;
    }

    private CreateOrderRequest request(OrderItemRequest... items) {
        return new CreateOrderRequest(
                List.of(items),
                "Bingu", "Street 1", "Arad", null, "310130", "Romania", "0777777777",
                "bl. A2, ap. 14", "   "
        );
    }

    @Test
    void totalIsSumOfDiscountedLines() {
        Product discounted = product(10L, "79.99", true, 15);
        Product regular = product(20L, "50.00", false, null);
        when(productRepository.findById(10L)).thenReturn(Optional.of(discounted));
        when(productRepository.findById(20L)).thenReturn(Optional.of(regular));
        when(productRepository.decrementStock(anyLong(), anyInt())).thenReturn(1);
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> {
            Order o = invocation.getArgument(0);
            o.setCreatedAt(Instant.now());
            return o;
        });

        ProductImage image = new ProductImage();
        image.setSrc("https://res.cloudinary.com/demo/spook10.jpg");
        discounted.setImages(List.of(image));

        OrderDto dto = orderService.create(
                request(new OrderItemRequest(10L, 1), new OrderItemRequest(20L, 2)), 1L);
        assertThat(dto.total()).isEqualTo("167.99");
        assertThat(dto.currency()).isEqualTo("RON");
        assertThat(dto.status()).isEqualTo(OrderStatus.PENDING);
        assertThat(dto.items()).extracting(OrderItemDto::price).containsExactly("67.99", "50.00");
        assertThat(dto.customerName()).isEqualTo("Bingu");
        assertThat(dto.customerEmail()).isEqualTo("bingu@example.com");
        assertThat(dto.shipping().city()).isEqualTo("Arad");
        assertThat(dto.shipping().postalCode()).isEqualTo("310130");
        assertThat(dto.shipping().phone()).isEqualTo("0777777777");
        assertThat(dto.shipping().addressLine2()).isEqualTo("bl. A2, ap. 14");
        assertThat(dto.customerNote()).isNull();
        assertThat(dto.items()).extracting(OrderItemDto::productName).containsExactly("Spook 10", "Spook 20");
        assertThat(dto.items()).extracting(OrderItemDto::imageSrc).containsExactly("https://res.cloudinary.com/demo/spook10.jpg", null);
    }

    @Test
    void throwsAndDoesNotSaveWhenStockRunsOut() {
        Product p = product(10L, "79.99", false, null);
        when(productRepository.findById(10L)).thenReturn(Optional.of(p));
        when(productRepository.decrementStock(10L, 1)).thenReturn(0);

        assertThatThrownBy(() -> orderService.create(request(new OrderItemRequest(10L,1)), 1L)).isInstanceOf(InsufficientStockException.class);
        verify(orderRepository, never()).save(any());
    }

    @Test
    void throwsAndDoesNotTouchStockWhenProductIsNotActive() {
        Product p = product(10L, "79.99", false, null);
        p.setActive(false);
        when(productRepository.findById(10L)).thenReturn(Optional.of(p));

        assertThatThrownBy(() -> orderService.create(request(new OrderItemRequest(10L, 1)), 1L)).isInstanceOf(ProductNotFoundException.class);
        verify(productRepository, never()).decrementStock(anyLong(), anyInt());
        verify(orderRepository, never()).save(any());
    }

    @Test
    void throwsWhenUserNotFound() {
        assertThatThrownBy(() -> orderService.create(request(new OrderItemRequest(10L,1)), 99L)).isInstanceOf(UserNotFoundException.class);
        verify(productRepository, never()).decrementStock(anyLong(), anyInt());
        verify(orderRepository, never()).save(any());
    }

    @Test
    void throwsWhenProductNotFound() {
        assertThatThrownBy(() -> orderService.create(request(new OrderItemRequest(99L, 1)), 1L)).isInstanceOf(ProductNotFoundException.class);
        verify(productRepository, never()).decrementStock(anyLong(), anyInt());
        verify(orderRepository, never()).save(any());
    }


    private OrderItem item(Order order, Product product, int quantity) {
        OrderItem item = new OrderItem();
        item.setOrder(order);
        item.setProduct(product);
        item.setQuantity(quantity);
        item.setUnitPrice(product.getPrice());
        item.setProductName(product.getName());
        return item;
    }

    private Order existingOrder(OrderStatus status) {
        Order order = new Order();
        order.setId(7L);
        order.setUser(user);
        order.setStatus(status);
        order.setTotalAmount(new BigDecimal("150.00"));
        order.setCurrency("RON");
        order.setCreatedAt(Instant.now());
        order.getItems().add(item(order, product(10L, "50.00", false, null), 1));
        order.getItems().add(item(order, product(20L, "50.00", false, null), 2));
        when(orderRepository.findById(7L)).thenReturn(Optional.of(order));
        lenient().when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));
        return order;
    }

    @Test
    void cancellingRestoresStockForEveryItem() {
        existingOrder(OrderStatus.PENDING);

        OrderDto dto = orderService.updateStatus(7L, new UpdateOrderStatusRequest(OrderStatus.CANCELLED, null, null));

        assertThat(dto.status()).isEqualTo(OrderStatus.CANCELLED);
        verify(productRepository).incrementStock(10L, 1);
        verify(productRepository).incrementStock(20L, 2);
    }

    @Test
    void shippingStoresCarrierTrackingNumberAndDate() {
        existingOrder(OrderStatus.PAID);

        OrderDto dto = orderService.updateStatus(7L, new UpdateOrderStatusRequest(OrderStatus.SHIPPED, "  Sameday ", "SD123"));

        assertThat(dto.status()).isEqualTo(OrderStatus.SHIPPED);
        assertThat(dto.carrier()).isEqualTo("Sameday");
        assertThat(dto.trackingNumber()).isEqualTo("SD123");
        assertThat(dto.shippedAt()).isNotNull();
        assertThat(dto.deliveredAt()).isNull();
        verify(productRepository, never()).incrementStock(anyLong(), anyInt());
    }

    @Test
    void deliveringStoresTheDate() {
        existingOrder(OrderStatus.SHIPPED);

        OrderDto dto = orderService.updateStatus(7L, new UpdateOrderStatusRequest(OrderStatus.DELIVERED, null, null));

        assertThat(dto.status()).isEqualTo(OrderStatus.DELIVERED);
        assertThat(dto.deliveredAt()).isNotNull();
    }

    @Test
    void rejectsAnIllegalTransitionAndChangesNothing() {
        Order order = existingOrder(OrderStatus.DELIVERED);

        assertThatThrownBy(() -> orderService.updateStatus(7L, new UpdateOrderStatusRequest(OrderStatus.PENDING, null, null)))
                .isInstanceOf(InvalidStatusTransitionException.class);
        assertThat(order.getStatus()).isEqualTo(OrderStatus.DELIVERED);
        verify(orderRepository, never()).save(any());
    }

    @Test
    void cancellingTwiceDoesNotRestoreStockTwice() {
        existingOrder(OrderStatus.CANCELLED);

        assertThatThrownBy(() -> orderService.updateStatus(7L, new UpdateOrderStatusRequest(OrderStatus.CANCELLED, null, null)))
                .isInstanceOf(InvalidStatusTransitionException.class);
        verify(productRepository, never()).incrementStock(anyLong(), anyInt());
    }


}
