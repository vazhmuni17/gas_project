package com.aazhyorin.backend.service;

import com.aazhyorin.backend.dto.ResetPasswordRequest;
import com.aazhyorin.backend.dto.UpdateUserRequest;
import com.aazhyorin.backend.entity.UserEntity;
import com.aazhyorin.backend.exception.BadRequestException;
import com.aazhyorin.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public UserEntity updateUser(String id, UpdateUserRequest updateRequest) {
        UserEntity user = userRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("User not found with id: " + id));

        if (updateRequest.getEmail() != null && !updateRequest.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(updateRequest.getEmail())) {
                throw new BadRequestException("Email address already in use.");
            }
            user.setEmail(updateRequest.getEmail());
        }

        if (updateRequest.getMobile() != null && !updateRequest.getMobile().isBlank() && !updateRequest.getMobile().equals(user.getMobile())) {
            if (userRepository.findByMobile(updateRequest.getMobile()).isPresent()) {
                throw new BadRequestException("Mobile number already in use.");
            }
            user.setMobile(updateRequest.getMobile());
        }

        if (updateRequest.getName() != null) {
            user.setName(updateRequest.getName());
        }
        if (updateRequest.getAvatar() != null) {
            user.setAvatar(updateRequest.getAvatar());
        }
        if (updateRequest.getAlternateMobile() != null) {
            user.setAlternateMobile(updateRequest.getAlternateMobile());
        }

        return userRepository.save(user);
    }

    @Transactional
    public void resetPassword(String id, ResetPasswordRequest request) {
        UserEntity user = userRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("User not found with id: " + id));

        if (request.getNewPassword().length() < 8) {
            throw new BadRequestException("Password must be at least 8 characters long.");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    public java.util.List<UserEntity> getAllUsers() {
        return userRepository.findAll();
    }

    public UserEntity getUserById(String id) {
        return userRepository.findById(id).orElse(null);
    }
}
