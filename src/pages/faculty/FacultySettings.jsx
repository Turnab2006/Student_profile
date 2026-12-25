import { useState } from "react";
import {
  UserRound,
  Lock,
  Bell,
  Eye,
  EyeOff,
  Save,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ShieldCheck,
  Phone,
  MapPin,
} from "lucide-react";
import {
  changeFacultyPassword,
  updateFacultyProfile,
} from "../../data/facultyStore";

export default function FacultySettings({
  faculty,
  initialTab = "profile",
  onFacultyUpdated,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [feedback, setFeedback] = useState(null);

  const [profileForm, setProfileForm] = useState({
    name: faculty?.name || "",
    phone: faculty?.phone || "",
    officeLocation: faculty?.officeLocation || "",
    qualification: faculty?.qualification || "",
    bio: faculty?.bio || "",
  });

  const [passwords, setPasswords] = useState({
    current: "",
    newPass: "",
    confirm: "",
  });
  const [showPass, setShowPass] = useState(false);

  const [notifications, setNotifications] = useState({
    attendanceReminders: true,
    adminAssignmentAlerts: true,
    editPermissionAlerts: true,
    departmentNotices: true,
    emailChannel: true,
  });

  const showToast = (type, msg) => {
    setFeedback({ type, msg });
    setTimeout(() => setFeedback(null), 3200);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const res = updateFacultyProfile(faculty.facultyId, profileForm);
    if (res.ok) {
      onFacultyUpdated?.(res.faculty);
      showToast("success", "Faculty profile & availability settings saved.");
    } else {
      showToast("error", res.error || "Unable to save settings.");
    }
  };

  const handleSavePassword = (e) => {
    e.preventDefault();
    if (passwords.newPass !== passwords.confirm) {
      showToast("error", "New password and confirmation do not match.");
      return;
    }
    const res = changeFacultyPassword(
      faculty.facultyId,
      passwords.current,
      passwords.newPass
    );
    if (!res.ok) {
      showToast("error", res.error);
      return;
    }
    setPasswords({ current: "", newPass: "", confirm: "" });
    showToast("success", "Password updated successfully! Use it on your next login.");
  };

  const handleSaveNotifications = (e) => {
    e.preventDefault();
    showToast("success", "Notification preferences updated.");
  };

  const passwordChecks = [
    { label: "Minimum 8 characters length", ok: passwords.newPass.length >= 8 },
    { label: "Contains at least one number", ok: /\d/.test(passwords.newPass) },
    { label: "Contains uppercase or lowercase letters", ok: /[a-zA-Z]/.test(passwords.newPass) },
    {
      label: "New password matches confirmation",
      ok: Boolean(passwords.newPass) && passwords.newPass === passwords.confirm,
    },
  ];

  const tabs = [
    { id: "profile", label: "Profile & Availability", icon: UserRound },
    { id: "security", label: "Security & Password", icon: Lock },
    { id: "notifications", label: "Notification Preferences", icon: Bell },
  ];

  return (
    <main className="p-3 sm:p-5 pb-10 space-y-4 max-w-6xl mx-auto">
      {feedback && (
        <div
          className={`p-3.5 rounded-2xl border text-xs sm:text-sm font-bold flex items-center gap-2 shadow-xs ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Top Settings Tab Bar matching MentorSettings */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-2 shadow-2xs flex flex-wrap gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setFeedback(null);
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                isActive
                  ? "bg-[#7656f4] text-white shadow-xs"
                  : "text-slate-600 hover:bg-[#f0eaff] hover:text-[#7656f4]"
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PROFILE & AVAILABILITY */}
      {activeTab === "profile" && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-2xs space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3.5">
              <img
                src={faculty?.avatar}
                alt={faculty?.name}
                className="w-14 h-14 rounded-2xl object-cover border border-purple-200"
              />
              <div>
                <h2 className="text-base font-bold text-slate-900">{faculty?.name}</h2>
                <p className="text-xs text-slate-500">
                  {faculty?.facultyId} • {faculty?.department} • {faculty?.designation}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold self-start sm:self-center">
              <ShieldCheck size={14} />
              {faculty?.status} Faculty
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-[#7656f4]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Contact Phone</label>
              <div className="relative">
                <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-[#7656f4]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Office / Cabin Location</label>
              <div className="relative">
                <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={profileForm.officeLocation}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, officeLocation: e.target.value })
                  }
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-[#7656f4]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Qualification</label>
              <input
                type="text"
                value={profileForm.qualification}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, qualification: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-[#7656f4]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Academic Bio</label>
              <textarea
                rows={3}
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-[#7656f4] resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] text-white text-sm font-bold shadow-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Save size={16} />
              <span>Save Profile Settings</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: SECURITY & PASSWORD */}
      {activeTab === "security" && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-2xs space-y-6">
          <div className="flex items-center gap-3.5 border-b border-slate-100 pb-4">
            <div className="w-11 h-11 rounded-2xl bg-[#f0eaff] text-[#7656f4] flex items-center justify-center shrink-0">
              <Lock size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Account Security &amp; Credentials</h3>
              <p className="text-xs text-slate-400">
                Change login password for Faculty ID: <strong className="text-slate-700">{faculty?.facultyId}</strong>
              </p>
            </div>
          </div>

          <form onSubmit={handleSavePassword} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Current Password</label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    value={passwords.current}
                    onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                    placeholder="Enter current password"
                    className="w-full px-3.5 py-2.5 pr-10 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:bg-white focus:border-[#7656f4]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">New Password</label>
                <input
                  type={showPass ? "text" : "password"}
                  required
                  value={passwords.newPass}
                  onChange={(e) => setPasswords({ ...passwords, newPass: e.target.value })}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:bg-white focus:border-[#7656f4]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Confirm New Password</label>
                <input
                  type={showPass ? "text" : "password"}
                  required
                  value={passwords.confirm}
                  onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                  placeholder="Re-type new password"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:bg-white focus:border-[#7656f4]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] text-white text-sm font-bold shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound size={16} />
                <span>Update Password</span>
              </button>
            </div>

            <div className="bg-[#FAF8FF] border border-purple-100 rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <h4 className="text-xs font-bold text-[#4c1d95] uppercase tracking-wider mb-3">
                  Password Requirements Checklist
                </h4>
                <ul className="space-y-2.5">
                  {passwordChecks.map((item) => (
                    <li key={item.label} className="flex items-center gap-2 text-xs text-slate-700">
                      <CheckCircle2
                        size={16}
                        className={item.ok ? "text-emerald-500 shrink-0" : "text-slate-300 shrink-0"}
                      />
                      <span>{item.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-3 border-t border-purple-100 text-[11px] text-slate-500">
                Updated password takes effect immediately on the Faculty Login screen.
              </div>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: NOTIFICATION PREFERENCES */}
      {activeTab === "notifications" && (
        <form
          onSubmit={handleSaveNotifications}
          className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-2xs space-y-5"
        >
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-base font-bold text-slate-900">Faculty Notification Preferences</h3>
            <p className="text-xs text-slate-400">
              Control alerts for attendance reminders, Admin subject assignments, and notices.
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                key: "attendanceReminders",
                title: "Daily Attendance Reminders",
                desc: "Remind if attendance has not been submitted for scheduled classes.",
              },
              {
                key: "adminAssignmentAlerts",
                title: "New Subject & Class Assignments",
                desc: "Notify immediately when Admin assigns or updates a subject/section.",
              },
              {
                key: "editPermissionAlerts",
                title: "Attendance Edit Permission Updates",
                desc: "Alert when Admin enables or locks attendance editing permission.",
              },
              {
                key: "departmentNotices",
                title: "Department & Exam Cell Circulars",
                desc: "Receive official academic announcements and schedule updates.",
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 cursor-pointer"
              >
                <div>
                  <p className="text-sm font-bold text-slate-800">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications[item.key]}
                  onChange={(e) =>
                    setNotifications({ ...notifications, [item.key]: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#7656f4] cursor-pointer"
                />
              </label>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] text-white text-sm font-bold shadow-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Save size={16} />
              <span>Save Preferences</span>
            </button>
          </div>
        </form>
      )}
    </main>
  );
}
