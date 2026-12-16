"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function ServicesList() {
  const [services, setServices] = useState([]);

  useEffect(() => {
    async function loadServices() {
      const { data } = await supabase
        .from("services")
        .select("*")
        .order("created_at", { ascending: false });

      if (data) setServices(data);
    }
    loadServices();
  }, []);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {services.map((service) => (
        <div
          key={service.id}
          className="overflow-hidden rounded-xl border bg-white p-4 shadow-sm"
        >
          <img
            src={service.image_url || "/placeholder.jpg"}
            alt={service.name}
            className="mb-3 h-44 w-full rounded-lg object-cover"
          />
          <span className="text-xs text-gray-500">
            {service.category} • {service.duration_minutes} dk
          </span>
          <h3 className="mt-1 text-lg font-semibold">{service.name}</h3>
          {service.description && (
            <p className="mt-1 text-sm text-gray-600">{service.description}</p>
          )}
          <p className="mt-2 font-bold">{service.price} TL</p>
        </div>
      ))}
    </div>
  );
}