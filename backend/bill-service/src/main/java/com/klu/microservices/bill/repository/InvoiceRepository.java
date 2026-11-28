package com.klu.microservices.bill.repository;

import com.klu.microservices.bill.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    List<Invoice> findByCustomerIdOrderByInvoiceDateDesc(Long customerId);
    Optional<Invoice> findByBookingId(Long bookingId);
    List<Invoice> findAllByOrderByInvoiceDateDesc();
}
