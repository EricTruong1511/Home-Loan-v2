import { useState } from 'react';
import { ChevronDown, ChevronUp, History, Plus } from 'lucide-react';
import {
  bumpPatchVersion,
  DEFAULT_DOCUMENT_REVISIONS,
  formatRevisionTimestamp,
  getMergedRevisions,
  RevisionEntry,
  RevisionItemKey,
  saveCustomRevision,
} from '../data/revisionHistory';

interface DocumentRevisionPanelProps {
  docKey: RevisionItemKey;
  onNotify?: (message: string) => void;
}

export function DocumentRevisionPanel({ docKey, onNotify }: DocumentRevisionPanelProps) {
  const meta = DEFAULT_DOCUMENT_REVISIONS[docKey];
  const [expanded, setExpanded] = useState(false);
  const [entries, setEntries] = useState<RevisionEntry[]>(() => getMergedRevisions(docKey));
  const [adding, setAdding] = useState(false);
  const [author, setAuthor] = useState('Eric');
  const [summary, setSummary] = useState('');

  const latest = entries[0];

  const handleAddRevision = () => {
    const cleanSummary = summary.trim();
    if (!cleanSummary) return;
    const nextVersion = bumpPatchVersion(latest?.version ?? 'v1.0');
    const newEntry: RevisionEntry = {
      version: nextVersion,
      updatedAt: formatRevisionTimestamp(new Date()),
      author: author.trim() || 'Eric',
      changeSummary: cleanSummary,
      status: 'Current',
    };
    saveCustomRevision(docKey, newEntry);
    setEntries(getMergedRevisions(docKey));
    setSummary('');
    setAdding(false);
    onNotify?.(`Added revision ${nextVersion} to ${meta.docTitle}.`);
  };

  return (
    <section
      aria-label={`${meta.docTitle} revision history`}
      className="bg-white border border-slate-200 rounded-xl overflow-hidden mt-6"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full px-5 py-3 flex items-center justify-between gap-4 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900">
            <History className="w-3.5 h-3.5 text-brand-text" />
            Revision {latest?.version ?? 'v1.0'}
          </span>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            Last updated {latest?.updatedAt}
          </span>
          <span className="text-[11px] text-slate-400">
            · {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 shrink-0">
          {expanded ? 'Hide history' : 'View history'}
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-slate-200">
          <div className="px-5 py-3 bg-slate-50/60 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600">
              {meta.isWorkbenchPage ? (
                <>
                  Change history for <span className="font-medium text-slate-800">{meta.docTitle}</span> — saved locally in your browser.
                </>
              ) : (
                <>
                  Change history for <span className="font-mono text-slate-800">{meta.fileName}</span> — included automatically in Copy &amp; Download Markdown.
                </>
              )}
            </p>
            <button
              type="button"
              onClick={() => setAdding((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Log Revision
            </button>
          </div>

          {adding && (
            <div className="px-5 py-3.5 bg-red-50/40 border-b border-slate-200 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-end">
              <label className="text-xs font-medium text-slate-700 sm:w-36 shrink-0">
                <span className="block mb-1">Author</span>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </label>
              <label className="text-xs font-medium text-slate-700 flex-1">
                <span className="block mb-1">Change note ({bumpPatchVersion(latest?.version ?? 'v1.0')})</span>
                <input
                  type="text"
                  placeholder="Describe what changed and why..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddRevision();
                  }}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </label>
              <button
                type="button"
                disabled={!summary.trim()}
                onClick={handleAddRevision}
                className="px-3.5 py-1.5 text-xs font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover disabled:opacity-45 cursor-pointer whitespace-nowrap"
              >
                Save Revision
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 font-medium">
                  <th className="py-2.5 px-4 whitespace-nowrap">Version</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Date &amp; Time</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Author</th>
                  <th className="py-2.5 px-3">Change Summary</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {entries.map((entry, idx) => (
                  <tr key={`${entry.version}-${idx}`} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                      {entry.version}
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {entry.updatedAt}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">{entry.author}</td>
                    <td className="py-2.5 px-3 text-slate-700">{entry.changeSummary}</td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span
                        className={`text-[11px] font-semibold ${
                          entry.status === 'Current'
                            ? 'text-emerald-700'
                            : entry.status === 'Baseline'
                            ? 'text-slate-500'
                            : 'text-slate-700'
                        }`}
                      >
                        {entry.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
