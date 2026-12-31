import React, { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  HiOutlineUserGroup,
  HiOutlineLibrary,
  HiOutlineTicket,
  HiOutlineCheckCircle,
  HiOutlineX,
} from "react-icons/hi";
import { adminDashboardStyles as s } from "../../assets/dummyStyles";
import { useAuth } from "../../context/AuthContext";
import API_URL from "../../config";
import axios from "axios";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProperties: 0,
    activeListings: 0,
    soldProperties: 0,
  });

  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  // Admin Tools state
  const [activeModal, setActiveModal] = useState(null); // "logs" | "settings" | null
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const [backupLoading, setBackupLoading] = useState(false);
  const [toolMessage, setToolMessage] = useState({ type: "", text: "" });

  const [settings, setSettings] = useState({
    siteName: "NestGen",
    allowRegistrations: true,
    maintenanceMode: false,
    autoApproveSellers: false,
    maxListingsPerSeller: 20,
  });
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  const fetchDashboardStats = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/api/admin/stats`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.data.success) {
        setStats(res.data.stats);
      }
    } catch (error) {
      console.log("Failed to load admin dashboard stats: ", error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  // 1. Open System Logs modal
  const handleOpenLogs = async () => {
    setToolMessage({ type: "", text: "" });
    setActiveModal("logs");
    setLogsLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/admin/logs`, {
        headers: authHeaders,
      });
      if (res.data.success) {
        setLogs(res.data.logs);
      }
    } catch (error) {
      setToolMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to load system logs.",
      });
    } finally {
      setLogsLoading(false);
    }
  };

  // 2. Download JSON DB Backup
  const handleDbBackup = async () => {
    setToolMessage({ type: "", text: "" });
    setBackupLoading(true);
    try {
      const res = await axios.post(
        `${API_URL}/api/admin/backup`,
        {},
        {
          headers: authHeaders,
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `nestgen-backup-${new Date().toISOString().slice(0, 10)}.json`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setToolMessage({
        type: "success",
        text: "Database backup downloaded successfully.",
      });
    } catch (error) {
      setToolMessage({
        type: "error",
        text: "Database backup failed. Please try again.",
      });
    } finally {
      setBackupLoading(false);
    }
  };

  // 3. Open Settings modal
  const handleOpenSettings = async () => {
    setToolMessage({ type: "", text: "" });
    setActiveModal("settings");
    setSettingsLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/admin/settings`, {
        headers: authHeaders,
      });
      if (res.data.success && res.data.settings) {
        setSettings({
          siteName: res.data.settings.siteName ?? "NestGen",
          allowRegistrations: Boolean(res.data.settings.allowRegistrations),
          maintenanceMode: Boolean(res.data.settings.maintenanceMode),
          autoApproveSellers: Boolean(res.data.settings.autoApproveSellers),
          maxListingsPerSeller: res.data.settings.maxListingsPerSeller ?? 20,
        });
      }
    } catch (error) {
      setToolMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to load settings.",
      });
    } finally {
      setSettingsLoading(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSettingsSaving(true);
    setToolMessage({ type: "", text: "" });
    try {
      const res = await axios.patch(
        `${API_URL}/api/admin/settings`,
        {
          ...settings,
          maxListingsPerSeller: Number(settings.maxListingsPerSeller) || 1,
        },
        { headers: authHeaders }
      );
      if (res.data.success) {
        setToolMessage({
          type: "success",
          text: "Settings saved successfully.",
        });
        setActiveModal(null);
      }
    } catch (error) {
      setToolMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to save settings.",
      });
    } finally {
      setSettingsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={s.loaderFullPage}>
        <div className={s.loader}></div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers || 0,
      icon: HiOutlineUserGroup,
      color: "#0d9488",
      bg: "#ccfbf1",
    },
    {
      title: "Total Properties",
      value: stats.totalProperties || 0,
      icon: HiOutlineLibrary,
      color: "#f59e0b",
      bg: "#fef3c7",
    },
    {
      title: "Active Listings",
      value: stats.activeListings || 0,
      icon: HiOutlineTicket,
      color: "#3b82f6",
      bg: "#dbeafe",
    },
    {
      title: "Sold Properties",
      value: stats.soldProperties || 0,
      icon: HiOutlineCheckCircle,
      color: "#10b981",
      bg: "#dcfce7",
    },
  ];

  return (
    <>
      <div className={s.headerContainer}>
        <div>
          <h1 className={s.pageTitle}>Admin Overview</h1>
          <p className={s.pageSubtitle}>
            Welcome back, administrator. Here's today's summary.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchDashboardStats}
          className={s.refreshButton}
        >
          Refresh Data
        </button>
      </div>

      {toolMessage.text && !activeModal && (
        <div
          className={`mb-4 rounded-lg px-4 py-2 text-sm font-medium ${
            toolMessage.type === "error"
              ? "bg-red-50 text-red-700 border border-red-200"
              : "bg-emerald-50 text-emerald-700 border border-emerald-200"
          }`}
        >
          {toolMessage.text}
        </div>
      )}

      <div className={s.statsGrid}>
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className={s.statCard}>
              <div
                className={s.statIconContainer}
                style={{ backgroundColor: card.bg, color: card.color }}
              >
                <Icon size={22} />
              </div>
              <div>
                <div className={s.statTitle}>{card.title}</div>
                <div className={s.statValue}>{card.value.toLocaleString()}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className={s.secondGrid}>
        <div className={s.systemHealthCard}>
          <h3 className={s.systemHealthTitle}>System Health</h3>
          <div className={s.servicesContainer}>
            {["Database", "Media Storage", "Auth Service", "API Gateway"].map(
              (service, i) => (
                <div key={i} className={s.serviceItem}>
                  <div className={s.serviceName}>{service}</div>
                  <div className={s.statusContainer}>
                    <span className={s.statusDot}></span>
                    <span className={s.statusText}>Online</span>
                  </div>
                </div>
              )
            )}
          </div>
        </div>

        <div className={s.adminToolsCard}>
          <h3 className={s.adminToolsTitle}>Admin Tools</h3>
          <p className={s.adminToolsDesc}>
            Quickly manage platform resources and tasks
          </p>
          <div className={s.adminToolsButtonsContainer}>
            <button
              type="button"
              onClick={handleOpenLogs}
              className={s.adminToolButton}
            >
              System Logs
            </button>
            <button
              type="button"
              onClick={handleDbBackup}
              disabled={backupLoading}
              className={s.adminToolButton}
            >
              {backupLoading ? "Exporting..." : "DB Backup"}
            </button>
            <button
              type="button"
              onClick={handleOpenSettings}
              className={s.adminToolButton}
            >
              Settings
            </button>
          </div>
        </div>
      </div>

      {/* System Logs Modal */}
      {activeModal === "logs" &&
        createPortal(
          <div className="fixed inset-0 z-[2000] flex items-center justify-center overflow-y-auto bg-black/40 p-4">
            <div className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  System Logs
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
                >
                  <HiOutlineX size={20} />
                </button>
              </div>

              {toolMessage.text && toolMessage.type === "error" && (
                <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {toolMessage.text}
                </div>
              )}

              <div className="max-h-96 overflow-y-auto divide-y divide-gray-100">
                {logsLoading ? (
                  <p className="py-8 text-center text-sm text-gray-500">
                    Loading logs...
                  </p>
                ) : logs.length === 0 ? (
                  <p className="py-8 text-center text-sm text-gray-500">
                    No logs recorded yet. Perform an admin action to see entries.
                  </p>
                ) : (
                  logs.map((log) => (
                    <div
                      key={log._id}
                      className="flex flex-col gap-1 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <span className="inline-block rounded bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-700 mr-2">
                          {log.action}
                        </span>
                        <span className="text-gray-800">{log.details}</span>
                        <div className="text-xs text-gray-500 mt-0.5">
                          By: {log.actor?.name || log.actor?.email || "Admin"}
                        </div>
                      </div>
                      <div className="text-xs text-gray-400 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Settings Modal */}
      {activeModal === "settings" &&
        createPortal(
          <div className="fixed inset-0 z-[2000] flex items-center justify-center overflow-y-auto bg-black/40 p-4">
            <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  Platform Settings
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
                >
                  <HiOutlineX size={20} />
                </button>
              </div>

              {settingsLoading ? (
                <p className="py-8 text-center text-sm text-gray-500">
                  Loading settings...
                </p>
              ) : (
                <form onSubmit={handleSaveSettings} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Site Name
                    </label>
                    <input
                      type="text"
                      value={settings.siteName}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          siteName: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Max Listings Per Seller
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={settings.maxListingsPerSeller}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          maxListingsPerSeller: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>

                  <label className="flex items-center justify-between rounded-lg border border-gray-200 p-3 cursor-pointer">
                    <span className="text-sm text-gray-800">
                      Allow New Registrations
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.allowRegistrations}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          allowRegistrations: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-teal-600"
                    />
                  </label>

                  <label className="flex items-center justify-between rounded-lg border border-gray-200 p-3 cursor-pointer">
                    <span className="text-sm text-gray-800">
                      Auto-Approve Sellers
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.autoApproveSellers}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          autoApproveSellers: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-teal-600"
                    />
                  </label>

                  <label className="flex items-center justify-between rounded-lg border border-gray-200 p-3 cursor-pointer">
                    <span className="text-sm text-gray-800">
                      Maintenance Mode
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.maintenanceMode}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          maintenanceMode: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-teal-600"
                    />
                  </label>

                  {toolMessage.text && toolMessage.type === "error" && (
                    <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                      {toolMessage.text}
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveModal(null)}
                      className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={settingsSaving}
                      className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-60"
                    >
                      {settingsSaving ? "Saving..." : "Save Settings"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default AdminDashboard;