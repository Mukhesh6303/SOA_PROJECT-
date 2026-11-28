package com.klu.microservices.bill.service;

import com.klu.microservices.bill.dto.InvoiceRequest;
import com.klu.microservices.bill.dto.InvoiceResponse;
import com.klu.microservices.bill.entity.Invoice;
import com.klu.microservices.bill.entity.enums.PaymentStatus;
import com.klu.microservices.bill.repository.InvoiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class BillingService {

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Transactional
    public InvoiceResponse generateInvoice(InvoiceRequest req) {
        if (req.getBookingId() == null) {
            throw new IllegalArgumentException("Booking ID is required to generate invoice");
        }

        // Idempotency: return existing invoice if already generated for this booking
        Optional<Invoice> existing = invoiceRepository.findByBookingId(req.getBookingId());
        if (existing.isPresent()) {
            return InvoiceResponse.fromEntity(existing.get());
        }

        Invoice invoice = new Invoice();
        invoice.setBookingId(req.getBookingId());
        invoice.setCustomerId(req.getCustomerId() != null ? req.getCustomerId() : 0L);
        invoice.setVehicleId(req.getVehicleId() != null ? req.getVehicleId() : 0L);

        BigDecimal serviceCharge = req.getServiceCharge() != null ? req.getServiceCharge() : BigDecimal.ZERO;
        BigDecimal partsCharge = req.getPartsCharge() != null ? req.getPartsCharge() : BigDecimal.ZERO;
        BigDecimal tax = req.getTax() != null ? req.getTax() : BigDecimal.ZERO;
        BigDecimal discount = req.getDiscount() != null ? req.getDiscount() : BigDecimal.ZERO;

        BigDecimal total = req.getTotalAmount();
        if (total == null || total.compareTo(BigDecimal.ZERO) <= 0) {
            total = serviceCharge.add(partsCharge).add(tax).subtract(discount);
        }

        invoice.setServiceCharge(serviceCharge);
        invoice.setPartsCharge(partsCharge);
        invoice.setTax(tax);
        invoice.setDiscount(discount);
        invoice.setTotalAmount(total);

        PaymentStatus status = PaymentStatus.PENDING;
        if (req.getPaymentStatus() != null && !req.getPaymentStatus().isBlank()) {
            try {
                status = PaymentStatus.valueOf(req.getPaymentStatus().trim().toUpperCase());
            } catch (Exception ignored) {
            }
        }
        invoice.setPaymentStatus(status);

        Invoice saved = invoiceRepository.save(invoice);
        return InvoiceResponse.fromEntity(saved);
    }

    public List<InvoiceResponse> getAllInvoices() {
        return invoiceRepository.findAllByOrderByInvoiceDateDesc()
                .stream()
                .map(InvoiceResponse::fromEntity)
                .toList();
    }

    public List<InvoiceResponse> getInvoicesForCustomer(Long customerId) {
        if (customerId == null) {
            return List.of();
        }
        return invoiceRepository.findByCustomerIdOrderByInvoiceDateDesc(customerId)
                .stream()
                .map(InvoiceResponse::fromEntity)
                .toList();
    }

    public InvoiceResponse getInvoiceById(Long id) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found with ID: " + id));
        return InvoiceResponse.fromEntity(invoice);
    }

    public InvoiceResponse getInvoiceByBookingId(Long bookingId) {
        Invoice invoice = invoiceRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found for booking ID: " + bookingId));
        return InvoiceResponse.fromEntity(invoice);
    }

    @Transactional
    public InvoiceResponse payInvoice(Long id) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found with ID: " + id));
        invoice.setPaymentStatus(PaymentStatus.PAID);
        Invoice saved = invoiceRepository.save(invoice);
        return InvoiceResponse.fromEntity(saved);
    }
}
