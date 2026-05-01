import { useEffect, useState } from "react";
import { Bell, Lock, Palette, Save, User } from "lucide-react";
import AppLayout from "../components/layout/AppLayout";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Loading from "../components/ui/Loading";
import EmptyState from "../components/ui/EmptyState";
import {
  getProfile,
  updatePassword,
  updatePreferences,
  updateProfile,
} from "../api/profileApi";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/ui/Toast";

const Settings = () => {
  const { refreshUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [profileForm, setProfileForm] = useState({ name: "" });
  const [preferences, setPreferences] = useState({
    adaptiveDifficulty: true,
    aiHelp: true,
    notification: true,
    theme: "light",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [error, setError] = useState("");

  const [toast, setToast] = useState({
    type: "",
    message: "",
  });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProfile();

      setProfile(data.profile);
      setProfileForm({
        name: data.profile?.name || "",
      });
      setPreferences({
        adaptiveDifficulty: data.profile?.preferences?.adaptiveDifficulty ?? true,
        aiHelp: data.profile?.preferences?.aiHelp ?? true,
        notification: data.profile?.preferences?.notification ?? true,
        theme: data.profile?.preferences?.theme || "light",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    if (!profileForm.name.trim()) {
      setToast({
        type: "error",
        message: "Name is required.",
      });
      return;
    }

    try {
      setSavingProfile(true);
      await updateProfile(profileForm);
      await refreshUser();
      await fetchProfile();
      setToast({
        type: "success",
        message: "Profile updated successfully.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.message || "Failed to update profile.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePreferencesSubmit = async (e) => {
    e.preventDefault();

    try {
      setSavingPrefs(true);
      await updatePreferences(preferences);
      await fetchProfile();
      setToast({
        type: "success",
        message: "Preferences updated successfully.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.message || "Failed to update preferences.",
      });
    } finally {
      setSavingPrefs(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (
      !passwordForm.currentPassword ||
      !passwordForm.newPassword ||
      !passwordForm.confirmPassword
    ) {
      setToast({
        type: "error",
        message: "All password fields are required.",
      });
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setToast({
        type: "error",
        message: "New password must be at least 6 characters.",
      });
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setToast({
        type: "error",
        message: "New password and confirm password do not match.",
      });
      return;
    }

    try {
      setSavingPassword(true);
      await updatePassword(passwordForm);

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setToast({
        type: "success",
        message: "Password updated successfully.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.message || "Failed to update password.",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const togglePreference = (key) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  if (loading) {
    return (
      <AppLayout>
        <Loading text="Loading settings..." />
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout>
        <EmptyState
          title="Failed to load settings"
          description={error}
          actionText="Try Again"
          onAction={fetchProfile}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout maxWidth="max-w-5xl">
      <div className="mb-8">
        <p className="text-sm font-semibold text-primary">Profile & Settings</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-950">
          Account Settings
        </h1>
        <p className="mt-2 text-slate-500">
          Manage your profile, learning preferences, and password.
        </p>
      </div>

      <Toast
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ type: "", message: "" })}
      />

      <div className="space-y-6">
        <Card className="p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-primary">
              <User size={23} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                Profile Information
              </h2>
              <p className="text-sm text-slate-500">
                Update your basic account information.
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <Input
              label="Full Name"
              value={profileForm.name}
              onChange={(e) =>
                setProfileForm((prev) => ({
                  ...prev,
                  name: e.target.value,
                }))
              }
            />

            <Input
              label="Email"
              value={profile?.email || ""}
              disabled
              className="bg-slate-50 text-slate-500"
            />

            <Input
              label="Role"
              value={profile?.role || ""}
              disabled
              className="bg-slate-50 text-slate-500 capitalize"
            />

            <Button type="submit" disabled={savingProfile}>
              <Save size={17} />
              {savingProfile ? "Saving..." : "Save Profile"}
            </Button>
          </form>
        </Card>

        <Card className="p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal">
              <Palette size={23} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                Learning Preferences
              </h2>
              <p className="text-sm text-slate-500">
                Control AI help, adaptive difficulty, notifications, and theme.
              </p>
            </div>
          </div>

          <form onSubmit={handlePreferencesSubmit} className="space-y-4">
            <PreferenceSwitch
              title="Adaptive Difficulty"
              description="Adjust quiz difficulty based on your progress."
              checked={preferences.adaptiveDifficulty}
              onClick={() => togglePreference("adaptiveDifficulty")}
            />

            <PreferenceSwitch
              title="AI Help"
              description="Enable explanation and hints while practicing."
              checked={preferences.aiHelp}
              onClick={() => togglePreference("aiHelp")}
            />

            <PreferenceSwitch
              title="Notification"
              description="Receive learning reminder and progress updates."
              checked={preferences.notification}
              onClick={() => togglePreference("notification")}
              icon={<Bell size={20} />}
            />

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">
                Theme
              </label>
              <select
                value={preferences.theme}
                onChange={(e) =>
                  setPreferences((prev) => ({
                    ...prev,
                    theme: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-blue-100"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>

            <Button type="submit" disabled={savingPrefs}>
              <Save size={17} />
              {savingPrefs ? "Saving..." : "Save Preferences"}
            </Button>
          </form>
        </Card>

        <Card className="p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Lock size={23} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                Change Password
              </h2>
              <p className="text-sm text-slate-500">
                Update your password for account security.
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <Input
              label="Current Password"
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm((prev) => ({
                  ...prev,
                  currentPassword: e.target.value,
                }))
              }
            />

            <Input
              label="New Password"
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) =>
                setPasswordForm((prev) => ({
                  ...prev,
                  newPassword: e.target.value,
                }))
              }
            />

            <Input
              label="Confirm New Password"
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                setPasswordForm((prev) => ({
                  ...prev,
                  confirmPassword: e.target.value,
                }))
              }
            />

            <Button type="submit" variant="danger" disabled={savingPassword}>
              <Lock size={17} />
              {savingPassword ? "Updating..." : "Update Password"}
            </Button>
          </form>
        </Card>
      </div>
    </AppLayout>
  );
};

const PreferenceSwitch = ({ title, description, checked, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-4 rounded-2xl border border-slate-200 p-4 text-left transition hover:bg-slate-50"
    >
      <div>
        <p className="font-bold text-slate-950">{title}</p>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      <span
        className={`flex h-7 w-12 items-center rounded-full p-1 transition ${
          checked ? "bg-primary" : "bg-slate-300"
        }`}
      >
        <span
          className={`h-5 w-5 rounded-full bg-white transition ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
};

export default Settings;