package com.klu.microservices.record.service;

import com.klu.microservices.record.dto.CreateRecordRequest;
import com.klu.microservices.record.dto.RecordResponse;
import com.klu.microservices.record.dto.UpdateRecordStatusRequest;
import com.klu.microservices.record.entity.ServiceRecord;
import com.klu.microservices.record.entity.enums.ServiceRecordStatus;
import com.klu.microservices.record.repository.ServiceRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ServiceRecordService {

    @Autowired
    private ServiceRecordRepository recordRepository;

    @Value("${book.service.url:http://localhost:8080/bookings}")
    private String bookServiceUrl;

    @Transactional
    public RecordResponse createRecord(CreateRecordRequest req) {
        if (req.getBookingId() == null || req.getVehicleId() == null) {
            throw new IllegalArgumentException("Booking ID and Vehicle ID are required to create a service record");
        }

        // Idempotency: Return existing record if already created for this booking
        Optional<ServiceRecord> existing = recordRepository.findByBookingId(req.getBookingId());
        if (existing.isPresent()) {
            return RecordResponse.fromEntity(existing.get());
        }

        ServiceRecord record = new ServiceRecord();
        record.setBookingId(req.getBookingId());
        record.setVehicleId(req.getVehicleId());
        record.setServiceType(req.getServiceType() != null ? req.getServiceType() : "Standard Service");
        record.setDescription(req.getDescription() != null ? req.getDescription() : "Routine maintenance check");
        record.setCustomerEmail(req.getCustomerEmail());
        record.setStatus(ServiceRecordStatus.PENDING);

        ServiceRecord saved = recordRepository.save(record);
        return RecordResponse.fromEntity(saved);
    }

    public List<RecordResponse> getRecordsForCustomer(String customerEmail) {
        if (customerEmail == null || customerEmail.isBlank()) {
            throw new IllegalArgumentException("Customer email is required");
        }
        return recordRepository.findByCustomerEmailOrderByCreatedAtDesc(customerEmail)
                .stream()
                .map(RecordResponse::fromEntity)
                .toList();
    }

    public List<RecordResponse> getRecordsForTechnician(String userEmail, Long userId) {
        // Return records assigned to this technician or open pending jobs
        return recordRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .filter(r -> r.getStatus() == ServiceRecordStatus.PENDING ||
                        (r.getTechnicianId() != null && r.getTechnicianId().equals(userId)) ||
                        (r.getMechanic() != null && r.getMechanic().equalsIgnoreCase(userEmail)))
                .map(RecordResponse::fromEntity)
                .toList();
    }

    public List<RecordResponse> getAllRecords() {
        return recordRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(RecordResponse::fromEntity)
                .toList();
    }

    public RecordResponse getRecordById(Long id, String userEmail, String userRole) {
        ServiceRecord record = recordRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Service record not found with ID: " + id));

        boolean isAdminOrTech = "ADMIN".equalsIgnoreCase(userRole) || "TECHNICIAN".equalsIgnoreCase(userRole);
        boolean isOwner = record.getCustomerEmail() != null && record.getCustomerEmail().equalsIgnoreCase(userEmail);

        if (!isAdminOrTech && !isOwner) {
            throw new SecurityException("Forbidden: You do not have permission to view this record");
        }

        return RecordResponse.fromEntity(record);
    }

    @Transactional
    public RecordResponse updateStatus(Long recordId, UpdateRecordStatusRequest req, String userEmail, Long userId, String userRole) {
        boolean isTech = "TECHNICIAN".equalsIgnoreCase(userRole);
        boolean isAdmin = "ADMIN".equalsIgnoreCase(userRole);

        if (!isTech && !isAdmin) {
            throw new SecurityException("Forbidden: Only technicians or administrators can update service records");
        }

        ServiceRecord record = recordRepository.findById(recordId)
                .orElseThrow(() -> new IllegalArgumentException("Service record not found with ID: " + recordId));

        if (record.getStatus() == ServiceRecordStatus.COMPLETED) {
            throw new IllegalStateException("Service record is already marked COMPLETED and cannot be modified");
        }
        if (record.getStatus() == ServiceRecordStatus.CANCELLED) {
            throw new IllegalStateException("Service record is CANCELLED and cannot be modified");
        }

        String targetStatusStr = req.getStatus() != null ? req.getStatus().trim().toUpperCase() : "";
        ServiceRecordStatus targetStatus;
        try {
            targetStatus = ServiceRecordStatus.valueOf(targetStatusStr);
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid status: " + req.getStatus());
        }

        // Validate lifecycle transitions: PENDING -> IN_PROGRESS -> COMPLETED
        if (record.getStatus() == ServiceRecordStatus.PENDING) {
            if (targetStatus != ServiceRecordStatus.IN_PROGRESS && targetStatus != ServiceRecordStatus.CANCELLED) {
                throw new IllegalStateException("A pending job must be moved to IN_PROGRESS before it can be completed");
            }
            if (targetStatus == ServiceRecordStatus.IN_PROGRESS) {
                if (record.getStartTime() == null) {
                    record.setStartTime(LocalDateTime.now());
                }
                record.setTechnicianId(userId);
                record.setMechanic(userEmail);
                if (req.getTechnicianName() != null && !req.getTechnicianName().isBlank()) {
                    record.setTechnicianName(req.getTechnicianName());
                } else {
                    record.setTechnicianName(userEmail);
                }
            }
        } else if (record.getStatus() == ServiceRecordStatus.IN_PROGRESS) {
            if (targetStatus != ServiceRecordStatus.COMPLETED && targetStatus != ServiceRecordStatus.CANCELLED) {
                throw new IllegalStateException("An in-progress job can only be moved to COMPLETED or CANCELLED");
            }
            if (targetStatus == ServiceRecordStatus.COMPLETED) {
                record.setEndTime(LocalDateTime.now());
                if (req.getRemarks() == null || req.getRemarks().isBlank()) {
                    throw new IllegalArgumentException("Completion remarks/findings are required when completing service");
                }
            }
        }

        record.setStatus(targetStatus);
        if (req.getRemarks() != null && !req.getRemarks().isBlank()) {
            record.setRemarks(req.getRemarks().trim());
        }

        ServiceRecord saved = recordRepository.save(record);
        syncBookingStatus(saved.getBookingId(), targetStatus.name());
        return RecordResponse.fromEntity(saved);
    }

    private void syncBookingStatus(Long bookingId, String status) {
        if (bookingId == null) return;
        try {
            org.springframework.web.client.RestTemplate restTemplate = new org.springframework.web.client.RestTemplate();
            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.setContentType(org.springframework.http.MediaType.APPLICATION_JSON);
            java.util.Map<String, String> body = java.util.Map.of("status", status);
            org.springframework.http.HttpEntity<java.util.Map<String, String>> request = new org.springframework.http.HttpEntity<>(body, headers);
            restTemplate.exchange(bookServiceUrl + "/" + bookingId + "/status", org.springframework.http.HttpMethod.PUT, request, String.class);
        } catch (Exception ignored) {
        }
    }
}
