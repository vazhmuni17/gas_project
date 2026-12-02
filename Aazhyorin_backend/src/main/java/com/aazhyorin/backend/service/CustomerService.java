package com.aazhyorin.backend.service;

import com.aazhyorin.backend.entity.CustomerEntity;
import com.aazhyorin.backend.enums.CustomerType;
import com.aazhyorin.backend.enums.UserStatus;
import com.aazhyorin.backend.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;

    public List<CustomerEntity> getAllCustomers() {
        return customerRepository.findAll();
    }

    public CustomerEntity getCustomerById(String id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));
    }

    public List<CustomerEntity> getCustomersByType(CustomerType type) {
        return customerRepository.findByCustomerType(type);
    }

    @Transactional
    public CustomerEntity createCustomer(CustomerEntity customer) {
        if (customer.getReferralCode() == null || customer.getReferralCode().isBlank()) {
            customer.setReferralCode("AZ" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        }
        if (customer.getJoinedDate() == null) {
            customer.setJoinedDate(LocalDateTime.now().toLocalDate().toString());
        }
        return customerRepository.save(customer);
    }

    @Transactional
    public CustomerEntity updateCustomer(String id, CustomerEntity updated) {
        CustomerEntity existing = getCustomerById(id);
        
        existing.setName(updated.getName());
        existing.setEmail(updated.getEmail());
        existing.setPhone(updated.getPhone());
        existing.setAlternatePhone(updated.getAlternatePhone());
        existing.setAddress(updated.getAddress());
        existing.setCity(updated.getCity());
        existing.setDistrict(updated.getDistrict());
        existing.setState(updated.getState());
        existing.setPincode(updated.getPincode());
        existing.setArea(updated.getArea());
        if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
        if (updated.getWalletBalance() != null) existing.setWalletBalance(updated.getWalletBalance());
        if (updated.getNotes() != null) existing.setNotes(updated.getNotes());
        
        return customerRepository.save(existing);
    }

    @Transactional
    public void updateStatus(String id, UserStatus status) {
        CustomerEntity customer = getCustomerById(id);
        customer.setStatus(status);
        customerRepository.save(customer);
    }
}
