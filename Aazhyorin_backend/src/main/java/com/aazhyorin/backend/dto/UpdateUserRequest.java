package com.aazhyorin.backend.dto;

import lombok.Data;

@Data
public class UpdateUserRequest {
    private String name;
    private String email;
    private String mobile;
    private String avatar;
    private String alternateMobile;
}
