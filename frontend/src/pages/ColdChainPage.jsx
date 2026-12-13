import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { QRCodeSVG } from 'qrcode.react';
import {
  Truck,
  Thermometer,
  Droplets,
  Wind,
  MapPin,
  BatteryCharging,
  Wifi,
  Plus,
  Warehouse,
  FileText,
  QrCode,
} from 'lucide-react';
import KpiCard from '../components/KpiCard';
import StatusBadge from '../components/StatusBadge';
import ShipmentMap from '../components/ShipmentMap';
import { api } from '../services/api';

export default function ColdChainPage() {
  const { t } = useTranslation();
  const [shipments, setShipments] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [gpsHistory, setGpsHistory] = useState([]);
  const [storageUnits, setStorageUnits] = useState([]);
  const [showCreateShipment, setShowCreateShipment] = useState(false);
  const [showCreateStorage, setShowCreateStorage] = useState(false);
  const [createdShipment, setCreatedShipment] = useState(null);

  const [shipForm, setShipForm] = useState({
    shipmentId: '',
    farmerName: 'Ramesh Reddy',
    mobileNumber: '+919876543210',
    produceType: 'Organic Tomatoes',
    quantity: '1,500 kg',
    startLocation: 'Hyderabad, Telangana',
    destination: 'Bengaluru, Karnataka',
    vehicleNumber: 'TS-09-TR-5511',
    deviceId: 'ESP32-CC-205',
    expectedDeliveryDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
  });

  const [storageForm, setStorageForm] = useState({
    name: 'Storage Room E – Grapes',
    crop: 'Grapes',
    deviceId: 'ESP32-CC-108',
    minTemp: 0,
    maxTemp: 2,
    minHumidity: 90,
    maxHumidity: 95,
    maxEthylene: 2.0,
    capacityTons: 20,
  });

  const loadData = useCallback(async () => {
    const [shipRes, storRes] = await Promise.all([api.listShipments(), api.listStorageUnits()]);
    const list = shipRes.shipments || [];
    setShipments(list);
    setStorageUnits(storRes.storageUnits || []);

    const activeId = selectedId || list[0]?.id;
    if (activeId) {
      setSelectedId(activeId);
      const locRes = await api.getShipmentLocations(activeId);
      setGpsHistory(locRes.locations || []);
    }
  }, [selectedId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeShipment = shipments.find((s) => s.id === selectedId) || shipments[0];
  const tel = activeShipment?.latestTelemetry || {
    temperature: 4.2,
    humidity: 88,
    ethylenePpm: 1.8,
    battery: 82,
    connectivity: '4G LTE + GPS',
    timestamp: new Date().toISOString(),
  };

  const handleCreateShipment = async (e) => {
    e.preventDefault();
    const res = await api.createShipment(shipForm);
    setCreatedShipment(res.shipment);
    setSelectedId(res.shipment.id);
    setShowCreateShipment(false);
    loadData();
  };

  const handleCreateStorage = async (e) => {
    e.preventDefault();
    await api.createStorageUnit(storageForm);
    setShowCreateStorage(false);
    loadData();
  };

  const qrUrl = activeShipment
    ? `${window.location.origin}/reports/${activeShipment.id}?public=true`
    : window.location.origin;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t('coldChain.title')}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time reefer transport GPS tracking, ethylene ripening monitoring & cold storage rooms.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowCreateShipment(!showCreateShipment)}
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-700 px-5 py-3 text-sm font-extrabold text-white shadow hover:bg-emerald-800"
          >
            <Plus className="h-5 w-5" />
            {t('coldChain.createShipment')}
          </button>
          {activeShipment && (
            <Link
              to={`/reports/${activeShipment.id}`}
              className="inline-flex items-center gap-2 rounded-2xl bg-sky-700 px-5 py-3 text-sm font-extrabold text-white shadow hover:bg-sky-800"
            >
              <FileText className="h-5 w-5" />
              {t('nav.reports')}
            </Link>
          )}
        </div>
      </div>

      {/* Newly Created Shipment QR Confirmation Banner */}
      {createdShipment && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-5">
          <div>
            <span className="rounded-full bg-emerald-700 px-3 py-1 text-xs font-extrabold text-white">
              Shipment Created & QR Generated
            </span>
            <h3 className="mt-2 text-lg font-extrabold text-emerald-950">
              Tracking ID: {createdShipment.trackingId}
            </h3>
            <p className="text-sm text-emerald-900">
              {createdShipment.produceType} ({createdShipment.quantity}) • {createdShipment.startLocation} → {createdShipment.destination}
            </p>
          </div>
          <div className="rounded-xl bg-white p-2 shadow">
            <QRCodeSVG value={`${window.location.origin}/reports/${createdShipment.id}?public=true`} size={88} />
          </div>
        </div>
      )}

      {/* A. Create New Shipment Form */}
      {showCreateShipment && (
        <form onSubmit={handleCreateShipment} className="rounded-2xl border-2 border-emerald-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-900">A. {t('coldChain.createShipment')}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input type="text" placeholder="Custom Shipment ID (optional)" value={shipForm.shipmentId} onChange={(e) => setShipForm({ ...shipForm, shipmentId: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-3 text-sm" />
            <input type="text" required placeholder="Farmer Name" value={shipForm.farmerName} onChange={(e) => setShipForm({ ...shipForm, farmerName: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-3 text-sm font-bold" />
            <input type="tel" required placeholder="Mobile Number" value={shipForm.mobileNumber} onChange={(e) => setShipForm({ ...shipForm, mobileNumber: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-3 text-sm font-bold" />
            <input type="text" required placeholder="Fruit / Vegetable Type" value={shipForm.produceType} onChange={(e) => setShipForm({ ...shipForm, produceType: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-3 text-sm font-bold" />
            <input type="text" required placeholder="Quantity (e.g., 1,500 kg)" value={shipForm.quantity} onChange={(e) => setShipForm({ ...shipForm, quantity: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-3 text-sm" />
            <input type="text" required placeholder="Starting Location" value={shipForm.startLocation} onChange={(e) => setShipForm({ ...shipForm, startLocation: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-3 text-sm font-bold" />
            <input type="text" required placeholder="Destination" value={shipForm.destination} onChange={(e) => setShipForm({ ...shipForm, destination: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-3 text-sm font-bold" />
            <input type="text" required placeholder="Vehicle Number" value={shipForm.vehicleNumber} onChange={(e) => setShipForm({ ...shipForm, vehicleNumber: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-3 font-mono text-sm font-bold" />
            <input type="text" required placeholder="Storage Device ID" value={shipForm.deviceId} onChange={(e) => setShipForm({ ...shipForm, deviceId: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-3 font-mono text-sm font-bold" />
            <input type="date" required value={shipForm.expectedDeliveryDate} onChange={(e) => setShipForm({ ...shipForm, expectedDeliveryDate: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-3 text-sm" />
          </div>
          <div className="mt-4 flex gap-3">
            <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-extrabold text-white">
              <QrCode className="h-4 w-4" />
              {t('coldChain.generateQr')}
            </button>
            <button type="button" onClick={() => setShowCreateShipment(false)} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Shipment Selector Pills */}
      {shipments.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {shipments.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedId(s.id)}
              className={`flex items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold transition ${
                activeShipment?.id === s.id
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300'
              }`}
            >
              <Truck className="h-4 w-4" />
              <span>{s.trackingId}</span>
              <span className="text-xs opacity-80">({s.produceType})</span>
            </button>
          ))}
        </div>
      )}

      {/* B. Live Cold Chain Telemetry */}
      <section>
        <h2 className="mb-3 text-lg font-extrabold text-slate-900">B. {t('coldChain.liveTelemetry')}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <KpiCard title={t('dashboard.temperature')} value={tel.temperature} unit="°C" icon={Thermometer} status={tel.temperature > (activeShipment?.maxTemp ?? 8) ? 'Critical' : 'Normal'} accent="sky" />
          <KpiCard title={t('dashboard.humidity')} value={tel.humidity} unit="%" icon={Droplets} status="Normal" accent="emerald" />
          <KpiCard title={t('coldChain.ethyleneGas')} value={tel.ethylenePpm} unit="ppm" icon={Wind} status={tel.ethylenePpm > (activeShipment?.maxEthylene ?? 3.5) ? 'Warning' : 'Normal'} accent="amber" />
          <KpiCard
            title={t('coldChain.gpsCoords')}
            value={`${activeShipment?.currentCoords?.lat?.toFixed(2) || '16.51'}, ${activeShipment?.currentCoords?.lng?.toFixed(2) || '80.65'}`}
            icon={MapPin}
            status={activeShipment?.status || 'In Transit'}
            accent="emerald"
          />
          <KpiCard title={t('coldChain.battery')} value={tel.battery} unit="%" icon={BatteryCharging} status={tel.battery < 20 ? 'Warning' : 'Normal'} accent="emerald" />
          <KpiCard title={t('coldChain.connectivity')} value={tel.connectivity || '4G LTE'} icon={Wifi} status="Online" accent="sky" />
        </div>
      </section>

      {/* C. Shipment Tracking Map + QR Card */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-slate-900">C. {t('coldChain.trackingMap')}</h2>
            <div className="flex items-center gap-2">
              <StatusBadge status={activeShipment?.status || 'In Transit'} />
              <span className="text-xs font-medium text-slate-500">
                Last GPS: {new Date(tel.timestamp || Date.now()).toLocaleTimeString()}
              </span>
            </div>
          </div>
          <ShipmentMap shipment={activeShipment} gpsHistory={gpsHistory} />
        </div>

        {/* QR Traceability & Route Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Shipment Traceability QR</h3>
            <p className="mt-1 text-xs text-slate-500">Buyers can scan this QR code to verify cold chain integrity.</p>
            <div className="mt-4 flex justify-center rounded-2xl border border-slate-100 bg-slate-50 p-5">
              <QRCodeSVG value={qrUrl} size={156} />
            </div>
            {activeShipment && (
              <div className="mt-4 space-y-1.5 text-sm">
                <div><strong>Tracking ID:</strong> <span className="font-mono">{activeShipment.trackingId}</span></div>
                <div><strong>Vehicle:</strong> {activeShipment.vehicleNumber}</div>
                <div><strong>Route:</strong> {activeShipment.startLocation} → {activeShipment.destination}</div>
                <div><strong>Expected Delivery:</strong> {activeShipment.expectedDeliveryDate}</div>
              </div>
            )}
          </div>
          {activeShipment && (
            <Link
              to={`/reports/${activeShipment.id}`}
              className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-extrabold text-white hover:bg-slate-800"
            >
              <FileText className="h-4 w-4" />
              Open Full Buyer Report & PDF
            </Link>
          )}
        </div>
      </section>

      {/* D. Cold Storage Unit Management */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Warehouse className="h-6 w-6 text-emerald-700" />
            <h2 className="text-lg font-extrabold text-slate-900">D. {t('coldChain.storageUnits')}</h2>
          </div>
          <button
            type="button"
            onClick={() => setShowCreateStorage(!showCreateStorage)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-700 px-4 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-50"
          >
            <Plus className="h-4 w-4" />
            Add Storage Room
          </button>
        </div>

        {showCreateStorage && (
          <form onSubmit={handleCreateStorage} className="mt-4 grid gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-3">
            <input type="text" required placeholder="Room Name" value={storageForm.name} onChange={(e) => setStorageForm({ ...storageForm, name: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold" />
            <input type="text" required placeholder="Crop" value={storageForm.crop} onChange={(e) => setStorageForm({ ...storageForm, crop: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold" />
            <input type="number" placeholder="Max Temp (°C)" value={storageForm.maxTemp} onChange={(e) => setStorageForm({ ...storageForm, maxTemp: Number(e.target.value) })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-extrabold text-white sm:col-span-3">
              Save Cold Storage Unit
            </button>
          </form>
        )}

        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {storageUnits.map((unit) => (
            <div key={unit.id} className="rounded-2xl border-2 border-slate-200 p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-extrabold text-slate-900">{unit.name}</h3>
                <StatusBadge status={unit.status || 'Normal'} />
              </div>
              <p className="mt-1 font-mono text-xs text-slate-500">{unit.deviceId}</p>
              <div className="mt-3 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Temp:</span>
                  <span className="font-extrabold">{unit.temperature}°C <span className="text-xs font-normal text-slate-400">({unit.minTemp}–{unit.maxTemp}°C)</span></span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Humidity:</span>
                  <span className="font-extrabold">{unit.humidity}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Ethylene:</span>
                  <span className="font-extrabold">{unit.ethylenePpm} ppm</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
