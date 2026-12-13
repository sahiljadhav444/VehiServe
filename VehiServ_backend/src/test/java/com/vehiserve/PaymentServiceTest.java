package com.vehiserve;

import com.vehiserve.dto.PaymentDtos.PaymentStatusResponse;
import com.vehiserve.dto.PaymentDtos.VerifyPaymentRequest;
import com.vehiserve.entity.Booking;
import com.vehiserve.entity.User;
import com.vehiserve.exception.ApiException;
import com.vehiserve.repository.BookingRepository;
import com.vehiserve.repository.UserRepository;
import com.vehiserve.service.PaymentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class PaymentServiceTest {

    @Mock
    private BookingRepository bookingRepo;

    @Mock
    private UserRepository userRepo;

    @InjectMocks
    private PaymentService paymentService;

    private final String KEY_ID = "rzp_test_SXuq8RzaOYCpZI";
    private final String KEY_SECRET = "X8TBk0B5lcckP7pLss7PfFGp";

    @BeforeEach
    void setup() {
        ReflectionTestUtils.setField(paymentService, "keyId", KEY_ID);
        ReflectionTestUtils.setField(paymentService, "keySecret", KEY_SECRET);
    }

    private String generateSignature(String orderId, String paymentId, String secret) throws Exception {
        String data = orderId + "|" + paymentId;
        Mac mac = Mac.getInstance("HmacSHA256");
        SecretKeySpec secretKeySpec = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        mac.init(secretKeySpec);
        byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        return HexFormat.of().formatHex(hash);
    }

    @Test
    void testVerifyPayment_Success() throws Exception {
        User user = User.builder().id(1L).email("customer@vehiserve.com").name("Customer").build();
        Booking booking = Booking.builder()
                .id(101L)
                .user(user)
                .basePrice(1499)
                .status("Pending")
                .paymentStatus("pending")
                .build();

        String orderId = "order_O4uF8abc123";
        String paymentId = "pay_P8xY9xyz456";
        String validSignature = generateSignature(orderId, paymentId, KEY_SECRET);

        when(userRepo.findByEmail("customer@vehiserve.com")).thenReturn(Optional.of(user));
        when(bookingRepo.findById(101L)).thenReturn(Optional.of(booking));

        VerifyPaymentRequest req = new VerifyPaymentRequest(
                101L, orderId, paymentId, validSignature, "UPI"
        );

        PaymentStatusResponse res = paymentService.verifyPayment(req, "customer@vehiserve.com");

        assertTrue(res.isSuccess());
        assertEquals("paid", booking.getPaymentStatus());
        // Crucial test requirement: Booking approval status MUST remain Pending!
        assertEquals("Pending", booking.getStatus());
        assertEquals(paymentId, booking.getRazorpayPaymentId());
        assertEquals(orderId, booking.getRazorpayOrderId());
        verify(bookingRepo, times(1)).save(booking);
    }

    @Test
    void testVerifyPayment_InvalidSignature_ThrowsBadRequest() {
        User user = User.builder().id(1L).email("customer@vehiserve.com").build();
        Booking booking = Booking.builder()
                .id(101L)
                .user(user)
                .basePrice(1499)
                .status("Pending")
                .paymentStatus("pending")
                .build();

        when(userRepo.findByEmail("customer@vehiserve.com")).thenReturn(Optional.of(user));
        when(bookingRepo.findById(101L)).thenReturn(Optional.of(booking));

        VerifyPaymentRequest req = new VerifyPaymentRequest(
                101L, "order_fake123", "pay_fake456", "invalid_signature_hex", "UPI"
        );

        ApiException ex = assertThrows(ApiException.class, () ->
                paymentService.verifyPayment(req, "customer@vehiserve.com")
        );

        assertTrue(ex.getMessage().contains("Invalid payment signature") || ex.getMessage().contains("verification failed"));
        assertEquals("pending", booking.getPaymentStatus());
        verify(bookingRepo, never()).save(booking);
    }

    @Test
    void testVerifyPayment_UnauthorizedUser_ThrowsForbidden() {
        User owner = User.builder().id(1L).email("owner@vehiserve.com").build();
        User stranger = User.builder().id(2L).email("stranger@vehiserve.com").build();

        Booking booking = Booking.builder()
                .id(101L)
                .user(owner)
                .basePrice(1499)
                .status("Pending")
                .build();

        when(userRepo.findByEmail("stranger@vehiserve.com")).thenReturn(Optional.of(stranger));
        when(bookingRepo.findById(101L)).thenReturn(Optional.of(booking));

        VerifyPaymentRequest req = new VerifyPaymentRequest(
                101L, "order_123", "pay_456", "some_sig", "UPI"
        );

        ApiException ex = assertThrows(ApiException.class, () ->
                paymentService.verifyPayment(req, "stranger@vehiserve.com")
        );

        assertTrue(ex.getMessage().contains("not authorized"));
    }

    @Test
    void testVerifyPayment_DuplicateCall_IsIdempotent() {
        User user = User.builder().id(1L).email("customer@vehiserve.com").build();
        Booking booking = Booking.builder()
                .id(101L)
                .user(user)
                .basePrice(1499)
                .status("Accepted")
                .paymentStatus("paid")
                .paymentMethod("UPI")
                .razorpayPaymentId("pay_already_saved")
                .totalAmount(1769)
                .build();

        when(userRepo.findByEmail("customer@vehiserve.com")).thenReturn(Optional.of(user));
        when(bookingRepo.findById(101L)).thenReturn(Optional.of(booking));

        VerifyPaymentRequest req = new VerifyPaymentRequest(
                101L, "order_123", "pay_already_saved", "sig", "UPI"
        );

        PaymentStatusResponse res = paymentService.verifyPayment(req, "customer@vehiserve.com");

        assertTrue(res.isSuccess());
        assertEquals("paid", res.getPaymentStatus());
        assertEquals(1769, res.getTotalAmount());
        // No duplicate save needed if already paid
        verify(bookingRepo, never()).save(booking);
    }
}
