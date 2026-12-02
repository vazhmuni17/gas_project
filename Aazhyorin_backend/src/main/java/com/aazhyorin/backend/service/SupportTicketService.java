package com.aazhyorin.backend.service;

import com.aazhyorin.backend.entity.SupportTicketEntity;
import com.aazhyorin.backend.enums.TicketStatus;
import com.aazhyorin.backend.repository.SupportTicketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SupportTicketService {

    private final SupportTicketRepository ticketRepository;
    private final EmailService emailService;

    public List<SupportTicketEntity> getAllTickets() {
        return ticketRepository.findAll();
    }

    public List<SupportTicketEntity> getTicketsByCustomer(String customerId) {
        return ticketRepository.findByCustomerId(customerId);
    }

    public List<SupportTicketEntity> getTicketsByEmail(String email) {
        return ticketRepository.findByEmail(email);
    }

    public List<SupportTicketEntity> getTicketsByPhone(String phone) {
        return ticketRepository.findByPhone(phone);
    }

    public List<SupportTicketEntity> getTicketsByCustomerOrEmail(String customerId, String email) {
        return ticketRepository.findByCustomerIdOrEmail(customerId, email);
    }

    public List<SupportTicketEntity> getTicketsByCustomerOrEmailOrPhone(String customerId, String email, String phone) {
        if (phone != null && !phone.isBlank() && customerId != null && email != null) {
            return ticketRepository.findByCustomerIdOrEmailOrPhone(customerId, email, phone);
        }
        if (phone != null && !phone.isBlank()) {
            return ticketRepository.findByPhone(phone);
        }
        return ticketRepository.findByCustomerIdOrEmail(customerId, email);
    }

    public void deleteTicket(String id) {
        ticketRepository.deleteById(id);
    }

    public SupportTicketEntity getTicketById(String id) {
        return ticketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ticket not found with id: " + id));
    }

    @Transactional
    public SupportTicketEntity createTicket(SupportTicketEntity ticket) {
        if (ticket.getTicketNumber() == null || ticket.getTicketNumber().isBlank()) {
            ticket.setTicketNumber("TKT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        ticket.setStatus(TicketStatus.OPEN);
        if (ticket.getSource() == null || ticket.getSource().isBlank() || ticket.getSource().equals("UNKNOWN")) {
            ticket.setSource("WEBSITE");
        } else {
            String src = ticket.getSource().trim();
            if (src.equalsIgnoreCase("Website") || src.equalsIgnoreCase("WEBSITE") || src.equalsIgnoreCase("Web")) {
                ticket.setSource("WEBSITE");
            } else if (src.equalsIgnoreCase("Mobile App") || src.equalsIgnoreCase("MOBILE_APP") || src.equalsIgnoreCase("App")) {
                ticket.setSource("MOBILE_APP");
            } else {
                ticket.setSource(src.toUpperCase());
            }
        }
        SupportTicketEntity saved = ticketRepository.save(ticket);
        try {
            if (saved.getEmail() != null && !saved.getEmail().isBlank()) {
                emailService.sendComplaintReceived(saved.getEmail(), saved);
            }
        } catch (Exception ignored) {
            // best-effort email send
        }
        return saved;
    }

    @Transactional
    public SupportTicketEntity resolveTicket(String id, String resolutionNotes, String assignedTo) {
        SupportTicketEntity ticket = getTicketById(id);
        ticket.setStatus(TicketStatus.RESOLVED);
        ticket.setResolutionNotes(resolutionNotes);
        if (assignedTo != null) ticket.setAssignedTo(assignedTo);
        return ticketRepository.save(ticket);
    }

    @Transactional
    public SupportTicketEntity updateTicket(String id, java.util.Map<String, Object> updates) {
        SupportTicketEntity ticket = getTicketById(id);
        if (updates.containsKey("status") && updates.get("status") != null) {
            String st = updates.get("status").toString().toUpperCase().replace(" ", "_");
            try {
                ticket.setStatus(TicketStatus.valueOf(st));
            } catch (Exception e) {
                if ("RESOLVED".equalsIgnoreCase(st)) ticket.setStatus(TicketStatus.RESOLVED);
                else if ("IN_PROGRESS".equalsIgnoreCase(st) || "INPROGRESS".equalsIgnoreCase(st)) ticket.setStatus(TicketStatus.IN_PROGRESS);
                else if ("CLOSED".equalsIgnoreCase(st)) ticket.setStatus(TicketStatus.CLOSED);
                else ticket.setStatus(TicketStatus.OPEN);
            }
        }
        if (updates.containsKey("resolutionNotes") && updates.get("resolutionNotes") != null) {
            ticket.setResolutionNotes(updates.get("resolutionNotes").toString());
        }
        if (updates.containsKey("resolutionSummary") && updates.get("resolutionSummary") != null) {
            ticket.setResolutionNotes(updates.get("resolutionSummary").toString());
        }
        if (updates.containsKey("assignedTo") && updates.get("assignedTo") != null) {
            ticket.setAssignedTo(updates.get("assignedTo").toString());
        }
        if (updates.containsKey("assignedExecutive") && updates.get("assignedExecutive") != null) {
            ticket.setAssignedTo(updates.get("assignedExecutive").toString());
        }
        if (updates.containsKey("priority") && updates.get("priority") != null) {
            try {
                ticket.setPriority(com.aazhyorin.backend.enums.TicketPriority.valueOf(updates.get("priority").toString().toUpperCase()));
            } catch (Exception ignored) {}
        }
        return ticketRepository.save(ticket);
    }
}

