import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const liveVehicleIcon = L.divIcon({
  className: 'agrismart-live-marker',
  html: `
    <div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
      <span style="position:absolute;width:28px;height:28px;border-radius:9999px;background:rgba(14,165,233,0.35);animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></span>
      <span style="position:relative;width:16px;height:16px;border-radius:9999px;background:#0284c7;border:3px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></span>
    </div>
  `,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

function SmoothMapFollower({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords?.lat && coords?.lng) {
      map.panTo([coords.lat, coords.lng], { animate: true, duration: 1.0 });
    }
  }, [coords?.lat, coords?.lng, map]);
  return null;
}

export default function ShipmentMap({ shipment, gpsHistory = [] }) {
  const start = shipment?.startCoords || { lat: 18.1019, lng: 78.8521 };
  const targetCurrent = shipment?.currentCoords || start;
  const dest = shipment?.destCoords || { lat: 13.0694, lng: 80.1948 };

  // Smoothly interpolate vehicle marker coordinates on telemetry updates
  const [animatedPos, setAnimatedPos] = useState(targetCurrent);

  useEffect(() => {
    const startLat = animatedPos.lat;
    const startLng = animatedPos.lng;
    const endLat = targetCurrent.lat;
    const endLng = targetCurrent.lng;

    if (Math.abs(startLat - endLat) < 0.0001 && Math.abs(startLng - endLng) < 0.0001) {
      return;
    }

    const duration = 900;
    const startedAt = performance.now();
    let frameId = null;

    const step = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedPos({
        lat: startLat + (endLat - startLat) * eased,
        lng: startLng + (endLng - startLng) * eased,
      });
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => frameId && cancelAnimationFrame(frameId);
  }, [targetCurrent.lat, targetCurrent.lng]);

  const polylinePositions = useMemo(() => {
    if (gpsHistory.length > 0) {
      return gpsHistory.map((p) => [p.lat, p.lng]);
    }
    return [
      [start.lat, start.lng],
      [animatedPos.lat, animatedPos.lng],
    ];
  }, [gpsHistory, start, animatedPos]);

  const plannedLine = [
    [animatedPos.lat, animatedPos.lng],
    [dest.lat, dest.lng],
  ];

  return (
    <div className="h-[360px] w-full overflow-hidden rounded-2xl border-2 border-slate-200 shadow-sm">
      <MapContainer center={[targetCurrent.lat, targetCurrent.lng]} zoom={6} className="h-full w-full" scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <SmoothMapFollower coords={targetCurrent} />

        <Marker position={[start.lat, start.lng]}>
          <Popup>
            <strong>Origin:</strong> {shipment?.startLocation}
          </Popup>
        </Marker>

        <Marker position={[animatedPos.lat, animatedPos.lng]} icon={liveVehicleIcon}>
          <Popup>
            <strong>Current Vehicle ({shipment?.vehicleNumber}):</strong>
            <br />
            Temp: {shipment?.latestTelemetry?.temperature}°C | Status: {shipment?.status}
          </Popup>
        </Marker>

        <Marker position={[dest.lat, dest.lng]}>
          <Popup>
            <strong>Destination:</strong> {shipment?.destination}
          </Popup>
        </Marker>

        <Polyline positions={polylinePositions} pathOptions={{ color: '#059669', weight: 5 }} />
        <Polyline positions={plannedLine} pathOptions={{ color: '#0284c7', weight: 3, dashArray: '8 8' }} />
      </MapContainer>
    </div>
  );
}
