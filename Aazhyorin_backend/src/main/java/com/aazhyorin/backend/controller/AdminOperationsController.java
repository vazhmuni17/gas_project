package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "Admin Operations", description = "Backing endpoints for admin dashboard logistics, billing, roles, and settings")
public class AdminOperationsController {

    private final List<Map<String, Object>> routes = new CopyOnWriteArrayList<>();
    private final List<Map<String, Object>> invoices = new CopyOnWriteArrayList<>();
    private final List<Map<String, Object>> refunds = new CopyOnWriteArrayList<>();
    private final List<Map<String, Object>> creditProfiles = new CopyOnWriteArrayList<>();
    private final List<Map<String, Object>> subscriptions = new CopyOnWriteArrayList<>();
    private final List<Map<String, Object>> securityDeposits = new CopyOnWriteArrayList<>();
    private final List<Map<String, Object>> roles = new CopyOnWriteArrayList<>();
    private final List<Map<String, Object>> departments = new CopyOnWriteArrayList<>();
    private final List<Map<String, Object>> notifications = new CopyOnWriteArrayList<>();
    private final List<Map<String, Object>> deliveryOrders = new CopyOnWriteArrayList<>();
    private final List<Map<String, Object>> fuelLogs = new CopyOnWriteArrayList<>();
    private final List<Map<String, Object>> maintenanceLogs = new CopyOnWriteArrayList<>();
    private final List<Map<String, Object>> returnCylinders = new CopyOnWriteArrayList<>();
    private final List<Map<String, Object>> trips = new CopyOnWriteArrayList<>();
    private final List<Map<String, Object>> cmsServices = new CopyOnWriteArrayList<>();
    private final Map<String, Object> settings = new ConcurrentHashMap<>();
    private final Map<String, Object> homepageCms = new ConcurrentHashMap<>();
    private final Map<String, Object> aboutCms = new ConcurrentHashMap<>();

    public AdminOperationsController() {
        initDefaultData();
    }

    private void initDefaultData() {
        // Default Logistics Routes
        routes.addAll(List.of(
            new LinkedHashMap<>(Map.of(
                "id", "RT-101",
                "name", "North Chennai Cylinder Refill Loop",
                "stops", List.of(
                    Map.of("address", "Anna Nagar Depot", "lat", 13.0827, "lng", 80.2707),
                    Map.of("address", "Kilpauk Garden", "lat", 13.0780, "lng", 80.2400),
                    Map.of("address", "Shenoy Nagar Station", "lat", 13.0720, "lng", 80.2250),
                    Map.of("address", "Aminjikarai Market", "lat", 13.0690, "lng", 80.2180)
                ),
                "distanceKm", 18.5,
                "etaMinutes", 45,
                "optimized", true
            )),
            new LinkedHashMap<>(Map.of(
                "id", "RT-102",
                "name", "South Chennai Express Distribution",
                "stops", List.of(
                    Map.of("address", "Adyar Hub", "lat", 13.0012, "lng", 80.2565),
                    Map.of("address", "Besant Nagar Beach Rd", "lat", 12.9980, "lng", 80.2680),
                    Map.of("address", "Thiruvanmiyur RTO", "lat", 12.9850, "lng", 80.2600),
                    Map.of("address", "Velachery Main Rd", "lat", 12.9780, "lng", 80.2200)
                ),
                "distanceKm", 24.0,
                "etaMinutes", 55,
                "optimized", true
            )),
            new LinkedHashMap<>(Map.of(
                "id", "RT-103",
                "name", "Central Hub Commercial Route",
                "stops", List.of(
                    Map.of("address", "T. Nagar Depot", "lat", 13.0418, "lng", 80.2341),
                    Map.of("address", "Nungambakkam High Rd", "lat", 13.0580, "lng", 80.2420),
                    Map.of("address", "Kodambakkam Station", "lat", 13.0520, "lng", 80.2280)
                ),
                "distanceKm", 14.2,
                "etaMinutes", 35,
                "optimized", true
            )),
            new LinkedHashMap<>(Map.of(
                "id", "RT-104",
                "name", "Coimbatore Industrial Plastic Collection",
                "stops", List.of(
                    Map.of("address", "RS Puram Hub", "lat", 11.0080, "lng", 76.9520),
                    Map.of("address", "Gandhipuram Market", "lat", 11.0180, "lng", 76.9680),
                    Map.of("address", "Peelamedu Tech Park", "lat", 11.0280, "lng", 77.0150)
                ),
                "distanceKm", 22.8,
                "etaMinutes", 50,
                "optimized", true
            ))
        ));

        // Default Invoices
        invoices.addAll(List.of(
            new LinkedHashMap<>(Map.of(
                "id", "INV-2026-001",
                "invoiceNumber", "AZR-INV-1001",
                "customerId", "CUST-1001",
                "customerName", "Priya Sundaram",
                "amount", 1050.0,
                "status", "Paid",
                "dueDate", "2026-11-05",
                "createdAt", LocalDateTime.now().minusDays(3).toString()
            )),
            new LinkedHashMap<>(Map.of(
                "id", "INV-2026-002",
                "invoiceNumber", "AZR-INV-1002",
                "customerId", "CUST-1002",
                "customerName", "Rajesh Natarajan",
                "amount", 1950.0,
                "status", "Pending",
                "dueDate", "2026-11-10",
                "createdAt", LocalDateTime.now().minusDays(1).toString()
            ))
        ));

        // Default System Roles
        roles.addAll(List.of(
            new LinkedHashMap<>(Map.of("id", "ROLE-1", "name", "Super Admin", "description", "Full system access & policy administration", "permissions", List.of("ALL"))),
            new LinkedHashMap<>(Map.of("id", "ROLE-2", "name", "Admin", "description", "Daily operations and customer care management", "permissions", List.of("CUSTOMERS", "BOOKINGS", "LOGISTICS", "PAYMENTS"))),
            new LinkedHashMap<>(Map.of("id", "ROLE-3", "name", "Dispatcher", "description", "Logistics fleet assignments and route tracking", "permissions", List.of("LOGISTICS", "DRIVERS", "VEHICLES"))),
            new LinkedHashMap<>(Map.of("id", "ROLE-4", "name", "Finance Executive", "description", "Invoicing, refunds, and financial ledger reviews", "permissions", List.of("FINANCE", "INVOICES", "REFUNDS")))
        ));

        // Default Departments
        departments.addAll(List.of(
            new LinkedHashMap<>(Map.of("id", "DEPT-1", "name", "IT & Engineering", "head", "Tharun Ravi", "memberCount", 6)),
            new LinkedHashMap<>(Map.of("id", "DEPT-2", "name", "Logistics & Fleet Operations", "head", "Alex Rivera", "memberCount", 14)),
            new LinkedHashMap<>(Map.of("id", "DEPT-3", "name", "Customer Support", "head", "Elena Rostova", "memberCount", 8)),
            new LinkedHashMap<>(Map.of("id", "DEPT-4", "name", "Finance & Accounts", "head", "Marcus Vance", "memberCount", 4))
        ));

        // Default Settings
        settings.put("company", Map.of(
            "name", "Aazhyorin Cleantech Pvt. Ltd.",
            "email", "operations@aazhyorin.com",
            "phone", "+91 98765 43210",
            "address", "Coimbatore, Tamil Nadu, India",
            "currency", "INR (₹)",
            "taxRate", 18.0
        ));

        // Default Homepage CMS
        homepageCms.put("heroTitle", "Revolutionizing Cleantech & Recycling in Emerging Markets");
        homepageCms.put("heroSubtitle", "Aazhyorin Cleantech matches real-time operational efficiency with smart gas cylinder logistics and carbon-negative waste reclamation systems.");
        homepageCms.put("bannerImage", "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=1200");
        homepageCms.put("statistics", List.of(
            Map.of("label", "Active Customers", "count", "5,200+"),
            Map.of("label", "Waste Diverted (Tons)", "count", "1,450"),
            Map.of("label", "CO₂ Displaced (Tons)", "count", "820"),
            Map.of("label", "Logistics On-time Rate", "count", "99.4%")
        ));

        // Default About CMS
        aboutCms.put("title", "Who We Are");
        aboutCms.put("content", "Aazhyorin Cleantech provides clean gas cylinder logistics and plastic waste reclamation systems.");
        aboutCms.put("vision", "To eliminate landfill piling through systematic plastic reclamation systems.");
        aboutCms.put("mission", "Deploy durable cleantech hubs combining LPG-alternative cylinders and automated plastic pickups.");

        // Notifications are dynamically recorded when events occur
    }

    // ─── Routes ─────────────────────────────────────────────────────────────
    @GetMapping("/routes")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getRoutes() {
        return ResponseEntity.ok(ApiResponse.success("Routes retrieved", routes));
    }

    @PostMapping("/routes")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createRoute(@RequestBody Map<String, Object> route) {
        if (!route.containsKey("id")) {
            route = new LinkedHashMap<>(route);
            route.put("id", "RT-" + (routes.size() + 101));
        }
        routes.add(route);
        return ResponseEntity.ok(ApiResponse.success("Route created successfully", route));
    }

    @PutMapping("/routes/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateRoute(@PathVariable String id, @RequestBody Map<String, Object> route) {
        for (int i = 0; i < routes.size(); i++) {
            if (id.equals(routes.get(i).get("id"))) {
                routes.set(i, route);
                return ResponseEntity.ok(ApiResponse.success("Route updated successfully", route));
            }
        }
        routes.add(route);
        return ResponseEntity.ok(ApiResponse.success("Route updated successfully", route));
    }

    // ─── Invoices ───────────────────────────────────────────────────────────
    @GetMapping("/invoices")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getInvoices() {
        return ResponseEntity.ok(ApiResponse.success("Invoices retrieved", invoices));
    }

    @GetMapping("/invoices/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getInvoiceById(@PathVariable String id) {
        return invoices.stream()
                .filter(i -> id.equals(i.get("id")))
                .findFirst()
                .map(i -> ResponseEntity.ok(ApiResponse.success("Invoice retrieved", i)))
                .orElse(ResponseEntity.ok(ApiResponse.success("Invoice retrieved", Map.of("id", id, "status", "Paid"))));
    }

    @PostMapping("/invoices")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createInvoice(@RequestBody Map<String, Object> invoice) {
        if (!invoice.containsKey("id")) {
            invoice = new LinkedHashMap<>(invoice);
            invoice.put("id", "INV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        invoices.add(invoice);
        return ResponseEntity.ok(ApiResponse.success("Invoice created", invoice));
    }

    @PutMapping("/invoices/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateInvoice(@PathVariable String id, @RequestBody Map<String, Object> invoice) {
        for (int i = 0; i < invoices.size(); i++) {
            if (id.equals(invoices.get(i).get("id"))) {
                invoices.set(i, invoice);
                return ResponseEntity.ok(ApiResponse.success("Invoice updated", invoice));
            }
        }
        invoices.add(invoice);
        return ResponseEntity.ok(ApiResponse.success("Invoice updated", invoice));
    }

    @DeleteMapping("/invoices/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteInvoice(@PathVariable String id) {
        invoices.removeIf(i -> id.equals(i.get("id")));
        return ResponseEntity.ok(ApiResponse.success("Invoice deleted", null));
    }

    // ─── Refunds ────────────────────────────────────────────────────────────
    @GetMapping("/refunds")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getRefunds() {
        return ResponseEntity.ok(ApiResponse.success("Refunds retrieved", refunds));
    }

    @PostMapping("/refunds")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createRefund(@RequestBody Map<String, Object> refund) {
        refund = new LinkedHashMap<>(refund);
        if (!refund.containsKey("id")) refund.put("id", "REF-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        refund.put("status", "Pending");
        refunds.add(refund);
        return ResponseEntity.ok(ApiResponse.success("Refund created", refund));
    }

    @PatchMapping("/refunds/{id}/approve")
    public ResponseEntity<ApiResponse<Map<String, Object>>> approveRefund(@PathVariable String id) {
        for (Map<String, Object> r : refunds) {
            if (id.equals(r.get("id"))) {
                r.put("status", "Approved");
                return ResponseEntity.ok(ApiResponse.success("Refund approved", r));
            }
        }
        Map<String, Object> r = new LinkedHashMap<>(Map.of("id", id, "status", "Approved"));
        refunds.add(r);
        return ResponseEntity.ok(ApiResponse.success("Refund approved", r));
    }

    @PatchMapping("/refunds/{id}/reject")
    public ResponseEntity<ApiResponse<Map<String, Object>>> rejectRefund(@PathVariable String id, @RequestParam String reason) {
        for (Map<String, Object> r : refunds) {
            if (id.equals(r.get("id"))) {
                r.put("status", "Rejected");
                r.put("rejectionReason", reason);
                return ResponseEntity.ok(ApiResponse.success("Refund rejected", r));
            }
        }
        Map<String, Object> r = new LinkedHashMap<>(Map.of("id", id, "status", "Rejected", "rejectionReason", reason));
        refunds.add(r);
        return ResponseEntity.ok(ApiResponse.success("Refund rejected", r));
    }

    // ─── Credit Profiles ────────────────────────────────────────────────────
    @GetMapping("/credit-profiles")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getCreditProfiles() {
        return ResponseEntity.ok(ApiResponse.success("Credit profiles retrieved", creditProfiles));
    }

    @PostMapping("/credit-profiles")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createCreditProfile(@RequestBody Map<String, Object> profile) {
        creditProfiles.add(profile);
        return ResponseEntity.ok(ApiResponse.success("Credit profile created", profile));
    }

    // ─── Subscriptions ──────────────────────────────────────────────────────
    @GetMapping("/subscriptions")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getSubscriptions() {
        return ResponseEntity.ok(ApiResponse.success("Subscriptions retrieved", subscriptions));
    }

    @PostMapping("/subscriptions")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createSubscription(@RequestBody Map<String, Object> sub) {
        subscriptions.add(sub);
        return ResponseEntity.ok(ApiResponse.success("Subscription created", sub));
    }

    @PatchMapping("/subscriptions/{id}/cancel")
    public ResponseEntity<ApiResponse<Void>> cancelSubscription(@PathVariable String id) {
        subscriptions.forEach(s -> {
            if (id.equals(s.get("id"))) s.put("status", "Cancelled");
        });
        return ResponseEntity.ok(ApiResponse.success("Subscription cancelled", null));
    }

    // ─── Security Deposits ──────────────────────────────────────────────────
    @GetMapping("/security-deposits")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getSecurityDeposits() {
        return ResponseEntity.ok(ApiResponse.success("Security deposits retrieved", securityDeposits));
    }

    @PostMapping("/security-deposits")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createSecurityDeposit(@RequestBody Map<String, Object> dep) {
        securityDeposits.add(dep);
        return ResponseEntity.ok(ApiResponse.success("Security deposit recorded", dep));
    }

    // ─── Roles & Departments ────────────────────────────────────────────────
    @GetMapping("/roles")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getRoles() {
        return ResponseEntity.ok(ApiResponse.success("Roles retrieved", roles));
    }

    @PostMapping("/roles")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createRole(@RequestBody Map<String, Object> role) {
        roles.add(role);
        return ResponseEntity.ok(ApiResponse.success("Role created", role));
    }

    @GetMapping("/departments")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getDepartments() {
        return ResponseEntity.ok(ApiResponse.success("Departments retrieved", departments));
    }

    @PostMapping("/departments")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createDepartment(@RequestBody Map<String, Object> dept) {
        departments.add(dept);
        return ResponseEntity.ok(ApiResponse.success("Department created", dept));
    }

    // ─── Settings ───────────────────────────────────────────────────────────
    @GetMapping("/settings")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSettings() {
        return ResponseEntity.ok(ApiResponse.success("Settings retrieved", settings));
    }

    @PutMapping("/settings")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateSettings(@RequestBody Map<String, Object> updated) {
        settings.putAll(updated);
        return ResponseEntity.ok(ApiResponse.success("Settings updated successfully", settings));
    }

    // ─── Notifications ──────────────────────────────────────────────────────
    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getNotifications() {
        return ResponseEntity.ok(ApiResponse.success("Notifications retrieved", notifications));
    }

    @PostMapping("/notifications")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createNotification(@RequestBody Map<String, Object> notif) {
        Map<String, Object> item = new LinkedHashMap<>(notif);
        if (!item.containsKey("id")) {
            item.put("id", "NOTIF-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        if (!item.containsKey("timestamp")) {
            item.put("timestamp", LocalDateTime.now().toString());
        }
        if (!item.containsKey("read")) {
            item.put("read", false);
        }
        notifications.add(0, item);
        return ResponseEntity.ok(ApiResponse.success("Notification created", item));
    }

    @PatchMapping("/notifications/{id}/read")
    public ResponseEntity<ApiResponse<Void>> markNotificationRead(@PathVariable String id) {
        notifications.forEach(n -> {
            if (id.equals(n.get("id"))) n.put("read", true);
        });
        return ResponseEntity.ok(ApiResponse.success("Notification marked read", null));
    }

    @PatchMapping("/notifications/read-all")
    public ResponseEntity<ApiResponse<Void>> markAllNotificationsRead() {
        notifications.forEach(n -> n.put("read", true));
        return ResponseEntity.ok(ApiResponse.success("All notifications marked read", null));
    }

    @DeleteMapping("/notifications/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteNotification(@PathVariable String id) {
        notifications.removeIf(n -> id.equals(n.get("id")));
        return ResponseEntity.ok(ApiResponse.success("Notification deleted", null));
    }

    @DeleteMapping("/notifications/clear")
    public ResponseEntity<ApiResponse<Void>> clearAllNotifications() {
        notifications.clear();
        return ResponseEntity.ok(ApiResponse.success("All notifications cleared", null));
    }

    // ─── Delivery Orders, Fuel, Maintenance, Return Cylinders, Trips ─────────
    @GetMapping("/delivery-orders")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getDeliveryOrders() {
        return ResponseEntity.ok(ApiResponse.success("Delivery orders retrieved", deliveryOrders));
    }

    @PostMapping("/delivery-orders")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createDeliveryOrder(@RequestBody Map<String, Object> order) {
        deliveryOrders.add(order);
        return ResponseEntity.ok(ApiResponse.success("Delivery order created", order));
    }

    @GetMapping("/fuel-logs")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getFuelLogs() {
        return ResponseEntity.ok(ApiResponse.success("Fuel logs retrieved", fuelLogs));
    }

    @PostMapping("/fuel-logs")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createFuelLog(@RequestBody Map<String, Object> log) {
        fuelLogs.add(log);
        return ResponseEntity.ok(ApiResponse.success("Fuel log created", log));
    }

    @GetMapping("/maintenance-logs")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMaintenanceLogs() {
        return ResponseEntity.ok(ApiResponse.success("Maintenance logs retrieved", maintenanceLogs));
    }

    @PostMapping("/maintenance-logs")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createMaintenanceLog(@RequestBody Map<String, Object> log) {
        maintenanceLogs.add(log);
        return ResponseEntity.ok(ApiResponse.success("Maintenance log created", log));
    }

    @GetMapping("/return-cylinders")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getReturnCylinders() {
        return ResponseEntity.ok(ApiResponse.success("Return cylinders retrieved", returnCylinders));
    }

    @PostMapping("/return-cylinders")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createReturnCylinder(@RequestBody Map<String, Object> item) {
        returnCylinders.add(item);
        return ResponseEntity.ok(ApiResponse.success("Return cylinder created", item));
    }

    @GetMapping("/trips")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTrips() {
        return ResponseEntity.ok(ApiResponse.success("Trips retrieved", trips));
    }

    @PostMapping("/trips")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createTrip(@RequestBody Map<String, Object> trip) {
        trips.add(trip);
        return ResponseEntity.ok(ApiResponse.success("Trip created", trip));
    }

    // ─── CMS Additions ──────────────────────────────────────────────────────
    @GetMapping("/cms/homepage")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCmsHomepage() {
        return ResponseEntity.ok(ApiResponse.success("Homepage CMS retrieved", homepageCms));
    }

    @PutMapping("/cms/homepage")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateCmsHomepage(@RequestBody Map<String, Object> data) {
        homepageCms.putAll(data);
        return ResponseEntity.ok(ApiResponse.success("Homepage CMS updated", homepageCms));
    }

    @GetMapping("/cms/about")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCmsAbout() {
        return ResponseEntity.ok(ApiResponse.success("About CMS retrieved", aboutCms));
    }

    @PutMapping("/cms/about")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateCmsAbout(@RequestBody Map<String, Object> data) {
        aboutCms.putAll(data);
        return ResponseEntity.ok(ApiResponse.success("About CMS updated", aboutCms));
    }

    @GetMapping("/cms/services")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getCmsServices() {
        return ResponseEntity.ok(ApiResponse.success("CMS Services retrieved", cmsServices));
    }

    @PostMapping("/cms/services")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createCmsService(@RequestBody Map<String, Object> s) {
        cmsServices.add(s);
        return ResponseEntity.ok(ApiResponse.success("CMS Service created", s));
    }
}
