import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, CheckCircle2, PhoneCall, MessageSquare, Volume2, Radio } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { api } from '../services/api';

const FILTERS = ['All', 'Normal', 'Warning', 'Critical', 'Offline'];

export default function AlertsPage() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState('All');
  const [alerts, setAlerts] = useState([]);
  const [notificationLogs, setNotificationLogs] = useState([]);

  const loadAlerts = useCallback(async () => {
    const res = await api.listAlerts(filter);
    setAlerts(res.alerts || []);
    setNotificationLogs(res.notificationLogs || []);
  }, [filter]);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const handleAcknowledge = async (id) => {
    await api.acknowledgeAlert(id);
    loadAlerts();
  };

  const renderChannelIcon = (ch) => {
    if (ch === 'SMS') return <MessageSquare className="h-3.5 w-3.5" />;
    if (ch === 'Voice Call') return <PhoneCall className="h-3.5 w-3.5" />;
    if (ch === 'Local Buzzer') return <Volume2 className="h-3.5 w-3.5" />;
    return <Radio className="h-3.5 w-3.5" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
            <Bell className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">{t('alerts.title')}</h1>
            <p className="text-sm text-slate-600">
              Hysteresis-evaluated alerts with cooldown anti-spam, SMS/Voice logs & auto-recovery notifications.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setFilter(level)}
              className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                filter === level ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {t(`alerts.${level.toLowerCase()}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Alert Cards */}
      <div className="space-y-4">
        {alerts.map((a) => (
          <div key={a.id} className="rounded-2xl border-2 border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={a.severity} />
                  <span className="text-xs font-bold text-slate-500">{a.zoneName}</span>
                  <span className="font-mono text-xs text-slate-400">({a.deviceId})</span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">{a.title}</h3>
                <p className="text-sm text-slate-700">{a.message}</p>
              </div>

              <div>
                {a.acknowledged ? (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-4 py-2 text-xs font-extrabold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" />
                    {t('alerts.acknowledged')}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAcknowledge(a.id)}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-extrabold text-white shadow hover:bg-emerald-800"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {t('alerts.acknowledge')}
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
              <div>
                <span className="font-extrabold text-slate-700">{t('alerts.automatedAction')}: </span>
                <span className="text-slate-600">{a.automatedAction}</span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-extrabold text-slate-600">{t('alerts.channels')}:</span>
                {(a.channels || []).map((ch) => (
                  <span key={ch} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-bold text-slate-700">
                    {renderChannelIcon(ch)}
                    {ch}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Delivery Channel Logs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-900">SMS, Voice Call & Gateway Delivery Logs</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-extrabold uppercase text-slate-500">
                <th className="py-2 pr-4">Channel</th>
                <th className="py-2 pr-4">Recipient</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Message</th>
                <th className="py-2">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {notificationLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-2.5 pr-4 font-bold text-slate-900">{log.channel}</td>
                  <td className="py-2.5 pr-4 font-mono text-xs text-slate-600">{log.recipientPhone}</td>
                  <td className="py-2.5 pr-4">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      {log.status}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-xs text-slate-700">{log.message}</td>
                  <td className="py-2.5 text-xs text-slate-400">{new Date(log.createdAt).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
