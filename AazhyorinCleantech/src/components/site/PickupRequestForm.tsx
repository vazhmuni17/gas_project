import React, { useState } from "react";
import { Truck, ArrowRight, Calendar } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { websiteApi } from "@/lib/api";
import {
  defaultPickupFormData,
  mapPickupFormDataToRequestBody,
  validatePickupFormData,
} from "@/lib/pickup";

export const PickupRequestForm: React.FC = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState(defaultPickupFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    if (name === "mobileNumber") {
      const digits = value.replace(/\D/g, "").slice(0, 10);
      setFormData((prev) => ({ ...prev, mobileNumber: digits }));
      return;
    }

    if (name === "pincode") {
      const digits = value.replace(/\D/g, "").slice(0, 6);
      setFormData((prev) => ({ ...prev, pincode: digits }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validatePickupFormData(formData);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = mapPickupFormDataToRequestBody(formData, user);
      await websiteApi.schedulePlasticPickup(payload);
      toast.success("Pickup request scheduled successfully! Our team will contact you soon.");
      setFormData(defaultPickupFormData);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to schedule pickup. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClasses =
    "w-full h-11 rounded-lg border border-[#D8E2DA] bg-white px-3.5 text-xs text-[#222222] placeholder-[#222222]/40 outline-none transition focus:border-[#0B6B37] focus:ring-2 focus:ring-[#0B6B37]/15 appearance-none";

  return (
    <div className="rounded-[20px] bg-[#EEF8EE]/60 border border-[#D8E2DA] p-7 md:p-8 shadow-sm flex flex-col justify-between h-full hover:shadow-md transition-shadow duration-300">
      <form onSubmit={handleSubmit} className="flex flex-col h-full justify-between">
        <div>
          {/* Header */}
          <h2 className="font-condensed font-extrabold text-[22px] tracking-wide text-[#084E2A] uppercase mb-6">
            Schedule a Plastic Waste Pickup
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Full Name */}
            <div>
              <label className="block text-[11px] font-bold text-[#084E2A] uppercase mb-1.5">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your name"
                className={inputClasses}
              />
            </div>

            {/* Mobile Number */}
            <div>
              <label className="block text-[11px] font-bold text-[#084E2A] uppercase mb-1.5">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="mobileNumber"
                value={formData.mobileNumber}
                onChange={handleChange}
                placeholder="Enter mobile number"
                className={inputClasses}
              />
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-[11px] font-bold text-[#084E2A] uppercase mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                name="emailAddress"
                value={formData.emailAddress}
                onChange={handleChange}
                placeholder="Enter email address"
                className={inputClasses}
              />
            </div>
          </div>

          {/* Pickup Address */}
          <div className="mt-4">
            <label className="block text-[11px] font-bold text-[#084E2A] uppercase mb-1.5">
              Pickup Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="pickupAddress"
              value={formData.pickupAddress}
              onChange={handleChange}
              placeholder="House / Street / Area"
              className={inputClasses}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            {/* City */}
            <div className="relative">
              <label className="block text-[11px] font-bold text-[#084E2A] uppercase mb-1.5">
                City <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className={inputClasses}
                >
                  <option value="">Select City</option>
                  <option value="Coimbatore">Coimbatore</option>
                  <option value="Chennai">Chennai</option>
                  <option value="Bangalore">Bangalore</option>
                  <option value="Kochi">Kochi</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#084E2A]/70">
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* State */}
            <div className="relative">
              <label className="block text-[11px] font-bold text-[#084E2A] uppercase mb-1.5">
                State <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className={inputClasses}
                >
                  <option value="">Select State</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Kerala">Kerala</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#084E2A]/70">
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Pincode */}
            <div>
              <label className="block text-[11px] font-bold text-[#084E2A] uppercase mb-1.5">
                Pincode <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                placeholder="Enter Pincode"
                className={inputClasses}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            {/* Type of Waste */}
            <div className="relative">
              <label className="block text-[11px] font-bold text-[#084E2A] uppercase mb-1.5">
                Type of Waste <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  name="typeOfWaste"
                  value={formData.typeOfWaste}
                  onChange={handleChange}
                  className={inputClasses}
                >
                  <option value="">Select Waste Type</option>
                  <option value="PETE Bottles">PETE Bottles</option>
                  <option value="Containers/Hard Plastics">Containers / Hard Plastics</option>
                  <option value="Carry Bags/Films">Carry Bags / Films</option>
                  <option value="Mixed Domestic">Mixed Domestic Waste</option>
                  <option value="Industrial/Commercial">Industrial / Commercial</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#084E2A]/70">
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Approx. Quantity */}
            <div className="relative">
              <label className="block text-[11px] font-bold text-[#084E2A] uppercase mb-1.5">
                Approx. Quantity <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  name="approxQuantity"
                  value={formData.approxQuantity}
                  onChange={handleChange}
                  className={inputClasses}
                >
                  <option value="">Select Quantity</option>
                  <option value="Under 5 kg">Under 5 kg</option>
                  <option value="5 - 20 kg">5 - 20 kg</option>
                  <option value="20 - 50 kg">20 - 50 kg</option>
                  <option value="Above 50 kg">Above 50 kg</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#084E2A]/70">
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Preferred Date */}
            <div className="relative">
              <label className="block text-[11px] font-bold text-[#084E2A] uppercase mb-1.5">
                Preferred Date <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  name="preferredDate"
                  value={formData.preferredDate}
                  onChange={handleChange}
                  className={`${inputClasses} pr-10`}
                />
                <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#084E2A]/70">
                  <Calendar className="h-4.5 w-4.5" strokeWidth={1.8} />
                </div>
              </div>
            </div>

            {/* Preferred Time */}
            <div className="relative">
              <label className="block text-[11px] font-bold text-[#084E2A] uppercase mb-1.5">
                Preferred Time <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  name="preferredTime"
                  value={formData.preferredTime}
                  onChange={handleChange}
                  className={inputClasses}
                >
                  <option value="">Select Time Slot</option>
                  <option value="9AM - 12PM">Morning (9AM - 12PM)</option>
                  <option value="12PM - 3PM">Noon (12PM - 3PM)</option>
                  <option value="3PM - 6PM">Evening (3PM - 6PM)</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#084E2A]/70">
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Schedule Pickup Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 w-full h-[52px] rounded-xl bg-[#FFC629] text-[#123D27] font-sans font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#ffd14d] active:scale-[0.98] transition-all shadow-md hover:shadow-lg duration-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Truck className="w-5 h-5 flex-shrink-0" strokeWidth={2} />
          <span>{isSubmitting ? "Scheduling..." : "Schedule Pickup"}</span>
          <ArrowRight className="w-4.5 h-4.5 flex-shrink-0" strokeWidth={2.5} />
        </button>
      </form>
    </div>
  );
};
