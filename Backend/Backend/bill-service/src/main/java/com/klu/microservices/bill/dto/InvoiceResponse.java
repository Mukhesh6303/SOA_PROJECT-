package com.klu.microservices.bill.dto;

import com.klu.microservices.bill.entity.Invoice;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class InvoiceResponse {
    private Long invoiceId;
    private Long bookingId;
    private Long customerId;
    private Long vehicleId;
    private BigDecimal serviceCharge;
    private BigDecimal partsCharge;
    private BigDecimal tax;
    private BigDecimal discount;
    private BigDecimal totalAmount;
    private String paymentStatus;
    private LocalDateTime invoiceDate;

    public InvoiceResponse() {
    }

    public static InvoiceResponse fromEntity(Invoice i) {
        InvoiceResponse res = new InvoiceResponse();
        res.setInvoiceId(i.getInvoiceId());
        res.setBookingId(i.getBookingId());
        res.setCustomerId(i.getCustomerId());
        res.setVehicleId(i.getVehicleId());
        res.setServiceCharge(i.getServiceCharge());
        res.setPartsCharge(i.getPartsCharge());
        res.setTax(i.getTax());
        res.setDiscount(i.getDiscount());
        res.setTotalAmount(i.getTotalAmount());
        res.setPaymentStatus(i.getPaymentStatus() != null ? i.getPaymentStatus().name() : null);
        res.setInvoiceDate(i.getInvoiceDate());
        return res;
    }

    public Long getInvoiceId() {
        return invoiceId;
    }

    public void setInvoiceId(Long invoiceId) {
        this.invoiceId = invoiceId;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public Long getVehicleId() {
        return vehicleId;
    }

    public void setVehicleId(Long vehicleId) {
        this.vehicleId = vehicleId;
    }

    public BigDecimal getServiceCharge() {
        return serviceCharge;
    }

    public void setServiceCharge(BigDecimal serviceCharge) {
        this.serviceCharge = serviceCharge;
    }

    public BigDecimal getPartsCharge() {
        return partsCharge;
    }

    public void setPartsCharge(BigDecimal partsCharge) {
        this.partsCharge = partsCharge;
    }

    public BigDecimal getTax() {
        return tax;
    }

    public void setTax(BigDecimal tax) {
        this.tax = tax;
    }

    public BigDecimal getDiscount() {
        return discount;
    }

    public void setDiscount(BigDecimal discount) {
        this.discount = discount;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public LocalDateTime getInvoiceDate() {
        return invoiceDate;
    }

    public void setInvoiceDate(LocalDateTime invoiceDate) {
        this.invoiceDate = invoiceDate;
    }
}
