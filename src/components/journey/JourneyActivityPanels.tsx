import { Bell, History, Send } from 'lucide-react';
import { AuditEvent, CapTag, CustomerNotification } from './journeyShared';

interface JourneyActivityPanelsProps {
  customerNotifications: CustomerNotification[];
  auditEvents: AuditEvent[];
  primaryName: string;
  showNotifications: boolean;
  showAuditLog: boolean;
  onToggleNotifications: () => void;
  onToggleAuditLog: () => void;
  onSendStatusUpdate: () => void;
}

export function JourneyActivityPanels({
  customerNotifications,
  auditEvents,
  primaryName,
  showNotifications,
  showAuditLog,
  onToggleNotifications,
  onToggleAuditLog,
  onSendStatusUpdate,
}: JourneyActivityPanelsProps) {
  return (
    <>
      {/* Customer Notifications Inbox / Log (CO.7) */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors">
          <button
            type="button"
            onClick={onToggleNotifications}
            className="flex items-center gap-2 text-xs text-left flex-1 min-w-0 cursor-pointer"
          >
            <Bell className="w-4 h-4 text-brand-text shrink-0" />
            <span className="font-semibold text-slate-900">Customer Notifications Sent</span>
            <CapTag code="CO.7" />
            <span className="text-slate-500 tabular-nums">
              ({customerNotifications.length} sent to {primaryName})
            </span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSendStatusUpdate}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3 h-3 text-brand-text" />
              Send Status Update
            </button>
            <button
              type="button"
              onClick={onToggleNotifications}
              className="text-xs font-medium text-slate-500 cursor-pointer whitespace-nowrap"
            >
              {showNotifications ? 'Hide' : 'Show alerts'}
            </button>
          </div>
        </div>
        {showNotifications && (
          <div className="border-t border-slate-100 divide-y divide-slate-100 max-h-60 overflow-y-auto">
            {customerNotifications.map((ntf) => (
              <div
                key={ntf.id}
                className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                      {ntf.channel}
                    </span>
                    <span className="font-semibold text-slate-900">{ntf.title}</span>
                    <span className="text-[11px] text-emerald-700 font-medium">{ntf.status}</span>
                  </div>
                  <p className="text-slate-600">{ntf.preview}</p>
                </div>
                <span className="text-[11px] text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
                  {ntf.recipient} · {ntf.stage} · {ntf.time}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Compact Live Audit & Event History (CO.11) */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={onToggleAuditLog}
          className="w-full px-5 py-3 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2 text-xs">
            <History className="w-4 h-4 text-slate-500" />
            <span className="font-semibold text-slate-900">Activity &amp; Audit History</span>
            <CapTag code="CO.11" />
            <span className="text-slate-500 tabular-nums">({auditEvents.length} events)</span>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {showAuditLog ? 'Hide' : 'Show log'}
          </span>
        </button>
        {showAuditLog && (
          <div className="border-t border-slate-100 divide-y divide-slate-100 max-h-56 overflow-y-auto">
            {auditEvents.map((ev) => (
              <div
                key={ev.id}
                className="px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CapTag code={ev.code} />
                  <span className="text-slate-800">{ev.message}</span>
                </div>
                <span className="text-[11px] text-slate-400 font-mono tabular-nums whitespace-nowrap">
                  {ev.actor} · {ev.time}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
