import React, { useState, useEffect } from "react";
import TyreManager from "./TyreManager";
import { 
  logoutAdmin, 
  checkAuthState, 
  bulkUpdatePrices,
  exportToJSON,
  importFromJSON,
  isBrowserOnline,
  registerNetworkStateListener,
  getVisitorLogs,
  VisitorRecord
} from "../lib/firebaseService";
import { Wrench, RefreshCw, Tag, Lock, LogOut, Download, Upload, FileSpreadsheet, Wifi, WifiOff, Eye, Users, Monitor, Globe } from "lucide-react";
import { User as AuthUser } from "firebase/auth";

interface InventoryManagerProps {
  darkMode: boolean;
  onRefreshProducts: () => void;
}

export default function InventoryManager({ darkMode, onRefreshProducts }: InventoryManagerProps) {
  // Connection State
  const [isOnline, setIsOnline] = useState<boolean>(isBrowserOnline());

  // Authentication State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  // Bulk operation states
  const [bulkPercent, setBulkPercent] = useState<number>(10);
  const [bulkLoading, setBulkLoading] = useState<boolean>(false);

  // Visitor Analytics State
  const [visitorLogs, setVisitorLogs] = useState<VisitorRecord[]>([]);
  const [visitorStatsLoading, setVisitorStatsLoading] = useState<boolean>(false);
  const [activeAdminTab, setActiveAdminTab] = useState<"products" | "visitors" | "tools">("products");

  // Notification Toast log
  const [logMessage, setLogMessage] = useState<{ text: string; type: "success" | "error" | "info" } | null>(null);

  // Synchronize visitor analytics list when admin is authenticated
  useEffect(() => {
    if (currentUser) {
      fetchVisitorAnalytics();
    } else {
      setVisitorLogs([]);
    }
  }, [currentUser]);

  const fetchVisitorAnalytics = async () => {
    setVisitorStatsLoading(true);
    try {
      const logs = await getVisitorLogs();
      setVisitorLogs(logs);
    } catch (err) {
      console.error("Failed to load visitor logs:", err);
    } finally {
      setVisitorStatsLoading(false);
    }
  };

  // Trigger custom state snapshots and online listener hooks
  useEffect(() => {
    // 1. Real-time online checker
    const removeNetworkListener = registerNetworkStateListener((online) => {
      setIsOnline(online);
      triggerToast(online ? "System online. Real-time databases synced." : "Workspace offline. Some writes may be queued.", online ? "success" : "error");
    });

    // 2. Auth listener
    const removeAuthListener = checkAuthState((user) => {
      setCurrentUser(user);
    });

    return () => {
      removeNetworkListener();
      removeAuthListener();
    };
  }, []);

  const triggerToast = (text: string, type: "success" | "error" | "info" = "success") => {
    setLogMessage({ text, type });
    setTimeout(() => setLogMessage(null), 4000);
  };

  const handleSignOut = async () => {
    try {
      await logoutAdmin();
      triggerToast("Signed out successfully.", "info");
    } catch (err) {
      triggerToast("Signout failed.", "error");
    }
  };

  // Bulk rate updater
  const handleBulkUpdate = async () => {
    if (!currentUser) {
      triggerToast("Admin authentication is required for bulk price variations.", "error");
      return;
    }
    if (!window.confirm(`Are you sure you want to alter ALL inventory prices by ${bulkPercent}%?`)) {
      return;
    }
    setBulkLoading(true);
    try {
      await bulkUpdatePrices(bulkPercent);
      triggerToast(`Successfully adjusted all catalog rates in bulk by ${bulkPercent}%!`, "success");
      onRefreshProducts();
    } catch (err: any) {
      triggerToast(err.message || "Bulk operation failed. Check rules permissions.", "error");
    } finally {
      setBulkLoading(false);
    }
  };

  // JSON backup download
  const handleExportJSON = async () => {
    try {
      await exportToJSON();
      triggerToast("Product catalog downloaded successfully!", "success");
    } catch (e) {
      triggerToast("Export failed.", "error");
    }
  };

  // JSON backup upload
  const handleImportJSONChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!currentUser) {
      triggerToast("Admin authentication is required to run database imports.", "error");
      return;
    }
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!window.confirm(`This will import products from '${file.name}'. Duplicate profiles will be ignored. Proceed?`)) {
        return;
      }
      try {
        const outcomes = await importFromJSON(file);
        triggerToast(`Import completed with success! Added: ${outcomes.imported} items, Ignored (Duplicates): ${outcomes.duplicates} items.`, "success");
        onRefreshProducts();
      } catch (err: any) {
        triggerToast(err.message || "Failed to process database import file.", "error");
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Toast Alert popup banner */}
      {logMessage && (
        <div className={`fixed bottom-24 left-4 right-4 sm:left-auto sm:right-6 z-[80] max-w-sm rounded-2xl p-4 shadow-2xl border transition-all duration-300 flex items-center space-x-3 text-sm font-semibold ${
          logMessage.type === "success" 
            ? "bg-green-600 text-white border-green-500" 
            : logMessage.type === "error" 
            ? "bg-red-600 text-white border-red-500" 
            : "bg-blue-600 text-white border-blue-500"
        }`}>
          <span>{logMessage.type === "success" ? "✔" : "ℹ"}</span>
          <p className="flex-1">{logMessage.text}</p>
        </div>
      )}

      {/* Connection Checker & Admin Identity Banner */}
      <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs ${
        darkMode ? "bg-white/5 border-white/10" : "bg-white border-slate-200"
      }`}>
        <div className="flex items-center space-x-2">
          {isOnline ? (
            <span className="flex items-center space-x-1.5 text-emerald-500">
              <Wifi className="w-4 h-4" />
              <span className="font-bold">Online</span>
            </span>
          ) : (
            <span className="flex items-center space-x-1.5 text-rose-500">
              <WifiOff className="w-4 h-4 animate-pulse" />
              <span className="font-bold">Offline</span>
            </span>
          )}
        </div>

        <div className="flex items-center space-x-3">
          {currentUser ? (
            <div className="flex items-center space-x-2">
              <span className="text-emerald-400 font-semibold truncate max-w-xs">
                👤 Admin: {currentUser.email}
              </span>
              <button
                onClick={handleSignOut}
                className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-1.5 px-3 rounded-lg border border-red-500/20 flex items-center space-x-1 transition-all"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <span className="text-amber-500 font-semibold flex items-center space-x-1">
              <Lock className="w-3.5 h-3.5" />
              <span>Role: Unauthenticated Client (Sign in below to write to DB)</span>
            </span>
          )}
        </div>
      </div>

      {currentUser && (
        <div className="flex flex-wrap gap-2" role="tablist">
          {([["products", "Tyres"], ["visitors", "Visitors"], ["tools", "Prices & backup"]] as const).map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={activeAdminTab === key} onClick={() => setActiveAdminTab(key)} className={`min-h-11 rounded-xl px-5 text-sm font-bold ${activeAdminTab === key ? "bg-brand-orange text-white" : darkMode ? "bg-white/10" : "bg-slate-100"}`}>{label}</button>
          ))}
        </div>
      )}

      {activeAdminTab === "products" ? (
        <TyreManager darkMode={darkMode} />
      ) : activeAdminTab === "tools" ? (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Module A: Bulk Adjustments */}
        <div className={`p-5 rounded-3xl border flex flex-col justify-between ${
          darkMode ? "bg-[#2b2b2e] border-white/5" : "bg-white border-slate-200 shadow-sm"
        }`}>
          <div>
            <h4 className="font-display font-bold text-sm tracking-tight flex items-center space-x-1">
              <Tag className="w-4 h-4 text-emerald-500" />
              <span>Change all prices</span>
            </h4>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Raise or lower every price you have entered. Tyres without a price stay on "Get rate on WhatsApp".
            </p>

            <div className="mt-4 space-y-3">
              <label className="text-[10px] font-mono text-slate-400 block">
                Change by: <span className="text-brand-orange font-bold font-sans text-sm">{bulkPercent > 0 ? `+${bulkPercent}` : bulkPercent}%</span>
              </label>
              <div className="flex items-center space-x-3">
                <span className="text-[10px] text-slate-500 font-mono">-50%</span>
                <input
                  type="range"
                  min="-50"
                  max="50"
                  step="5"
                  value={bulkPercent}
                  onChange={(e) => setBulkPercent(parseInt(e.target.value, 10))}
                  className="w-full accent-brand-orange bg-slate-200 dark:bg-neutral-800 rounded-lg"
                />
                <span className="text-[10px] text-slate-500 font-mono">+50%</span>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={handleBulkUpdate}
              disabled={bulkLoading || !currentUser}
              className={`w-full p-2.5 rounded-xl text-xs font-bold font-sans transition-all flex items-center justify-center space-x-1.5 ${
                currentUser 
                  ? "bg-[#10b981] text-white hover:bg-emerald-600 shadow-md shadow-emerald-500/10" 
                  : "bg-slate-300 dark:bg-neutral-800 text-slate-500 cursor-not-allowed"
              }`}
            >
              {bulkLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Wrench className="w-4 h-4" />
              )}
              <span>{currentUser ? `Change all prices by ${bulkPercent}%` : "Login to enable bulk command"}</span>
            </button>
          </div>
        </div>

        {/* Module B: JSON Data Portability (Export & Import) */}
        <div className={`p-5 rounded-3xl border flex flex-col justify-between ${
          darkMode ? "bg-[#2b2b2e] border-white/5" : "bg-white border-slate-200 shadow-sm"
        }`}>
          <div>
            <h4 className="font-display font-bold text-sm tracking-tight flex items-center space-x-1">
              <FileSpreadsheet className="w-4 h-4 text-indigo-500" />
              <span>Backup</span>
            </h4>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Download your saved tyres as a backup file, or load tyres from a backup. Tyres already saved are skipped.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6">
            {/* Export */}
            <button
              onClick={handleExportJSON}
              className={`p-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                darkMode 
                  ? "border-indigo-500/20 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20" 
                  : "border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100"
              }`}
            >
              <Download className="w-4 h-4" />
              <span>Download backup</span>
            </button>

            {/* Import file mask */}
            <div className="relative">
              <input
                type="file"
                accept=".json"
                disabled={!currentUser}
                onChange={handleImportJSONChange}
                className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                id="file-import-input"
              />
              <span className={`w-full p-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                currentUser 
                  ? darkMode
                    ? "border-violet-500/20 bg-violet-500/10 text-violet-400 hover:bg-violet-500/20" 
                    : "border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100"
                  : "border-slate-300 dark:border-neutral-800 bg-slate-300/10 dark:bg-neutral-800/25 text-slate-500 cursor-not-allowed"
              }`}>
                <Upload className="w-4 h-4" />
                <span>Load backup</span>
              </span>
            </div>
          </div>
        </div>
      </div>
      ) : (
        /* Visitor Traffic Analytics Panel */
        <div className="space-y-6">
          {/* Analytics KPI grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className={`p-4 rounded-2xl border ${darkMode ? "bg-[#2b2b2e] border-white/5" : "bg-white border-slate-200/80 shadow-xs"}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Total Page Views</span>
                <Eye className="w-4 h-4 text-brand-orange" />
              </div>
              <div className="text-2xl font-black font-display text-brand-orange">{visitorLogs.length} Views</div>
              <p className="text-[10px] text-slate-400 mt-1">Cumulative page navigation hits logged</p>
            </div>

            <div className={`p-4 rounded-2xl border ${darkMode ? "bg-[#2b2b2e] border-white/5" : "bg-white border-slate-200/80 shadow-xs"}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Unique Visitors</span>
                <Users className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-black font-display text-emerald-500">
                {new Set(visitorLogs.map(l => l.sessionId)).size} Sessions
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Total singular client cookie sessions</p>
            </div>

            <div className={`p-4 rounded-2xl border ${darkMode ? "bg-[#2b2b2e] border-white/5" : "bg-white border-slate-200/80 shadow-xs"}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Primary Live Hub</span>
                <Globe className="w-4 h-4 text-indigo-500" />
              </div>
              <div className="text-sm font-black font-display text-indigo-400 truncate uppercase mt-1">
                {(() => {
                  const counts: Record<string, number> = {};
                  visitorLogs.forEach(l => { counts[l.pagePath] = (counts[l.pagePath] || 0) + 1; });
                  const top = Object.entries(counts).sort((a,b) => b[1]-a[1])[0];
                  return top ? `${top[0]} (${top[1]} views)` : "N/A";
                })()}
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Section driving maximum user count</p>
            </div>

            <div className={`p-4 rounded-2xl border ${darkMode ? "bg-[#2b2b2e] border-white/5" : "bg-white border-slate-200/80 shadow-xs"}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Dominant OS Client</span>
                <Monitor className="w-4 h-4 text-purple-500" />
              </div>
              <div className="text-2xl font-black font-display text-purple-400">
                {(() => {
                  const counts: Record<string, number> = {};
                  visitorLogs.forEach(l => { counts[l.platform] = (counts[l.platform] || 0) + 1; });
                  const top = Object.entries(counts).sort((a,b) => b[1]-a[1])[0];
                  return top ? top[0] : "Web Portal";
                })()}
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Identified operating system signature</p>
            </div>
          </div>

          {/* Graphics layout columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Section visits bar breakdown */}
            <div className={`p-5 rounded-2xl border ${darkMode ? "bg-black/25 border-white/10" : "bg-white border-slate-200/80 shadow-xs"}`}>
              <h6 className="font-display font-medium text-xs mb-4 uppercase tracking-wider text-slate-400">Section Hits Proportion</h6>
              <div className="space-y-3.5">
                {(() => {
                  const counts: Record<string, number> = {};
                  visitorLogs.forEach(l => { counts[l.pagePath] = (counts[l.pagePath] || 0) + 1; });
                  const items = Object.entries(counts).sort((a,b)=>b[1]-a[1]);
                  const total = visitorLogs.length || 1;
                  return items.slice(0, 5).map(([page, count]) => {
                    const pct = Math.round((count / total) * 100);
                    return (
                      <div key={page} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-slate-300 font-semibold uppercase">{page}</span>
                          <span className="text-slate-400">{count} views ({pct}%)</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-brand-orange" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  });
                })()}
                {visitorLogs.length === 0 && <p className="text-xs text-slate-500 text-center py-4">No page flow patterns registered yet.</p>}
              </div>
            </div>

            {/* Operating systems bar breakdown */}
            <div className={`p-5 rounded-2xl border ${darkMode ? "bg-black/25 border-white/10" : "bg-white border-slate-200/80 shadow-xs"}`}>
              <h6 className="font-display font-medium text-xs mb-4 uppercase tracking-wider text-slate-400">System Platforms Split</h6>
              <div className="space-y-3.5">
                {(() => {
                  const counts: Record<string, number> = {};
                  visitorLogs.forEach(l => { counts[l.platform] = (counts[l.platform] || 0) + 1; });
                  const items = Object.entries(counts).sort((a,b)=>b[1]-a[1]);
                  const total = visitorLogs.length || 1;
                  return items.slice(0, 5).map(([plat, count]) => {
                    const pct = Math.round((count / total) * 100);
                    return (
                      <div key={plat} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-slate-300 font-semibold">{plat}</span>
                          <span className="text-slate-400">{count} hits ({pct}%)</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  });
                })()}
                {visitorLogs.length === 0 && <p className="text-xs text-slate-500 text-center py-4">Device platform stream is currently empty.</p>}
              </div>
            </div>
          </div>

          {/* Sequential Live Visitory Logs stream table */}
          <div className={`rounded-2xl border overflow-hidden ${darkMode ? "bg-black/20 border-white/10" : "bg-white border-slate-200/80 shadow-xs"}`}>
            <div className="p-4 border-b border-black/5 dark:border-white/5 flex justify-between items-center bg-black/10">
              <h6 className="font-display font-medium text-xs uppercase tracking-wider text-slate-400">Visitation Sequence Logs</h6>
              <button
                type="button"
                onClick={fetchVisitorAnalytics}
                className="text-xs font-semibold text-brand-orange hover:underline flex items-center space-x-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh Live Traffic</span>
              </button>
            </div>

            {visitorStatsLoading ? (
              <div className="p-12 text-center">
                <RefreshCw className="w-8 h-8 text-brand-orange animate-spin mx-auto mb-2" />
                <p className="text-xs text-slate-400">Querying analytical traffic logs from cloud...</p>
              </div>
            ) : visitorLogs.length > 0 ? (
              <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className={`font-mono text-[10px] uppercase font-bold text-slate-500 border-b ${
                    darkMode ? "bg-neutral-900 border-white/5" : "bg-slate-50 border-slate-100"
                  }`}>
                    <tr>
                      <th className="p-3 pl-4">Timestamp (Asia/Karachi)</th>
                      <th className="p-3">Session Hash</th>
                      <th className="p-3">Device OS</th>
                      <th className="p-3">Client Language</th>
                      <th className="p-3">Section Section ID</th>
                      <th className="p-3 pr-4 truncate max-w-xs">User Agent string</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 dark:divide-white/5 font-mono text-[11px]">
                    {visitorLogs.map((log) => {
                      const timeStr = log.timestamp
                        ? new Date(log.timestamp.seconds * 1000).toLocaleString("en-PK", { timeZone: "Asia/Karachi" })
                        : "Syncing timestamp...";
                      return (
                        <tr key={log.id} className="hover:bg-brand-orange/5 transition-colors text-slate-400 dark:text-slate-300">
                          <td className="p-3 pl-4 font-bold text-slate-500">{timeStr}</td>
                          <td className="p-3 font-semibold text-emerald-400">{log.sessionId.substring(4, 14)}...</td>
                          <td className="p-3 font-sans">
                            <span className="p-1 px-2 text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/5 rounded-md">
                              {log.platform}
                            </span>
                          </td>
                          <td className="p-3">{log.language}</td>
                          <td className="p-3 font-bold text-brand-orange uppercase">{log.pagePath}</td>
                          <td className="p-3 pr-4 truncate max-w-[200px] text-[10px] text-slate-500" title={log.userAgent}>
                            {log.userAgent}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-12 text-center text-slate-400">
                <p className="text-xs">No user navigation sessions registered in the Firebase storage logs yet.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
