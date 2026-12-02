import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Lock, Truck } from "lucide-react";

export function CTABand() {
  const [imgError, setImgError] = useState(false);

  return (
    <section className="container-page mt-20">
      <div className="relative overflow-hidden rounded-2xl bg-[color:var(--sage)] border border-border">
        <div className="grid md:grid-cols-[1fr_auto] items-center gap-8 p-8 md:p-10">
          <div className="flex items-center gap-6">
            {imgError ? (
              <div className="hidden md:flex h-32 w-44 items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 text-gray-400 text-[10px] font-bold text-center p-2 uppercase">
                Replace with /images/about/earth.png
              </div>
            ) : (
              <img
                src="/images/about/earth.png"
                alt="Hands holding a green earth"
                loading="lazy"
                onError={() => setImgError(true)}
                className="hidden md:block h-32 w-44 object-cover rounded-xl"
              />
            )}
            <div>
              <h3 className="section-title">Let's Work Together For A Cleaner, Greener Future.</h3>
              <p className="text-muted-foreground mt-2 max-w-xl text-sm">
                Book an EcoFuel cylinder or schedule a plastic waste pickup — we make sustainability
                effortless.
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/ecofuel-cylinders" className="btn-primary btn-primary-hover justify-center">
              <Lock className="h-4 w-4" /> Book Now
            </Link>
            <Link
              to="/plastic-waste-collection"
              className="btn-outline btn-outline-hover justify-center"
            >
              <Truck className="h-4 w-4" /> Schedule Pickup
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
