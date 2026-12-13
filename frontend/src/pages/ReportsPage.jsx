import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { QRCodeSVG } from 'qrcode.react';
import { jsPDF } from 'jspdf';
import { Download, ShieldCheck, Clock, AlertTriangle, WifiOff } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import StatusBadge from '../components/StatusBadge';
import { api } from '../services/api';

export default function ReportsPage() {
  const { t } = useTranslation();
  const { shipmentId } = useParams();
  const [searchParams] = useSearchParams();
  const isPublic = searchParams.get('public') === 'true';

  const [report, setReport] = useState(null);
  const [shipments, setShipments] = useState([]);
  const [activeId, setActiveId] = useState(shipmentId || 'ship_101');

  useEffect(() => {
    if (!isPublic) {
      api.listShipments().then((res) => setShipments(res.shipments || [])).catch(() => {});
    }
  }, [isPublic]);

  useEffect(() => {
    api.getShipment(activeId, isPublic).then(setReport).catch(console.error);
  }, [activeId, isPublic]);

  const shipment = report?.shipment;
  const telemetry = report?.telemetryHistory || [];
  const gps = report?.gpsHistory || [];
  const alerts = report?.alerts || [];
  const summary = report?.traceabilitySummary;

  const chartData = telemetry.map((item) => ({
    time: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    Temp: item.temperature,
    Humidity: item.humidity,
    Ethylene: item.ethylenePpm,
  }));

  const handleDownloadPdf = () => {
    if (!shipment) return;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('AgriSmart 360 - Cold Chain Traceability Report', 14, 20);

    doc.setFontSize(11);
    doc.text(`Tracking ID: ${shipment.trackingId}`, 14, 34);
    doc.text(`Produce Type: ${shipment.produceType} (${shipment.quantity})`, 14, 42);
    doc.text(`Farmer: ${shipment.farmerName} | Contact: ${shipment.mobileNumber}`, 14, 50);
    doc.text(`Route: ${shipment.startLocation} -> ${shipment.destination}`, 14, 58);
    doc.text(`Vehicle: ${shipment.vehicleNumber} | Device ID: ${shipment.deviceId}`, 14, 66);
    doc.text(`Journey Duration: ${summary?.journeyDurationHours || 11} hours`, 14, 74);
    doc.text(`Latest Temperature: ${shipment.latestTelemetry?.temperature}°C | Humidity: ${shipment.latestTelemetry?.humidity}% | Ethylene: ${shipment.latestTelemetry?.ethylenePpm} ppm`, 14, 82);

    doc.setFontSize(13);
    doc.text('GPS Route Checkpoints:', 14, 96);
    doc.setFontSize(10);
    gps.slice(0, 8).forEach((pt, idx) => {
      doc.text(`${idx + 1}. ${pt.label || 'GPS'} (${pt.lat.toFixed(4)}, ${pt.lng.toFixed(4)}) - ${new Date(pt.timestamp).toLocaleString()}`, 14, 104 + idx * 7);
    });

    const alertStartY = 104 + Math.min(8, gps.length) * 7 + 10;
    doc.setFontSize(13);
    doc.text('Transit Alerts & Downtime Summary:', 14, alertStartY);
    doc.setFontSize(10);
    doc.text(`Alerts Triggered: ${alerts.length} | Sensor Downtime Events: ${(shipment.downtimeLogs || []).length}`, 14, alertStartY + 8);
    alerts.slice(0, 5).forEach((al, idx) => {
      doc.text(`- [${al.severity}] ${al.title}`, 14, alertStartY + 16 + idx * 7);
    });

    doc.save(`${shipment.trackingId}-Traceability-Report.pdf`);
  };

  if (!shipment) {
    return <div className="rounded-2xl bg-white p-8 text-center font-bold text-slate-600">Loading traceability report...</div>;
  }

  const qrUrl = `${window.location.origin}/reports/${shipment.id}?public=true`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
            <ShieldCheck className="h-4 w-4" />
            Verified Cold Chain Record
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">{t('reports.title')}</h1>
          <p className="text-sm text-slate-600">
            Tracking ID: <span className="font-mono font-bold text-slate-900">{shipment.trackingId}</span> • {shipment.produceType}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {shipments.length > 1 && (
            <select
              value={activeId}
              onChange={(e) => setActiveId(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold"
            >
              {shipments.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.trackingId} – {s.produceType}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-700 px-5 py-3 text-sm font-extrabold text-white shadow hover:bg-emerald-800"
          >
            <Download className="h-5 w-5" />
            {t('reports.downloadPdf')}
          </button>
        </div>
      </div>

      {/* Summary Cards + QR */}
      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <Clock className="h-4 w-4 text-emerald-700" />
            {t('reports.journeyDuration')}
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">{summary?.journeyDurationHours || 11} hrs</div>
          <div className="mt-1 text-xs text-slate-500">{shipment.startLocation} → {shipment.destination}</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            {t('reports.alertsInTransit')}
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">{alerts.length}</div>
          <div className="mt-1 text-xs text-slate-500">Auto-monitored with hysteresis</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <WifiOff className="h-4 w-4 text-slate-600" />
            {t('reports.downtimeLogs')}
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">{(shipment.downtimeLogs || []).length}</div>
          <div className="mt-1 text-xs text-slate-500">Buffered locally on ESP32 SD</div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
          <div>
            <div className="text-xs font-extrabold text-slate-700">Buyer QR Verify</div>
            <div className="mt-1 text-[11px] text-slate-500">Scan to open live proof</div>
          </div>
          <QRCodeSVG value={qrUrl} size={72} />
        </div>
      </div>

      {/* Telemetry Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-900">Temperature, Humidity & Ethylene History</h2>
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="time" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="Temp" stroke="#0284c7" strokeWidth={2.5} name="Temp (°C)" />
              <Line type="monotone" dataKey="Humidity" stroke="#059669" strokeWidth={2.5} name="Humidity (%)" />
              <Line type="monotone" dataKey="Ethylene" stroke="#d97706" strokeWidth={2.5} name="Ethylene (ppm)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* GPS Route Summary & Downtime Logs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-extrabold text-slate-900">GPS Route History</h3>
          <ul className="mt-3 space-y-2.5 text-sm">
            {gps.map((pt, i) => (
              <li key={pt.id || i} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5">
                <span className="font-bold text-slate-800">{pt.label || `Checkpoint ${i + 1}`}</span>
                <span className="font-mono text-xs text-slate-500">
                  {pt.lat.toFixed(4)}, {pt.lng.toFixed(4)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-extrabold text-slate-900">Alerts & Sensor Downtime Logs</h3>
          <div className="mt-3 space-y-2.5">
            {alerts.map((a) => (
              <div key={a.id} className="rounded-xl border border-slate-200 p-3 text-sm">
                <div className="flex items-center justify-between">
                  <StatusBadge status={a.severity} />
                  <span className="text-xs text-slate-400">{new Date(a.createdAt).toLocaleString()}</span>
                </div>
                <p className="mt-1 font-bold text-slate-900">{a.title}</p>
              </div>
            ))}
            {(shipment.downtimeLogs || []).map((dl, idx) => (
              <div key={idx} className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                <strong>Offline Gap ({dl.durationMinutes} min):</strong> {dl.reason}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
