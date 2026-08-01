package com.hospital.management.hospitalbackend.service;

import com.hospital.management.hospitalbackend.exception.BusinessException;



import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;


import lombok.Data;

@Service
@Data
public class RazorPayService {
    
    @Value("${razorpay.key.secret}")
    private String keySecret;

    private final RazorpayClient razorpayClient;

    public String createOrder(Double amount, String currency, int billId){
        try {
            int amountInPaise = (int) (amount * 100);
            if (amountInPaise < 100) {
                throw new BusinessException("Amount must be at least 1 INR");
            }

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", amountInPaise); 
            orderRequest.put("currency", currency);
            orderRequest.put("receipt", "bill_" + billId);
    
            Order order = razorpayClient.orders.create(orderRequest);
            return order.get("id");
        } catch (Exception e) {
            throw new BusinessException("Error creating order: " + e.getMessage());
        }
    }

    public boolean verifyPaymentSignature(String orderId, String paymentId, String signature) {
        try {
            String payload = orderId + "|" + paymentId;
            
            javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
            javax.crypto.spec.SecretKeySpec secretKeySpec = new javax.crypto.spec.SecretKeySpec(keySecret.getBytes(), "HmacSHA256");
            mac.init(secretKeySpec);
            byte[] hash = mac.doFinal(payload.getBytes());
            
            StringBuilder result = new StringBuilder();
            for (byte b : hash) { 
                result.append(String.format("%02x", b));
            }
            String computedSignature = result.toString();

            return computedSignature.equals(signature);
        } catch (Exception e) {
            throw new BusinessException("Error verifying payment signature: " + e.getMessage());
        }
    }
}
