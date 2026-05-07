"use client";

import { useEffect, useRef } from "react";
import type { RoutePoint } from "@/features/executives/services/executive.service";

declare const google: any;

type RoutesMapProps = {
  coords: RoutePoint[];
};

export function RoutesMap({ coords }: RoutesMapProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;
    if (!coords.length) return;
    if (typeof window === "undefined" || typeof (window as any).google === "undefined") return;

    const center = coords[0];

    const map = new google.maps.Map(mapRef.current, {
      center,
      zoom: 15,
      streetViewControl: true,
    });

    const polyLine = new google.maps.Polyline({
      path: coords,
      geodesic: true,
      strokeColor: "#225f93",
      strokeOpacity: 1.0,
      strokeWeight: 4,
    });
    polyLine.setMap(map);

    new google.maps.Marker({
      label: "S",
      title: "Source",
      position: coords[0],
      map,
      animation: google.maps.Animation.DROP,
    });

    new google.maps.Marker({
      label: "D",
      title: "Destination",
      position: coords[coords.length - 1],
      map,
      animation: google.maps.Animation.DROP,
    });
  }, [coords]);

  return <div ref={mapRef} style={{ width: "100%", height: "100%" }} />;
}

