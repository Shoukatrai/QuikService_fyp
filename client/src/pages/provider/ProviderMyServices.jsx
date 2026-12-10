import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { BriefcaseBusiness, Plus, Search, ArrowLeft } from "lucide-react";
import SellerLayout from "../../components/provider/ProviderLayout";
import AddServiceModal from "../../components/modals/AddServiceModal";
import ServiceCard from "../../components/cards/ServiceCard";
import EditServiceModal from "../../components/modals/EditServiceModal";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const normalizeService = (item, index) => ({
  ...item,
  id: item._id || item.id || `service-${index}`,
  isActive: item.isActive ?? true,
  duration: item.duration || "1–2 hrs",
});

const ProviderMyServices = () => {
  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const getProviderServices = useCallback(async () => {
    try {
      setIsLoading(true);
      const token = Cookies.get("token");

      const response = await axios.get(`${API_URL}/services/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const rawList =
        response.data?.services ||
        response.data?.data ||
        (Array.isArray(response.data) ? response.data : []);

      setServices(
        (Array.isArray(rawList) ? rawList : []).map(normalizeService),
      );
    } catch (error) {
      console.error("Fetch provider services error:", error);
      toast.error(
        error.response?.data?.message || "Failed to load your services",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    getProviderServices();
  }, [getProviderServices]);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const handleToggleStatus = async (service) => {
    const nextIsActive = !service.isActive;
    const previousServices = services;

    setTogglingId(service.id);
    setServices((prev) =>
      prev.map((item) =>
        item.id === service.id ? { ...item, isActive: nextIsActive } : item,
      ),
    );

    try {
      const token = Cookies.get("token");
      const response = await axios.patch(
        `${API_URL}/services/updateStatus/${service.id}`,
        { isActive: nextIsActive },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      toast.success(
        response.data?.message ||
          `Service ${nextIsActive ? "enabled" : "disabled"} successfully`,
      );
    } catch (error) {
      console.error("Toggle service status error:", error);
      setServices(previousServices);
      toast.error(
        error.response?.data?.message || "Failed to update service status",
      );
    } finally {
      setTogglingId(null);
    }
  };
  const handleDeleteService = async (serviceId) => {
    if (!serviceId) return;

    const previousServices = services;
    setServices((prev) => prev.filter((item) => item.id !== serviceId));

    try {
      const token = Cookies.get("token");
      const response = await axios.delete(
        `${API_URL}/services/delete/${serviceId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      toast.success(response.data?.message || "Service deleted successfully");
    } catch (error) {
      console.error("Delete service error:", error);
      setServices(previousServices);
      toast.error(error.response?.data?.message || "Failed to delete service");
    }
  };
  const filteredServices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return services;

    return services.filter(
      (service) =>
        service.title?.toLowerCase().includes(query) ||
        service.category?.toLowerCase().includes(query) ||
        service.subCategory?.toLowerCase().includes(query) ||
        service.description?.toLowerCase().includes(query),
    );
  }, [services, searchQuery]);

  const activeCount = useMemo(
    () => services.filter((service) => service.isActive).length,
    [services],
  );

  const onEdit = () => {};

  return (
    <SellerLayout>
      <div className="space-y-8">
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
          {/* Header Section */}
          <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <Link
                to="/provider/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-brand-500"
              >
                <ArrowLeft size={14} />
                Back to Provider Dashboard
              </Link>

              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-500 dark:text-brand-400">
                <BriefcaseBusiness size={16} />
                PROVIDER CATALOG
              </p>

              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                My Services
              </h1>

              <p className="mt-1.5 text-sm text-muted">
                Manage the services, pricing, and availability you offer to
                customers.
              </p>
            </div>

            <button
              type="button"
              onClick={openModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-600 cursor-pointer"
            >
              <Plus size={18} />
              Add Service
            </button>
          </section>

          {/* Summary & Search Bar */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm transition-colors sm:flex-row sm:items-center sm:p-5">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <span className="rounded-full bg-brand-500/15 px-3 py-1.5 text-brand-600 dark:text-brand-300">
                Total: {services.length}
              </span>
              <span className="rounded-full bg-emerald-500/15 px-3 py-1.5 text-emerald-600 dark:text-emerald-400">
                Active: {activeCount}
              </span>
              <span className="rounded-full border border-line bg-surface-alt px-3 py-1.5 text-muted">
                Inactive: {services.length - activeCount}
              </span>
              {isLoading && (
                <span className="text-xs font-medium text-muted">
                  Loading from database...
                </span>
              )}
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search my services..."
                className="w-full rounded-xl border border-line bg-surface-alt py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-muted transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15 focus:outline-none"
              />
            </div>
          </section>

          {/* Services Grid / States */}
          <section>
            {isLoading && services.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-muted">
                Loading your services...
              </div>
            ) : filteredServices.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-500/15 text-brand-500 dark:text-brand-300">
                  <BriefcaseBusiness size={22} />
                </div>
                <h2 className="mt-3 text-base font-bold text-ink">
                  No services found
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {searchQuery
                    ? "Try a different search keyword or clear the filter."
                    : "You haven't added any services yet. Click 'Add Service' to create one."}
                </p>
                {!searchQuery && (
                  <button
                    type="button"
                    onClick={openModal}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 cursor-pointer"
                  >
                    <Plus size={16} />
                    Add Service
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredServices.map((service) => (
                  <ServiceCard
                    onEdit={(srv) => setEditingService(srv)}
                    key={service.id}
                    service={service}
                    showProviderActions={true}
                    isToggling={togglingId === service.id}
                    onToggleStatus={handleToggleStatus}
                    onDelete={handleDeleteService}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        <AddServiceModal
          isOpen={isModalOpen}
          onClose={closeModal}
          onSuccess={getProviderServices}
        />
        <EditServiceModal
          isOpen={Boolean(editingService)}
          service={editingService}
          onClose={() => setEditingService(null)}
          onSuccess={getProviderServices}
        />
      </div>
    </SellerLayout>
  );
};

export default ProviderMyServices;
