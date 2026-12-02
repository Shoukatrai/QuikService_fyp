
import { useState } from "react";
import {
  User,
  Lock,
  Bell,
  ShieldCheck,
  Settings as SettingsIcon,
  Camera,
  Save,
  Eye,
  EyeOff,
  Mail,
  Phone,
  MapPin,
  Globe,
  Trash2,
} from "lucide-react";

import CustomerLayout from "../../components/customer/CustomerLayout";

const Settings = () => {
  const [activeTab, setActiveTab] = useState("profile");

  const [profile, setProfile] = useState({
    name: "Shoukat Ahmed",
    email: "shoukat@example.com",
    phone: "+92 300 1234567",
    address: "DHA Phase 6, Karachi, Pakistan",
    bio: "Looking for reliable home services.",
  });

  const [password, setPassword] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  const [notifications, setNotifications] = useState({
    email: true,
    sms: true,
    booking: true,
    promotions: false,
    messages: true,
  });

  const [privacy, setPrivacy] = useState({
    showProfile: true,
    shareLocation: true,
    activityStatus: false,
  });

  const [preferences, setPreferences] = useState({
    language: "English",
    currency: "PKR",
    theme: "Light",
  });

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "password", label: "Password", icon: Lock },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "privacy", label: "Privacy", icon: ShieldCheck },
    { id: "preferences", label: "Preferences", icon: SettingsIcon },
  ];

  const handleProfileChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPassword({ ...password, [e.target.name]: e.target.value });
  };

  const handleSave = (e) => {
    e.preventDefault();

    if (activeTab === "password") {
      if (password.new !== password.confirm) {
        alert("New password and confirm password do not match.");
        return;
      }

      if (password.new.length < 8) {
        alert("Password must be at least 8 characters.");
        return;
      }

      alert("Password updated successfully! (Demo)");
      setPassword({ current: "", new: "", confirm: "" });
      return;
    }

    alert("Settings saved successfully! (Demo)");
  };

  const Toggle = ({ checked, onChange }) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
        checked ? "bg-brand-600" : "bg-slate-300"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition ${
          checked ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );

  const SettingToggle = ({ title, description, checked, onChange }) => (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-4 last:border-0">
      <div>
        <h4 className="text-sm font-semibold text-ink-900">{title}</h4>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  );

  const InputField = ({ label, name, value, onChange, icon: Icon, type = "text" }) => (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
        )}
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          className={`w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100 ${
            Icon ? "pl-10" : "pl-4"
          }`}
        />
      </div>
    </div>
  );

  return (
    <CustomerLayout>
      <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">

          {/* Header */}
          <div className="mb-7">
            <p className="mb-1 text-sm font-semibold text-brand-600">
              CUSTOMER DASHBOARD
            </p>
            <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">
              Account Settings
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage your profile, security and account preferences.
            </p>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-[260px_1fr]">

            {/* Sidebar */}
            <aside className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
              <div className="mb-3 border-b border-slate-100 px-3 py-4">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img
                      src="https://i.pravatar.cc/100?img=12"
                      alt="Customer profile"
                      className="h-12 w-12 rounded-full object-cover"
                    />
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-ink-900">
                      {profile.name}
                    </h3>
                    <p className="text-xs text-slate-500">Customer Account</p>
                  </div>
                </div>
              </div>

              <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition lg:w-full ${
                        activeTab === tab.id
                          ? "bg-brand-50 text-brand-700"
                          : "text-slate-500 hover:bg-slate-50 hover:text-ink-900"
                      }`}
                    >
                      <Icon size={18} />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* Settings Content */}
            <main className="min-w-0 rounded-2xl border border-slate-100 bg-white shadow-sm">

              {/* Profile */}
              {activeTab === "profile" && (
                <form onSubmit={handleSave}>
                  <div className="border-b border-slate-100 p-5 sm:p-6">
                    <h2 className="text-lg font-bold text-ink-900">
                      Profile Information
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Update your personal account details.
                    </p>
                  </div>

                  <div className="p-5 sm:p-6">
                    <div className="mb-7 flex flex-wrap items-center gap-4">
                      <img
                        src="https://i.pravatar.cc/100?img=12"
                        alt="Profile"
                        className="h-20 w-20 rounded-full border-4 border-brand-50 object-cover"
                      />
                      <div>
                        <h3 className="font-bold text-ink-900">
                          Profile Picture
                        </h3>
                        <p className="mb-2 text-xs text-slate-500">
                          JPG or PNG image
                        </p>
                        <button
                          type="button"
                          onClick={() => alert("Connect an image uploader to change your photo.")}
                          className="flex items-center gap-2 rounded-lg border border-brand-200 px-3 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                        >
                          <Camera size={15} />
                          Change Photo
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <InputField
                        label="Full Name"
                        name="name"
                        value={profile.name}
                        onChange={handleProfileChange}
                        icon={User}
                      />
                      <InputField
                        label="Email Address"
                        name="email"
                        value={profile.email}
                        onChange={handleProfileChange}
                        icon={Mail}
                        type="email"
                      />
                      <InputField
                        label="Phone Number"
                        name="phone"
                        value={profile.phone}
                        onChange={handleProfileChange}
                        icon={Phone}
                      />
                      <InputField
                        label="Address"
                        name="address"
                        value={profile.address}
                        onChange={handleProfileChange}
                        icon={MapPin}
                      />
                    </div>

                    <div className="mt-5">
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        About Me
                      </label>
                      <textarea
                        rows={4}
                        name="bio"
                        value={profile.bio}
                        onChange={handleProfileChange}
                        className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
                      />
                    </div>

                    <SaveButton />
                  </div>
                </form>
              )}

              {/* Password */}
              {activeTab === "password" && (
                <form onSubmit={handleSave}>
                  <SectionHeader
                    title="Change Password"
                    description="Keep your account secure with a strong password."
                  />

                  <div className="space-y-5 p-5 sm:p-6">
                    {[
                      { label: "Current Password", name: "current" },
                      { label: "New Password", name: "new" },
                      { label: "Confirm New Password", name: "confirm" },
                    ].map((field) => (
                      <div key={field.name}>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          {field.label}
                        </label>
                        <div className="relative">
                          <input
                            required
                            minLength={field.name === "current" ? undefined : 8}
                            type={showPassword ? "text" : "password"}
                            name={field.name}
                            value={password[field.name]}
                            onChange={handlePasswordChange}
                            placeholder={`Enter ${field.label.toLowerCase()}`}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-12 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                          >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                      </div>
                    ))}

                    <p className="text-xs text-slate-500">
                      Your new password must contain at least 8 characters.
                    </p>

                    <SaveButton label="Update Password" />
                  </div>
                </form>
              )}

              {/* Notifications */}
              {activeTab === "notifications" && (
                <>
                  <SectionHeader
                    title="Notification Settings"
                    description="Choose how you want to receive updates."
                  />

                  <div className="px-5 py-2 sm:px-6">
                    <SettingToggle
                      title="Email Notifications"
                      description="Receive important updates through email."
                      checked={notifications.email}
                      onChange={(v) => setNotifications({ ...notifications, email: v })}
                    />
                    <SettingToggle
                      title="SMS Notifications"
                      description="Get booking alerts through SMS."
                      checked={notifications.sms}
                      onChange={(v) => setNotifications({ ...notifications, sms: v })}
                    />
                    <SettingToggle
                      title="Booking Updates"
                      description="Receive booking confirmation and status updates."
                      checked={notifications.booking}
                      onChange={(v) => setNotifications({ ...notifications, booking: v })}
                    />
                    <SettingToggle
                      title="New Messages"
                      description="Get notified when providers send you messages."
                      checked={notifications.messages}
                      onChange={(v) => setNotifications({ ...notifications, messages: v })}
                    />
                    <SettingToggle
                      title="Promotional Offers"
                      description="Receive discounts, deals and special offers."
                      checked={notifications.promotions}
                      onChange={(v) => setNotifications({ ...notifications, promotions: v })}
                    />

                    <SaveButton />
                  </div>
                </>
              )}

              {/* Privacy */}
              {activeTab === "privacy" && (
                <>
                  <SectionHeader
                    title="Privacy & Security"
                    description="Control your profile visibility and privacy."
                  />

                  <div className="px-5 py-2 sm:px-6">
                    <SettingToggle
                      title="Public Profile"
                      description="Allow other users to view your public profile."
                      checked={privacy.showProfile}
                      onChange={(v) => setPrivacy({ ...privacy, showProfile: v })}
                    />
                    <SettingToggle
                      title="Location Sharing"
                      description="Allow sharing your location with assigned providers for bookings."
                      checked={privacy.shareLocation}
                      onChange={(v) => setPrivacy({ ...privacy, shareLocation: v })}
                    />
                    <SettingToggle
                      title="Activity Status"
                      description="Show when you are active on QuikService."
                      checked={privacy.activityStatus}
                      onChange={(v) => setPrivacy({ ...privacy, activityStatus: v })}
                    />

                    <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4">
                      <div className="flex items-start gap-3">
                        <Trash2 className="mt-0.5 text-red-500" size={20} />
                        <div className="flex-1">
                          <h3 className="text-sm font-bold text-red-700">
                            Delete Account
                          </h3>
                          <p className="mt-1 text-xs leading-5 text-red-600">
                            Permanently deleting your account may remove your profile and account data.
                          </p>
                          <button
                            type="button"
                            onClick={() => alert("Connect a secure account deletion flow before enabling this action.")}
                            className="mt-3 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100"
                          >
                            Delete My Account
                          </button>
                        </div>
                      </div>
                    </div>

                    <SaveButton />
                  </div>
                </>
              )}

              {/* Preferences */}
              {activeTab === "preferences" && (
                <form onSubmit={handleSave}>
                  <SectionHeader
                    title="Account Preferences"
                    description="Customize your QuikService experience."
                  />

                  <div className="space-y-5 p-5 sm:p-6">
                    {[
                      {
                        label: "Language",
                        name: "language",
                        icon: Globe,
                        options: ["English", "Urdu"],
                      },
                      {
                        label: "Currency",
                        name: "currency",
                        icon: SettingsIcon,
                        options: ["PKR", "USD", "AED"],
                      },
                      {
                        label: "Appearance",
                        name: "theme",
                        icon: Eye,
                        options: ["Light", "Dark", "System"],
                      },
                    ].map((field) => {
                      const Icon = field.icon;
                      return (
                        <div key={field.name}>
                          <label className="mb-2 block text-sm font-semibold text-slate-700">
                            {field.label}
                          </label>
                          <div className="relative">
                            <Icon
                              size={17}
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <select
                              value={preferences[field.name]}
                              onChange={(e) =>
                                setPreferences({
                                  ...preferences,
                                  [field.name]: e.target.value,
                                })
                              }
                              className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                            >
                              {field.options.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    })}

                    <SaveButton />
                  </div>
                </form>
              )}
            </main>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

const SectionHeader = ({ title, description }) => (
  <div className="border-b border-slate-100 p-5 sm:p-6">
    <h2 className="text-lg font-bold text-ink-900">{title}</h2>
    <p className="mt-1 text-sm text-slate-500">{description}</p>
  </div>
);

const SaveButton = ({ label = "Save Changes" }) => (
  <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
    <button
      type="submit"
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 sm:w-auto"
    >
      <Save size={17} />
      {label}
    </button>
  </div>
);

export default Settings;
