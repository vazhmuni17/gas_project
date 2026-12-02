export interface ContactFormData {
  fullName: string;
  emailAddress: string;
  mobileNumber: string;
  subject: string;
  message: string;
  agreeTerms: boolean;
}

export interface UploadedFileValidationState {
  progress: number;
  error: string | null;
}

export interface NewGasConnectionFormData {
  fullName: string;
  mobileNumber: string;
  emailAddress: string;
  dob: string;
  gender: string;
  houseNumber: string;
  streetAddress: string;
  areaLocality: string;
  landmark: string;
  city: string;
  state: string;
  pinCode: string;
  connectionType: string;
  cylindersCount: string;
  distributor: string;
  declarationConsent: boolean;
  declarationTerms: boolean;
  declarationPrivacy: boolean;
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidMobileNumber(value: string) {
  return /^\d{10}$/.test(value);
}

export function isValidPinCode(value: string) {
  return /^\d{6}$/.test(value);
}

export function isValidEmailOrMobile(value: string) {
  const trimmed = value.trim();
  return isValidEmail(trimmed) || isValidMobileNumber(trimmed);
}

export function validateContactFormData(formData: ContactFormData): string | null {
  if (!formData.fullName.trim()) return "Full Name is required.";
  if (!formData.emailAddress.trim()) return "Email Address is required.";
  if (!isValidEmail(formData.emailAddress.trim())) return "Please enter a valid email address.";
  if (!formData.mobileNumber.trim()) return "Mobile Number is required.";
  if (!isValidMobileNumber(formData.mobileNumber.trim())) return "Mobile Number must be exactly 10 digits.";
  if (!formData.subject.trim()) return "Subject is required.";
  if (!formData.message.trim()) return "Message is required.";
  if (!formData.agreeTerms) return "Please agree to the Privacy Policy and Terms & Conditions.";
  return null;
}

export function validateRegisterFormData(formData: {
  name: string;
  email: string;
  mobile: string;
  password: string;
  confirmPassword: string;
  pincode: string;
}) {
  if (!formData.name.trim()) return "Please enter your full name.";
  if (!formData.email.trim()) return "Please enter your email address.";
  if (!isValidEmail(formData.email.trim())) return "Please enter a valid email address.";
  if (!formData.mobile.trim()) return "Please enter your mobile number.";
  if (!isValidMobileNumber(formData.mobile.trim())) return "Mobile Number must be exactly 10 digits.";
  if (!formData.password) return "Please choose a password.";
  if (formData.password !== formData.confirmPassword) return "Passwords do not match.";
  if (formData.pincode.trim() && !isValidPinCode(formData.pincode.trim())) return "Pincode must be exactly 6 digits.";
  return null;
}

export function validateNewGasConnectionFormData(
  formData: NewGasConnectionFormData,
  files: {
    idProof?: UploadedFileValidationState | null;
    addressProof?: UploadedFileValidationState | null;
    photo?: UploadedFileValidationState | null;
  } = {},
): Record<string, string> {
  const errors: Record<string, string> = {};
  const trimmed = (value: string) => value.trim();

  const fullName = trimmed(formData.fullName);
  if (!fullName) errors.fullName = "Full Name is required.";
  else if (fullName.length < 3) errors.fullName = "Full Name must be at least 3 characters.";

  const mobileNumber = trimmed(formData.mobileNumber);
  if (!mobileNumber) errors.mobileNumber = "Mobile Number is required.";
  else if (!isValidMobileNumber(mobileNumber)) errors.mobileNumber = "Mobile Number must be exactly 10 digits.";

  const emailAddress = trimmed(formData.emailAddress);
  if (!emailAddress) errors.emailAddress = "Email Address is required.";
  else if (!isValidEmail(emailAddress)) errors.emailAddress = "Please enter a valid email address.";

  if (!trimmed(formData.dob)) errors.dob = "Date of Birth is required.";
  if (!trimmed(formData.gender)) errors.gender = "Gender is required.";
  if (!trimmed(formData.houseNumber)) errors.houseNumber = "House/Flat Number is required.";
  if (!trimmed(formData.streetAddress)) errors.streetAddress = "Street Address is required.";
  if (!trimmed(formData.areaLocality)) errors.areaLocality = "Area/Locality is required.";
  if (!trimmed(formData.city)) errors.city = "City is required.";
  if (!trimmed(formData.state)) errors.state = "State is required.";

  const pinCode = trimmed(formData.pinCode);
  if (!pinCode) errors.pinCode = "PIN Code is required.";
  else if (!/^\d{6}$/.test(pinCode)) errors.pinCode = "PIN Code must be exactly 6 digits.";

  if (!trimmed(formData.connectionType)) errors.connectionType = "Connection Type is required.";
  if (!trimmed(formData.cylindersCount)) errors.cylindersCount = "Number of cylinders is required.";
  if (!trimmed(formData.distributor)) errors.distributor = "Preferred distributor is required.";

  if (!formData.declarationConsent) errors.declarationConsent = "Please confirm the declaration consent.";
  if (!formData.declarationTerms) errors.declarationTerms = "Please agree to the Terms and Conditions.";
  if (!formData.declarationPrivacy) errors.declarationPrivacy = "Please agree to the Privacy Policy.";

  if (!files.idProof || files.idProof.error || files.idProof.progress < 100) {
    errors.idProof = "Identity Proof document is required.";
  }
  if (!files.addressProof || files.addressProof.error || files.addressProof.progress < 100) {
    errors.addressProof = "Address Proof document is required.";
  }
  if (!files.photo || files.photo.error || files.photo.progress < 100) {
    errors.photo = "Passport Size Photograph is required.";
  }

  return errors;
}
