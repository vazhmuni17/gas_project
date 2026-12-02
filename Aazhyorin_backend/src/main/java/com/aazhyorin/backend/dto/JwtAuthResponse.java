package com.aazhyorin.backend.dto;

import com.aazhyorin.backend.entity.UserEntity;
import com.aazhyorin.backend.enums.UserRole;

public class JwtAuthResponse {
    private String accessToken;
    private String refreshToken;
    private String tokenType = "Bearer";
    private String id;
    private String userId;
    private String username;
    private String email;
    private String mobile;
    private String name;
    private UserRole role;
    private UserEntity user;

    public JwtAuthResponse() {}

    public JwtAuthResponse(String accessToken, String refreshToken, String tokenType, String id, String userId, String username, String email, String mobile, String name, UserRole role, UserEntity user) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.tokenType = tokenType != null ? tokenType : "Bearer";
        this.id = id;
        this.userId = userId;
        this.username = username;
        this.email = email;
        this.mobile = mobile;
        this.name = name;
        this.role = role;
        this.user = user;
    }

    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }
    public String getRefreshToken() { return refreshToken; }
    public void setRefreshToken(String refreshToken) { this.refreshToken = refreshToken; }
    public String getTokenType() { return tokenType; }
    public void setTokenType(String tokenType) { this.tokenType = tokenType; }
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public UserRole getRole() { return role; }
    public void setRole(UserRole role) { this.role = role; }
    public UserEntity getUser() { return user; }
    public void setUser(UserEntity user) { this.user = user; }

    public static JwtAuthResponseBuilder builder() {
        return new JwtAuthResponseBuilder();
    }

    public static class JwtAuthResponseBuilder {
        private String accessToken;
        private String refreshToken;
        private String tokenType = "Bearer";
        private String id;
        private String userId;
        private String username;
        private String email;
        private String mobile;
        private String name;
        private UserRole role;
        private UserEntity user;

        public JwtAuthResponseBuilder accessToken(String accessToken) { this.accessToken = accessToken; return this; }
        public JwtAuthResponseBuilder refreshToken(String refreshToken) { this.refreshToken = refreshToken; return this; }
        public JwtAuthResponseBuilder tokenType(String tokenType) { this.tokenType = tokenType; return this; }
        public JwtAuthResponseBuilder id(String id) { this.id = id; return this; }
        public JwtAuthResponseBuilder userId(String userId) { this.userId = userId; return this; }
        public JwtAuthResponseBuilder username(String username) { this.username = username; return this; }
        public JwtAuthResponseBuilder email(String email) { this.email = email; return this; }
        public JwtAuthResponseBuilder mobile(String mobile) { this.mobile = mobile; return this; }
        public JwtAuthResponseBuilder name(String name) { this.name = name; return this; }
        public JwtAuthResponseBuilder role(UserRole role) { this.role = role; return this; }
        public JwtAuthResponseBuilder user(UserEntity user) { this.user = user; return this; }

        public JwtAuthResponse build() {
            return new JwtAuthResponse(accessToken, refreshToken, tokenType, id, userId, username, email, mobile, name, role, user);
        }
    }
}
