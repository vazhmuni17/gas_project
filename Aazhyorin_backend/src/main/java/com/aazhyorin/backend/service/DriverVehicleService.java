package com.aazhyorin.backend.service;

import com.aazhyorin.backend.entity.DriverEntity;
import com.aazhyorin.backend.entity.VehicleEntity;
import com.aazhyorin.backend.enums.DriverStatus;
import com.aazhyorin.backend.enums.VehicleStatus;
import com.aazhyorin.backend.repository.DriverRepository;
import com.aazhyorin.backend.repository.VehicleRepository;
import com.aazhyorin.backend.repository.PartnerApplicationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DriverVehicleService {

    private final DriverRepository driverRepository;
    private final VehicleRepository vehicleRepository;
    private final PartnerApplicationRepository partnerApplicationRepository;

    // Driver methods
    public List<DriverEntity> getAllDrivers() {
        List<DriverEntity> list = driverRepository.findAll();
        int wppSeq = 1;
        int cdpSeq = 1;
        int disSeq = 1;
        for (DriverEntity d : list) {
            // If partnershipType is missing, sync from partner application
            if (d.getPartnershipType() == null || d.getPartnershipType().isBlank() || d.getPartnershipType().equalsIgnoreCase("General Partner")) {
                if (d.getPhone() != null && !d.getPhone().isBlank()) {
                    partnerApplicationRepository.findFirstByMobileNumberOrderByCreatedAtDesc(d.getPhone().replaceAll("\\D", ""))
                            .ifPresent(app -> {
                                if (app.getPartnershipType() != null && !app.getPartnershipType().isBlank()) {
                                    d.setPartnershipType(app.getPartnershipType());
                                }
                            });
                }
            }

            String pType = d.getPartnershipType() != null ? d.getPartnershipType().toLowerCase() : "";
            boolean isDis = pType.contains("distributor");
            boolean isCdp = pType.contains("cylinder") || pType.contains("lpg") || pType.contains("delivery");

            if (d.getDriverCode() == null || d.getDriverCode().isBlank()) {
                if (isDis) {
                    d.setDriverCode(String.format("AAZ-DIS-%04d", disSeq));
                } else if (isCdp) {
                    d.setDriverCode(String.format("AAZ-CDP-%04d", cdpSeq));
                } else {
                    d.setDriverCode(String.format("AAZ-WPP-%04d", wppSeq));
                }
                driverRepository.save(d);
            }
            if (isDis) disSeq++;
            else if (isCdp) cdpSeq++;
            else wppSeq++;
        }
        return list;
    }

    public DriverEntity getDriverById(String id) {
        return driverRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Driver not found with id: " + id));
    }

    @Transactional
    public DriverEntity createDriver(DriverEntity driver) {
        if (driver.getDriverCode() == null || driver.getDriverCode().isBlank()) {
            String pType = driver.getPartnershipType() != null ? driver.getPartnershipType().toLowerCase() : "";
            boolean isDis = pType.contains("distributor");
            boolean isCdp = pType.contains("cylinder") || pType.contains("lpg") || pType.contains("delivery");
            long count = driverRepository.count() + 1;
            String prefix = isDis ? "AAZ-DIS-" : (isCdp ? "AAZ-CDP-" : "AAZ-WPP-");
            driver.setDriverCode(String.format("%s%04d", prefix, count));
        }
        return driverRepository.save(driver);
    }

    @Transactional
    public DriverEntity updateDriverStatus(String id, DriverStatus status) {
        DriverEntity driver = getDriverById(id);
        driver.setStatus(status);
        return driverRepository.save(driver);
    }

    @Transactional
    public DriverEntity updateDriver(String id, DriverEntity updates) {
        DriverEntity driver = getDriverById(id);
        if (updates.getName() != null && !updates.getName().isBlank()) {
            driver.setName(updates.getName().trim());
        }
        if (updates.getPhone() != null && !updates.getPhone().isBlank()) {
            driver.setPhone(updates.getPhone().trim());
        }
        if (updates.getEmail() != null && !updates.getEmail().isBlank()) {
            driver.setEmail(updates.getEmail().trim());
        }
        if (updates.getPartnershipType() != null && !updates.getPartnershipType().isBlank()) {
            driver.setPartnershipType(updates.getPartnershipType().trim());
            // Update driver code prefix if role changed
            String pType = driver.getPartnershipType().toLowerCase();
            String prefix = pType.contains("distributor") ? "AAZ-DIS-" : (pType.contains("cylinder") || pType.contains("delivery") ? "AAZ-CDP-" : "AAZ-WPP-");
            String curCode = driver.getDriverCode();
            if (curCode != null && curCode.contains("-")) {
                String seq = curCode.substring(curCode.lastIndexOf('-') + 1);
                driver.setDriverCode(prefix + seq);
            }
        }
        if (updates.getDriverCode() != null && !updates.getDriverCode().isBlank()) {
            driver.setDriverCode(updates.getDriverCode().trim());
        }
        if (updates.getActiveVehicleId() != null) {
            driver.setActiveVehicleId(updates.getActiveVehicleId().trim().isEmpty() ? null : updates.getActiveVehicleId().trim());
        }
        if (updates.getAttendanceStatus() != null) {
            driver.setAttendanceStatus(updates.getAttendanceStatus());
        }
        if (updates.getStatus() != null) {
            driver.setStatus(updates.getStatus());
        }
        if (updates.getRating() != null) {
            driver.setRating(updates.getRating());
        }
        if (updates.getLicenseNumber() != null && !updates.getLicenseNumber().isBlank()) {
            driver.setLicenseNumber(updates.getLicenseNumber().trim());
        }

        // Also update matching partner_application if found
        if (driver.getPhone() != null) {
            partnerApplicationRepository.findFirstByMobileNumberOrderByCreatedAtDesc(driver.getPhone().replaceAll("\\D", ""))
                    .ifPresent(app -> {
                        if (driver.getPartnershipType() != null) {
                            app.setPartnershipType(driver.getPartnershipType());
                        }
                        if (driver.getActiveVehicleId() != null) {
                            app.setVehicleNumber(driver.getActiveVehicleId());
                        }
                        partnerApplicationRepository.save(app);
                    });
        }

        return driverRepository.save(driver);
    }

    @Transactional
    public void deleteDriver(String id) {
        driverRepository.deleteById(id);
    }

    // Vehicle methods
    public List<VehicleEntity> getAllVehicles() {
        syncPartnerVehicles();
        return vehicleRepository.findAll();
    }

    @Transactional
    public void syncPartnerVehicles() {
        // Clean out old seeded mock vehicles that don't match any partner application
        List<String> mockPlates = List.of("TN-38-BZ-4921", "TN-01-EV-2048", "TN-37-CY-1102", "TN-66-PW-9812", "TN-09-EV-3319");
        for (String mockPlate : mockPlates) {
            vehicleRepository.findAll().stream()
                    .filter(v -> v.getPlateNumber() != null && v.getPlateNumber().equalsIgnoreCase(mockPlate))
                    .findFirst()
                    .ifPresent(v -> vehicleRepository.delete(v));
        }

        // Sync real vehicles from partner applications
        List<com.aazhyorin.backend.entity.PartnerApplicationEntity> apps = partnerApplicationRepository.findAll();
        for (var app : apps) {
            String vNum = app.getVehicleNumber();
            if (vNum == null || vNum.isBlank()) {
                if (app.getBusinessDetails() != null && app.getBusinessDetails().contains("Vehicle:")) {
                    int idx = app.getBusinessDetails().indexOf("Vehicle:");
                    String sub = app.getBusinessDetails().substring(idx + 8).trim();
                    if (!sub.isBlank()) {
                        vNum = sub.split("[ ,;\\n]")[0].trim();
                    }
                }
            }

            if (vNum != null && !vNum.isBlank() && !vNum.equalsIgnoreCase("N/A")) {
                String cleanNum = vNum.trim();
                boolean exists = vehicleRepository.findAll().stream()
                        .anyMatch(v -> v.getPlateNumber() != null && v.getPlateNumber().equalsIgnoreCase(cleanNum));

                if (!exists) {
                    boolean isCdp = app.getPartnershipType() != null && 
                        (app.getPartnershipType().toLowerCase().contains("cylinder") || 
                         app.getPartnershipType().toLowerCase().contains("lpg") || 
                         app.getPartnershipType().toLowerCase().contains("distributor") || 
                         app.getPartnershipType().toLowerCase().contains("delivery"));

                    String vModel = "Electric Cargo Loader";
                    String vType = isCdp ? "Cylinder Carrier" : "Electric Pickup";

                    if (app.getBusinessDetails() != null && !app.getBusinessDetails().isBlank()) {
                        try {
                            com.fasterxml.jackson.databind.JsonNode bNode = new com.fasterxml.jackson.databind.ObjectMapper().readTree(app.getBusinessDetails());
                            if (bNode.hasNonNull("vehicleModel") && !bNode.get("vehicleModel").asText().isBlank()) {
                                vModel = bNode.get("vehicleModel").asText().trim();
                            }
                            if (bNode.hasNonNull("vehicleType") && !bNode.get("vehicleType").asText().isBlank()) {
                                vType = bNode.get("vehicleType").asText().trim();
                            }
                        } catch (Exception ignored) {}
                    }

                    String driverName = app.getFullName() != null && !app.getFullName().isBlank() ? app.getFullName().trim() : "Partner Driver";

                    VehicleEntity newVeh = VehicleEntity.builder()
                            .plateNumber(cleanNum)
                            .model(vModel)
                            .type(vType)
                            .status(VehicleStatus.ACTIVE)
                            .fuelLevel(85 + (int)(Math.random() * 15))
                            .currentDriverId(driverName)
                            .maintenanceDue(java.time.LocalDate.now().plusMonths(2).toString())
                            .insuranceExpiry(java.time.LocalDate.now().plusYears(1).toString())
                            .lat(13.0827)
                            .lng(80.2707)
                            .build();

                    vehicleRepository.save(newVeh);
                }
            }
        }
    }

    public VehicleEntity getVehicleById(String id) {
        return vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehicle not found with id: " + id));
    }

    @Transactional
    public VehicleEntity createVehicle(VehicleEntity vehicle) {
        if (vehicle.getStatus() == null) {
            vehicle.setStatus(VehicleStatus.ACTIVE);
        }
        if (vehicle.getFuelLevel() == null) {
            vehicle.setFuelLevel(100);
        }
        return vehicleRepository.save(vehicle);
    }

    @Transactional
    public VehicleEntity updateVehicle(String id, VehicleEntity updates) {
        VehicleEntity v = getVehicleById(id);
        if (updates.getPlateNumber() != null && !updates.getPlateNumber().isBlank()) v.setPlateNumber(updates.getPlateNumber());
        if (updates.getModel() != null) v.setModel(updates.getModel());
        if (updates.getType() != null) v.setType(updates.getType());
        if (updates.getStatus() != null) v.setStatus(updates.getStatus());
        if (updates.getFuelLevel() != null) v.setFuelLevel(updates.getFuelLevel());
        if (updates.getMaintenanceDue() != null) v.setMaintenanceDue(updates.getMaintenanceDue());
        if (updates.getInsuranceExpiry() != null) v.setInsuranceExpiry(updates.getInsuranceExpiry());
        if (updates.getCurrentDriverId() != null) v.setCurrentDriverId(updates.getCurrentDriverId());
        return vehicleRepository.save(v);
    }

    @Transactional
    public void deleteVehicle(String id) {
        vehicleRepository.deleteById(id);
    }

    @Transactional
    public VehicleEntity updateVehicleStatus(String id, VehicleStatus status) {
        VehicleEntity vehicle = getVehicleById(id);
        vehicle.setStatus(status);
        return vehicleRepository.save(vehicle);
    }
}
