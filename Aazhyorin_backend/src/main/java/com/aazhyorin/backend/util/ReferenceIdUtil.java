package com.aazhyorin.backend.util;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public class ReferenceIdUtil {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMdd");

    public static String getLocationCode(String city) {
        if (city == null || city.isBlank()) return "";
        String c = city.trim().toUpperCase();
        if (c.contains("CHENNAI")) return "CHN";
        if (c.contains("COIMBATORE")) return "CBE";
        if (c.contains("MADURAI")) return "MDU";
        if (c.contains("BANGALORE") || c.contains("BENGALURU")) return "BLR";
        if (c.contains("HYDERABAD")) return "HYD";
        if (c.contains("MUMBAI")) return "MUM";
        if (c.contains("KOCHI") || c.contains("COCHIN")) return "COK";
        if (c.contains("DELHI")) return "DEL";
        if (c.length() >= 3) return c.substring(0, 3);
        return "";
    }

    /**
     * Generates a Reference ID according to the Aazhyorin specification:
     * - Refill Booking: AZR-RF-YYYYMMDD-000001 or AZR-CHN-RF-YYYYMMDD-000001
     * - New Connection: AZR-NC-YYYYMMDD-000001 or AZR-CBE-NC-YYYYMMDD-000001
     * - Plastic Pickup: AZR-PP-YYYYMMDD-000001 or AZR-MDU-PP-YYYYMMDD-000001
     */
    public static String generateReferenceId(String serviceCode, long sequenceNumber) {
        String prefix = "AZR";
        String dateStr = LocalDate.now().format(DATE_FORMATTER);
        String seqStr = String.format("%06d", sequenceNumber);
        return String.format("%s-%s-%s-%s", prefix, serviceCode, dateStr, seqStr);
    }

    public static String generateReferenceId(String serviceCode, String city, long sequenceNumber) {
        return generateReferenceId(serviceCode, sequenceNumber);
    }
}
