package com.aazhyorin.backend.dto;

import com.aazhyorin.backend.enums.CustomerType;
import com.aazhyorin.backend.enums.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "Name is required")
    private String name;

    private String username;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Mobile is required")
    private String mobile;

    @NotBlank(message = "Password is required")
    private String password;

    private UserRole role = UserRole.CUSTOMER;
    private CustomerType customerType = CustomerType.DOMESTIC;

    // Optional address / company details
    private String address;
    private String city;
    private String pincode;
    private String businessName;
    private String gstNumber;
}
