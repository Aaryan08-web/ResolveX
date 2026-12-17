"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export interface MapMarkerItem {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
}

interface LeafletMapPickerProps {
  lat: number | null;
  lng: number | null;
  onSelectLocation?: (lat: number, lng: number) => void;
  markers?: MapMarkerItem[];
  heightClass?: string;
  interactivePin?: boolean;
}

export function LeafletMapPicker({
  lat,
  lng,
  onSelectLocation,
  markers = [],
  heightClass = "h-64",
  interactivePin = true,
}: LeafletMapPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const pinRef = useRef<import("leaflet").CircleMarker | null>(null);

  useEffect(() => {
    let active = true;
    let mapInstance: import("leaflet").Map | null = null;

    const initMap = async () => {
      if (!containerRef.current) return;
      const L = (await import("leaflet")).default;
      if (!active || !containerRef.current) return;

      const centerLat = lat ?? 20.5937;
      const centerLng = lng ?? 78.9629;
      const zoom = lat !== null && lng !== null ? 14 : 5;

      mapInstance = L.map(containerRef.current).setView(
        [centerLat, centerLng],
        zoom
      );
      mapRef.current = mapInstance;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(mapInstance);

      if (interactivePin && lat !== null && lng !== null) {
        pinRef.current = L.circleMarker([lat, lng], {
          radius: 9,
          color: "#0B1F3A",
          weight: 2,
          fillColor: "#2563EB",
          fillOpacity: 0.9,
        }).addTo(mapInstance);
      }

      if (interactivePin && onSelectLocation) {
        mapInstance.on("click", (e: import("leaflet").LeafletMouseEvent) => {
          const clickedLat = Number(e.latlng.lat.toFixed(6));
          const clickedLng = Number(e.latlng.lng.toFixed(6));
          if (pinRef.current) {
            pinRef.current.setLatLng([clickedLat, clickedLng]);
          } else if (mapInstance) {
            pinRef.current = L.circleMarker([clickedLat, clickedLng], {
              radius: 9,
              color: "#0B1F3A",
              weight: 2,
              fillColor: "#2563EB",
              fillOpacity: 0.9,
            }).addTo(mapInstance);
          }
          onSelectLocation(clickedLat, clickedLng);
        });
      }

      for (const m of markers) {
        L.circleMarker([m.lat, m.lng], {
          radius: 8,
          color: "#0D9488",
          weight: 2,
          fillColor: "#14B8A6",
          fillOpacity: 0.85,
        })
          .bindPopup(
            `<strong>${m.title}</strong>${m.subtitle ? `<br/><span>${m.subtitle}</span>` : ""}`
          )
          .addTo(mapInstance);
      }
    };

    initMap();

    return () => {
      active = false;
      if (mapInstance) {
        mapInstance.remove();
        mapRef.current = null;
        pinRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markers.length]);

  useEffect(() => {
    const updateCenter = async () => {
      if (!mapRef.current || lat === null || lng === null) return;
      const L = (await import("leaflet")).default;
      mapRef.current.setView([lat, lng], Math.max(mapRef.current.getZoom(), 14));
      if (interactivePin) {
        if (pinRef.current) {
          pinRef.current.setLatLng([lat, lng]);
        } else {
          pinRef.current = L.circleMarker([lat, lng], {
            radius: 9,
            color: "#0B1F3A",
            weight: 2,
            fillColor: "#2563EB",
            fillOpacity: 0.9,
          }).addTo(mapRef.current);
        }
      }
    };
    updateCenter();
  }, [lat, lng, interactivePin]);

  return (
    <div
      ref={containerRef}
      className={`w-full rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] overflow-hidden z-10 ${heightClass}`}
    />
  );
}
