package com.aazhyorin.backend.service;

import com.aazhyorin.backend.entity.CylinderProductEntity;
import com.aazhyorin.backend.repository.CylinderProductRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CylinderProductService {

    private final CylinderProductRepository productRepository;

    @PostConstruct
    public void initDefaultProducts() {
        if (productRepository.count() == 0) {
            productRepository.save(CylinderProductEntity.builder()
                    .id("cyl-5kg")
                    .name("5 KG EcoFuel")
                    .size("5kg")
                    .price(599.0)
                    .deliveryCharge(30.0)
                    .description("Perfect for small families. Ideal for 1-2 persons.")
                    .imageUrl("assets/images/cylinders/5kg.png")
                    .features("Perfect for small families, Ideal for 1-2 persons, Compact & easy to use")
                    .available(true)
                    .build());

            productRepository.save(CylinderProductEntity.builder()
                    .id("cyl-14.2kg")
                    .name("14.2 KG EcoFuel")
                    .size("14.2kg")
                    .price(1499.0)
                    .deliveryCharge(50.0)
                    .description("Perfect for medium families. Ideal for 2-4 members.")
                    .imageUrl("assets/images/cylinders/14.2kg.png")
                    .features("Perfect for medium families, Ideal for 2-4 members, Longer cooking hours")
                    .available(true)
                    .build());

            productRepository.save(CylinderProductEntity.builder()
                    .id("cyl-19kg")
                    .name("19 KG EcoFuel")
                    .size("19kg")
                    .price(1899.0)
                    .deliveryCharge(50.0)
                    .description("Best for businesses & kitchens. Hotels & restaurants.")
                    .imageUrl("assets/images/cylinders/19kg.png")
                    .features("Best for businesses & kitchens, Hotels & restaurants, High energy efficiency")
                    .available(true)
                    .build());
        }
    }

    public List<CylinderProductEntity> getAllProducts() {
        return productRepository.findAll();
    }

    public CylinderProductEntity getProductById(String id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cylinder product not found with id: " + id));
    }

    @Transactional
    public CylinderProductEntity saveProduct(CylinderProductEntity product) {
        if (product.getId() == null || product.getId().isBlank()) {
            product.setId("cyl-" + (product.getSize() != null ? product.getSize().toLowerCase() : System.currentTimeMillis()));
        }
        // If the record already exists, merge into the managed entity to avoid duplicate key INSERT
        return productRepository.findById(product.getId()).map(existing -> {
            existing.setName(product.getName());
            existing.setSize(product.getSize());
            existing.setPrice(product.getPrice());
            existing.setDeliveryCharge(product.getDeliveryCharge());
            existing.setDescription(product.getDescription());
            existing.setFeatures(product.getFeatures());
            if (product.getImageUrl() != null && !product.getImageUrl().isBlank()) {
                existing.setImageUrl(product.getImageUrl());
            }
            existing.setAvailable(product.getAvailable() != null ? product.getAvailable() : true);
            return productRepository.save(existing);
        }).orElseGet(() -> productRepository.save(product));
    }

    @Transactional
    public void deleteProduct(String id) {
        productRepository.deleteById(id);
    }
}
