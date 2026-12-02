package com.aazhyorin.backend.service;

import com.aazhyorin.backend.entity.ServiceAreaEntity;
import com.aazhyorin.backend.exception.ResourceNotFoundException;
import com.aazhyorin.backend.repository.ServiceAreaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ServiceAreaService {

    private final ServiceAreaRepository serviceAreaRepository;

    public List<ServiceAreaEntity> getAllServiceAreas() {
        return serviceAreaRepository.findAll();
    }

    public ServiceAreaEntity getServiceAreaById(String id) {
        return serviceAreaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Service area not found with id: " + id));
    }

    @Transactional
    public ServiceAreaEntity createServiceArea(ServiceAreaEntity area) {
        if (area.getId() == null || area.getId().trim().isEmpty()) {
            area.setId(java.util.UUID.randomUUID().toString());
        }
        if (area.getStatus() == null) {
            area.setStatus("Active");
        }
        return serviceAreaRepository.save(area);
    }

    @Transactional
    public ServiceAreaEntity updateServiceArea(String id, ServiceAreaEntity areaDetails) {
        ServiceAreaEntity area = getServiceAreaById(id);
        if (areaDetails.getName() != null) area.setName(areaDetails.getName());
        if (areaDetails.getCode() != null) area.setCode(areaDetails.getCode());
        if (areaDetails.getDescription() != null) area.setDescription(areaDetails.getDescription());
        if (areaDetails.getStatus() != null) area.setStatus(areaDetails.getStatus());
        if (areaDetails.getCountry() != null) area.setCountry(areaDetails.getCountry());
        if (areaDetails.getState() != null) area.setState(areaDetails.getState());
        if (areaDetails.getDistrict() != null) area.setDistrict(areaDetails.getDistrict());
        if (areaDetails.getCity() != null) area.setCity(areaDetails.getCity());
        if (areaDetails.getLocality() != null) area.setLocality(areaDetails.getLocality());
        if (areaDetails.getPincode() != null) area.setPincode(areaDetails.getPincode());
        if (areaDetails.getZoneName() != null) area.setZoneName(areaDetails.getZoneName());
        if (areaDetails.getZone() != null) area.setZone(areaDetails.getZone());
        if (areaDetails.getAssignedBranch() != null) area.setAssignedBranch(areaDetails.getAssignedBranch());
        if (areaDetails.getAssignedWarehouse() != null) area.setAssignedWarehouse(areaDetails.getAssignedWarehouse());
        if (areaDetails.getHubs() != null) area.setHubs(areaDetails.getHubs());
        if (areaDetails.getDeliveryAvailable() != null) area.setDeliveryAvailable(areaDetails.getDeliveryAvailable());
        if (areaDetails.getCylinderRefillAvailable() != null) area.setCylinderRefillAvailable(areaDetails.getCylinderRefillAvailable());
        if (areaDetails.getInstallationAvailable() != null) area.setInstallationAvailable(areaDetails.getInstallationAvailable());
        if (areaDetails.getMaintenanceServiceAvailable() != null) area.setMaintenanceServiceAvailable(areaDetails.getMaintenanceServiceAvailable());
        if (areaDetails.getEmergencyServiceAvailable() != null) area.setEmergencyServiceAvailable(areaDetails.getEmergencyServiceAvailable());
        if (areaDetails.getPlasticCollectionEnabled() != null) area.setPlasticCollectionEnabled(areaDetails.getPlasticCollectionEnabled());
        if (areaDetails.getDeliveryCharge() != null) area.setDeliveryCharge(areaDetails.getDeliveryCharge());
        if (areaDetails.getFreeDeliveryThreshold() != null) area.setFreeDeliveryThreshold(areaDetails.getFreeDeliveryThreshold());
        if (areaDetails.getPincodesCovered() != null) area.setPincodesCovered(areaDetails.getPincodesCovered());
        if (areaDetails.getServicesOffered() != null) area.setServicesOffered(areaDetails.getServicesOffered());

        return serviceAreaRepository.save(area);
    }

    @Transactional
    public void deleteServiceArea(String id) {
        ServiceAreaEntity area = getServiceAreaById(id);
        serviceAreaRepository.delete(area);
    }
}
