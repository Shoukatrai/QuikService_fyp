import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  CalendarClock,
  ArrowLeft,
  Clock,
  CheckCircle2,
  CalendarOff,
  Plus,
  Trash2,
  Save,
  Power,
} from "lucide-react";
import SellerLayout from "../../components/provider/ProviderLayout";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const DAYS_OF_WEEK = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
];

function buildDefaultSchedule() {
  const schedule = {};
  DAYS_OF_WEEK.forEach((day) => {
    schedule[day.key] = {
      enabled: day.key !== "sunday",
      startTime: "09:00",
      endTime: "18:00",
    };
  });
  return schedule;
}

function normalizeAvailability(data) {
  const baseSchedule = buildDefaultSchedule();
  const apiSchedule =
    data?.schedule || data?.weeklySchedule || data?.availability || {};

  DAYS_OF_WEEK.forEach((day) => {
    const rawDay = apiSchedule[day.key] || apiSchedule[day.label];
    if (rawDay && typeof rawDay === "object") {
      baseSchedule[day.key] = {
        enabled:
          typeof rawDay.enabled === "boolean"
            ? rawDay.enabled
            : typeof rawDay.isAvailable === "boolean"
              ? rawDay.isAvailable
              : baseSchedule[day.key].enabled,
        startTime: rawDay.startTime || rawDay.start || "09:00",
        endTime: rawDay.endTime || rawDay.end || "18:00",
      };
    }
  });

  const rawBlocked = Array.isArray(data?.blockedDates)
    ? data.blockedDates
    : Array.isArray(data?.offDates)
      ? data.offDates
      : [];

  const normalizedBlocked = rawBlocked
    .map((entry, idx) => {
      if (typeof entry === "string") {
        return {
          id: `BLK-${idx + 1}`,
          date: entry.slice(0, 10),
          reason: "Unavailable",
        };
      }
      return {
        id: entry._id || entry.id || `BLK-${idx + 1}`,
        date: (entry.date || "").slice(0, 10),
        reason: entry.reason || entry.note || "Unavailable",
      };
    })
    .filter((item) => item.date);

  return {
    isAcceptingBookings:
      typeof data?.isAcceptingBookings === "boolean"
        ? data.isAcceptingBookings
        : typeof data?.isOnline === "boolean"
          ? data.isOnline
          : true,
    bufferMinutes: Number(data?.bufferMinutes ?? data?.slotBuffer ?? 30) || 0,
    schedule: baseSchedule,
    blockedDates: normalizedBlocked,
  };
}

const ProviderAvailability = () => {
  const [isAcceptingBookings, setIsAcceptingBookings] = useState(true);
  const [bufferMinutes, setBufferMinutes] = useState(30);
  const [schedule, setSchedule] = useState(buildDefaultSchedule);
  const [blockedDates, setBlockedDates] = useState([]);

  const [newOffDate, setNewOffDate] = useState("");
  const [newOffReason, setNewOffReason] = useState("");
  const [offDateError, setOffDateError] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchAvailability = useCallback(async () => {
    const token = Cookies.get("token");
    if (!token) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const res = await axios.get(`${API_URL}/provider/availability`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = res.data?.availability || res.data?.data || res.data;
      if (payload && typeof payload === "object") {
        const normalized = normalizeAvailability(payload);
        setIsAcceptingBookings(normalized.isAcceptingBookings);
        setBufferMinutes(normalized.bufferMinutes);
        setSchedule(normalized.schedule);
        setBlockedDates(normalized.blockedDates);
      }
    } catch (err) {
      console.error("Error fetching provider availability:", err);
      toast.error(
        err.response?.data?.message || "Failed to load availability settings.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  const handleDayToggle = (dayKey) => {
    setSchedule((prev) => ({
      ...prev,
      [dayKey]: {
        ...prev[dayKey],
        enabled: !prev[dayKey]?.enabled,
      },
    }));
  };

  const handleTimeChange = (dayKey, field, value) => {
    setSchedule((prev) => ({
      ...prev,
      [dayKey]: {
        ...prev[dayKey],
        [field]: value,
      },
    }));
  };

  const applyPresetToEnabledDays = (startTime, endTime) => {
    setSchedule((prev) => {
      const updated = { ...prev };
      DAYS_OF_WEEK.forEach((d) => {
        if (updated[d.key]?.enabled) {
          updated[d.key] = {
            ...updated[d.key],
            startTime,
            endTime,
          };
        }
      });
      return updated;
    });
    toast.info(`Applied ${startTime} – ${endTime} to active days.`);
  };

  const handleAddBlockedDate = (e) => {
    e.preventDefault();
    setOffDateError("");

    if (!newOffDate) {
      setOffDateError("Please select a date.");
      return;
    }

    const exists = blockedDates.some((item) => item.date === newOffDate);
    if (exists) {
      setOffDateError("This date is already marked as unavailable.");
      return;
    }

    setBlockedDates((prev) => [
      ...prev,
      {
        id: `BLK-${Date.now().toString().slice(-5)}`,
        date: newOffDate,
        reason: newOffReason.trim() || "Unavailable",
      },
    ]);

    setNewOffDate("");
    setNewOffReason("");
  };

  const handleRemoveBlockedDate = (id) => {
    setBlockedDates((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSaveAvailability = async () => {
    const token = Cookies.get("token");
    if (!token) {
      toast.error("Please sign in again to save availability.");
      return;
    }

    for (const day of DAYS_OF_WEEK) {
      const slot = schedule[day.key];
      if (slot?.enabled && slot.startTime && slot.endTime) {
        if (slot.startTime >= slot.endTime) {
          toast.error(`${day.label}: End time must be later than start time.`);
          return;
        }
      }
    }

    setIsSaving(true);
    try {
      const payload = {
        isAcceptingBookings,
        bufferMinutes: Number(bufferMinutes) || 0,
        schedule,
        blockedDates: blockedDates.map(({ date, reason }) => ({
          date,
          reason,
        })),
      };

      await axios.put(`${API_URL}/provider/availability`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Availability schedule saved!");
    } catch (err) {
      console.error("Error saving availability:", err);
      toast.error(
        err.response?.data?.message || "Could not save availability.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const activeDaysCount = DAYS_OF_WEEK.filter(
    (d) => schedule[d.key]?.enabled,
  ).length;

  return (
    <SellerLayout>
      <div className="space-y-8">
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
          {/* Header Section */}
          <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <Link
                to="/seller/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-brand-500"
              >
                <ArrowLeft size={14} />
                Back to Provider Dashboard
              </Link>

              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-500 dark:text-brand-400">
                <CalendarClock size={16} />
                SCHEDULE &amp; WORKING HOURS
              </p>

              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                My Availability
              </h1>

              <p className="mt-1.5 text-sm text-muted">
                Set your weekly working hours, booking status, and off-days for
                customers.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSaveAvailability}
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              <Save size={18} />
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </section>

          {/* Status & Buffer Summary */}
          <section className="grid grid-cols-1 gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm transition-colors lg:grid-cols-3">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-line/60 bg-surface-alt p-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted">
                  Booking Status
                </p>
                <p className="mt-1 text-sm font-bold text-ink">
                  {isAcceptingBookings
                    ? "Accepting New Bookings"
                    : "Paused for New Bookings"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAcceptingBookings((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  isAcceptingBookings
                    ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700"
                    : "border border-line bg-surface text-muted hover:text-ink"
                }`}
              >
                <Power size={14} />
                {isAcceptingBookings ? "Online" : "Paused"}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-line/60 bg-surface-alt p-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted">
                  Active Days
                </p>
                <p className="mt-1 text-sm font-bold text-ink">
                  {activeDaysCount} of 7 days enabled
                </p>
              </div>
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/15 text-brand-600 dark:text-brand-300">
                <CheckCircle2 size={18} />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-line/60 bg-surface-alt p-4">
              <div>
                <label
                  htmlFor="buffer-minutes"
                  className="block text-xs font-bold uppercase tracking-wider text-muted"
                >
                  Travel / Prep Buffer
                </label>
                <p className="mt-0.5 text-xs text-muted">
                  Gap between bookings
                </p>
              </div>

              <select
                id="buffer-minutes"
                value={bufferMinutes}
                onChange={(e) => setBufferMinutes(Number(e.target.value))}
                className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-bold text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 cursor-pointer"
              >
                <option value={0} className="bg-surface text-ink">
                  No buffer
                </option>
                <option value={15} className="bg-surface text-ink">
                  15 mins
                </option>
                <option value={30} className="bg-surface text-ink">
                  30 mins
                </option>
                <option value={45} className="bg-surface text-ink">
                  45 mins
                </option>
                <option value={60} className="bg-surface text-ink">
                  1 hour
                </option>
              </select>
            </div>
          </section>

          {/* Weekly Schedule & Blocked Dates */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            {/* Weekly Schedule (2 cols) */}
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-sm transition-colors xl:col-span-2">
              <div className="flex flex-col justify-between gap-3 border-b border-line pb-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-bold text-ink">
                    Weekly Working Hours
                  </h2>
                  <p className="text-xs text-muted">
                    Toggle days on/off and set start and end times.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => applyPresetToEnabledDays("09:00", "17:00")}
                    className="rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand-500 hover:text-brand-500 cursor-pointer"
                  >
                    9 AM – 5 PM
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPresetToEnabledDays("10:00", "20:00")}
                    className="rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand-500 hover:text-brand-500 cursor-pointer"
                  >
                    10 AM – 8 PM
                  </button>
                </div>
              </div>

              {isLoading ? (
                <div className="py-10 text-center text-sm text-muted">
                  Loading availability schedule...
                </div>
              ) : (
                <div className="mt-4 divide-y divide-line">
                  {DAYS_OF_WEEK.map((day) => {
                    const slot = schedule[day.key] || {
                      enabled: false,
                      startTime: "09:00",
                      endTime: "18:00",
                    };

                    return (
                      <div
                        key={day.key}
                        className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                      >
                        <label className="flex cursor-pointer items-center gap-3">
                          <input
                            type="checkbox"
                            checked={Boolean(slot.enabled)}
                            onChange={() => handleDayToggle(day.key)}
                            className="h-4 w-4 rounded border-line accent-brand-500 cursor-pointer"
                          />
                          <span
                            className={`w-28 text-sm font-bold ${
                              slot.enabled ? "text-ink" : "text-muted"
                            }`}
                          >
                            {day.label}
                          </span>
                        </label>

                        {slot.enabled ? (
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <Clock size={14} className="text-brand-500" />
                            <input
                              type="time"
                              value={slot.startTime}
                              onChange={(e) =>
                                handleTimeChange(
                                  day.key,
                                  "startTime",
                                  e.target.value,
                                )
                              }
                              aria-label={`${day.label} start time`}
                              className="rounded-lg border border-line bg-surface-alt px-2.5 py-1.5 font-semibold text-ink transition focus:border-brand-500 focus:bg-surface focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:[color-scheme:dark]"
                            />
                            <span className="font-semibold text-muted">to</span>
                            <input
                              type="time"
                              value={slot.endTime}
                              onChange={(e) =>
                                handleTimeChange(
                                  day.key,
                                  "endTime",
                                  e.target.value,
                                )
                              }
                              aria-label={`${day.label} end time`}
                              className="rounded-lg border border-line bg-surface-alt px-2.5 py-1.5 font-semibold text-ink transition focus:border-brand-500 focus:bg-surface focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:[color-scheme:dark]"
                            />
                          </div>
                        ) : (
                          <span className="text-xs font-semibold text-muted">
                            Unavailable
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Blocked / Off Dates (1 col) */}
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-sm transition-colors">
              <div className="border-b border-line pb-4">
                <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
                  <CalendarOff size={18} className="text-brand-500" />
                  Blocked / Off Dates
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Mark specific dates when you cannot take jobs.
                </p>
              </div>

              <form onSubmit={handleAddBlockedDate} className="mt-4 space-y-3">
                {offDateError && (
                  <p className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {offDateError}
                  </p>
                )}

                <div>
                  <label
                    htmlFor="off-date-input"
                    className="block text-xs font-bold uppercase tracking-wide text-ink"
                  >
                    Date *
                  </label>
                  <input
                    id="off-date-input"
                    type="date"
                    value={newOffDate}
                    onChange={(e) => setNewOffDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-line bg-surface-alt px-3 py-2 text-sm text-ink transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15 focus:outline-none dark:[color-scheme:dark]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="off-reason-input"
                    className="block text-xs font-bold uppercase tracking-wide text-ink"
                  >
                    Reason (Optional)
                  </label>
                  <input
                    id="off-reason-input"
                    type="text"
                    value={newOffReason}
                    onChange={(e) => setNewOffReason(e.target.value)}
                    placeholder="e.g. Personal leave, Maintenance"
                    className="mt-1 w-full rounded-xl border border-line bg-surface-alt px-3 py-2 text-sm text-ink placeholder:text-muted transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 cursor-pointer"
                >
                  <Plus size={15} />
                  Add Off Date
                </button>
              </form>

              <div className="mt-5 space-y-2.5">
                {blockedDates.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-line bg-surface-alt/50 p-4 text-center text-xs text-muted">
                    No blocked dates added.
                  </p>
                ) : (
                  blockedDates.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-line/60 bg-surface-alt px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-ink">{item.date}</p>
                        <p className="text-muted">{item.reason}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveBlockedDate(item.id)}
                        aria-label={`Remove ${item.date}`}
                        className="rounded-lg p-1.5 text-muted transition hover:bg-rose-500/15 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </SellerLayout>
  );
};

export default ProviderAvailability;
