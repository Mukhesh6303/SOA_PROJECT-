package com.klu.microservices.bill.controller;

import com.klu.microservices.bill.dto.InvoiceRequest;
import com.klu.microservices.bill.dto.InvoiceResponse;
import com.klu.microservices.bill.service.BillingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/billing")
public class BillingController {

    @Autowired
    private BillingService billingService;

    @GetMapping
    public String getBilling() {
        return "Welcome to Billing Service – View and manage your service invoices.";
    }

    @PostMapping("/invoices")
    public ResponseEntity<?> createInvoice(@RequestBody InvoiceRequest request) {
        try {
            InvoiceResponse response = billingService.generateInvoice(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Validation Error", "message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Invoice Creation Failed", "message", e.getMessage()));
        }
    }

    @GetMapping("/invoices")
    public ResponseEntity<?> getAllInvoices(
            @RequestHeader(value = "X-User-Role", required = false) String userRole) {
        try {
            List<InvoiceResponse> invoices = billingService.getAllInvoices();
            return ResponseEntity.ok(invoices);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve invoices", "message", e.getMessage()));
        }
    }

    @GetMapping("/invoices/my")
    public ResponseEntity<?> getMyInvoices(
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Unauthorized", "message", "Missing user credentials"));
        }
        try {
            List<InvoiceResponse> invoices = billingService.getInvoicesForCustomer(userId);
            return ResponseEntity.ok(invoices);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve customer invoices", "message", e.getMessage()));
        }
    }

    @GetMapping("/invoices/customer/{customerId}")
    public ResponseEntity<?> getInvoicesByCustomer(@PathVariable Long customerId) {
        try {
            List<InvoiceResponse> invoices = billingService.getInvoicesForCustomer(customerId);
            return ResponseEntity.ok(invoices);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve customer invoices", "message", e.getMessage()));
        }
    }

    @GetMapping("/invoices/{id}")
    public ResponseEntity<?> getInvoiceById(@PathVariable Long id) {
        try {
            InvoiceResponse invoice = billingService.getInvoiceById(id);
            return ResponseEntity.ok(invoice);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Not Found", "message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve invoice", "message", e.getMessage()));
        }
    }

    @GetMapping("/invoices/booking/{bookingId}")
    public ResponseEntity<?> getInvoiceByBookingId(@PathVariable Long bookingId) {
        try {
            InvoiceResponse invoice = billingService.getInvoiceByBookingId(bookingId);
            return ResponseEntity.ok(invoice);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Not Found", "message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve invoice", "message", e.getMessage()));
        }
    }

    @PutMapping("/invoices/{id}/pay")
    public ResponseEntity<?> payInvoice(@PathVariable Long id) {
        try {
            InvoiceResponse invoice = billingService.payInvoice(id);
            return ResponseEntity.ok(invoice);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Not Found", "message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Payment Failed", "message", e.getMessage()));
        }
    }
}
