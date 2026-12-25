import { useState } from "react";
import {
  User,
  Mail,
  Phone,
  Building2,
  MapPin,
  Award,
  BookOpen,
  Layers,
  CheckCircle2,
  Save,
  Camera,
  IdCard,
} from "lucide-react";
import { updateFacultyProfile } from "../../data/facultyStore";
import FacultyDigitalIdSection from "../../components/faculty/FacultyDigitalIdSection";

export default function FacultyProfile({
  faculty,
  assignedClasses = [],
  initialShowDigitalId = false,
  onFacultyUpdated,
}) {
  const [showDigitalId, setShowDigitalId] = useState(initialShowDigitalId);
  const [form, setForm] = useState({
    name: faculty?.name || "",
    phone: faculty?.phone || "",
    officeLocation: faculty?.officeLocation || "",
    qualification: faculty?.qualification || "",
    bio: faculty?.bio || "",
    avatar: faculty?.avatar || "",
  });
  const [toast, setToast] = useState(null);

  const handleSave = (e) => {
    e.preventDefault();
    const res = updateFacultyProfile(faculty.facultyId, form);
    if (res.ok) {
      onFacultyUpdated?.(res.faculty);
      setToast({ type: "success", msg: "Faculty profile updated successfully!" });
    } else {
      setToast({ type: "error", msg: res.error || "Unable to update profile." });
    }
    setTimeout(() => setToast(null), 2600);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, avatar: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <main className="p-3 sm:p-5 pb-10 space-y-5 max-w-6xl mx-auto">
      {toast && (
        <div
          className={`p-3.5 rounded-2xl border text-xs sm:text-sm font-bold flex items-center gap-2 shadow-xs ${
            toast.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <CheckCircle2 size={18} />
          <span>{toast.msg}</span>
        </div>
      )}

      {showDigitalId ? (
        <FacultyDigitalIdSection
          faculty={faculty}
          onBack={() => setShowDigitalId(false)}
          showToast={(msg) => {
            setToast({ type: "success", msg });
            setTimeout(() => setToast(null), 2600);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Identity Summary (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <img
                  src={form.avatar || faculty?.avatar}
                  alt={faculty?.name}
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-purple-200"
                />
                <label
                  htmlFor="faculty-avatar-upload"
                  className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] text-white flex items-center justify-center shadow-md cursor-pointer"
                  title="Change Profile Picture"
                >
                  <Camera size={14} />
                </label>
                <input
                  id="faculty-avatar-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </div>
              <div className="min-w-0">
                <span className="px-2.5 py-0.5 rounded-full bg-[#f0eaff] text-[#7656f4] text-[11px] font-bold">
                  {faculty?.facultyId}
                </span>
                <h2 className="text-lg font-extrabold text-slate-900 mt-1 truncate">
                  {faculty?.name}
                </h2>
                <p className="text-xs font-semibold text-slate-500">{faculty?.designation}</p>
              </div>
            </div>

            <div className="space-y-2 text-xs pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <Mail size={14} className="text-[#7656f4]" /> Email
                </span>
                <span className="font-bold text-slate-800 truncate ml-2">{faculty?.email}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <Building2 size={14} className="text-[#7656f4]" /> Department
                </span>
                <span className="font-bold text-slate-800">{faculty?.department}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <Award size={14} className="text-[#7656f4]" /> Account Status
                </span>
                <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  {faculty?.status}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowDigitalId(true)}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#5b3be8] to-[#7656f4] hover:from-[#4f2bd8] hover:to-[#6242e2] text-white text-xs sm:text-sm font-bold shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99]"
            >
              <IdCard size={16} />
              <span>View Digital Faculty ID Card</span>
            </button>
          </div>

          {/* Assigned Subjects & Classes Summary */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BookOpen size={16} className="text-[#7656f4]" />
              <span>Assigned Subjects ({faculty?.assignments?.length || 0})</span>
            </h3>
            <div className="space-y-2">
              {(faculty?.assignments || []).map((asg) => (
                <div
                  key={asg.id}
                  className="p-2.5 rounded-xl bg-[#f8f6ff] border border-purple-100 text-xs flex items-center justify-between"
                >
                  <div>
                    <span className="font-bold text-[#7656f4]">{asg.subjectCode}</span>
                    <span className="font-semibold text-slate-800 ml-1.5">{asg.subjectName}</span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 shrink-0 ml-2">
                    {asg.section}
                  </span>
                </div>
              ))}
            </div>

            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 pt-2 border-t border-slate-100">
              <Layers size={16} className="text-[#7656f4]" />
              <span>Assigned Classes ({assignedClasses.length})</span>
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {assignedClasses.map((cls) => (
                <span
                  key={cls.key}
                  className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700"
                >
                  {cls.className} • {cls.section}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Edit Form (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-[#f0eaff] text-[#7656f4] flex items-center justify-center">
              <User size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Edit Permitted Profile Details</h3>
              <p className="text-xs text-slate-400">
                Faculty ID, Email, Department &amp; Designation are managed by the Administrator.
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-800 outline-none focus:border-[#7656f4] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Phone Number</label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-800 outline-none focus:border-[#7656f4] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Faculty ID (Read-Only)</label>
                <input
                  type="text"
                  value={faculty?.facultyId || ""}
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-sm font-mono font-bold text-slate-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Department (Read-Only)</label>
                <input
                  type="text"
                  value={faculty?.department || ""}
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-sm font-bold text-slate-500 cursor-not-allowed"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Office / Cabin Location</label>
                <div className="relative">
                  <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={form.officeLocation}
                    onChange={(e) => setForm({ ...form, officeLocation: e.target.value })}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-800 outline-none focus:border-[#7656f4] focus:bg-white"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Academic Qualification</label>
                <input
                  type="text"
                  value={form.qualification}
                  onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-800 outline-none focus:border-[#7656f4] focus:bg-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Profile Picture URL</label>
                <input
                  type="url"
                  value={form.avatar}
                  onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-800 outline-none focus:border-[#7656f4] focus:bg-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Academic Bio</label>
                <textarea
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-800 outline-none focus:border-[#7656f4] focus:bg-white resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] text-white text-sm font-bold shadow-sm flex items-center gap-2 transition-all cursor-pointer active:scale-95"
              >
                <Save size={16} />
                <span>Save Profile Changes</span>
              </button>
            </div>
          </form>
        </div>
      </div>
      )}
    </main>
  );
}
