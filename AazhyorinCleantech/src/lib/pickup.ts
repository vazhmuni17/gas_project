import { User } from "./auth";
import { isValidEmail, isValidMobileNumber } from "./form-validation";

export interface PickupFormData {
  fullName: string;
  mobileNumber: string;
  emailAddress: string;
  pickupAddress: string;
  city: string;
  state: string;
  pincode: string;
  typeOfWaste: string;
  approxQuantity: string;
  preferredDate: string;
  preferredTime: string;
}

export const defaultPickupFormData: PickupFormData = {
  fullName: "",
  mobileNumber: "",
  emailAddress: "",
  pickupAddress: "",
  city: "",
  state: "",
  pincode: "",
  typeOfWaste: "",
  approxQuantity: "",
  preferredDate: "",
  preferredTime: "",
};

const wasteCategoryMap: Record<string, string> = {
  "PETE Bottles": "PET_BOTTLES",
  "Containers / Hard Plastics": "PLASTIC_CONTAINERS",
  "Carry Bags / Films": "LDPE",
  "Mixed Household Plastics": "MIXED_PLASTICS",
  "Industrial / Bulk Plastics": "INDUSTRIAL_PLASTIC",
  PET_BOTTLES: "PET_BOTTLES",
  PLASTIC_CONTAINERS: "PLASTIC_CONTAINERS",
  LDPE: "LDPE",
  MIXED_PLASTICS: "MIXED_PLASTICS",
  INDUSTRIAL_PLASTIC: "INDUSTRIAL_PLASTIC",
};

const quantityWeightMap: Record<string, number> = {
  "Under 5 kg": 4,
  "5 - 20 kg": 12.5,
  "20 - 50 kg": 35,
  "Above 50 kg": 60,
};

function isValidPinCode(value: string) {
  return /^\d{6}$/.test(value);
}

export function validatePickupFormData(formData: PickupFormData): string | null {
  if (!formData.fullName.trim()) return "Full Name is required.";
  if (!formData.mobileNumber.trim()) return "Mobile Number is required.";
  if (!isValidMobileNumber(formData.mobileNumber.trim())) return "Mobile Number must be exactly 10 digits.";
  if (!formData.pickupAddress.trim()) return "Pickup Address is required.";
  if (!formData.city.trim()) return "City is required.";
  if (!formData.state.trim()) return "State is required.";
  if (!formData.pincode.trim()) return "Pincode is required.";
  if (!isValidPinCode(formData.pincode.trim())) return "Pincode must be exactly 6 digits.";
  if (formData.emailAddress.trim() && !isValidEmail(formData.emailAddress.trim())) return "Please enter a valid email address.";
  if (!formData.typeOfWaste.trim()) return "Type of Waste is required.";
  if (!formData.approxQuantity.trim()) return "Approximate Quantity is required.";
  if (!formData.preferredDate.trim()) return "Preferred Pickup Date is required.";
  if (!formData.preferredTime.trim()) return "Preferred Pickup Time is required.";
  return null;
}

export function mapPickupFormDataToRequestBody(
  formData: PickupFormData,
  user?: User | null,
): Record<string, unknown> {
  const customerId = user?.customerId || formData.emailAddress || formData.mobileNumber || `GUEST-${Date.now()}`;
  const emailAddress = formData.emailAddress?.trim() || user?.email || "";

  return {
    customerId,
    customerName: formData.fullName,
    mobileNumber: formData.mobileNumber,
    email: emailAddress,
    address: formData.pickupAddress,
    city: formData.city,
    state: formData.state,
    pincode: formData.pincode,
    area: formData.pickupAddress,
    wasteCategory: wasteCategoryMap[formData.typeOfWaste] || wasteCategoryMap[formData.typeOfWaste.trim()] || "MIXED_PLASTICS",
    estimatedWeight: quantityWeightMap[formData.approxQuantity] ?? 0,
    scheduledDate: formData.preferredDate,
    scheduledSlot: formData.preferredTime,
    paymentStatus: "PENDING",
    payoutStatus: "Pending",
  };
}
