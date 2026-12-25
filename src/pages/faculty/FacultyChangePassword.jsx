import { useState } from "react";
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, KeyRound } from "lucide-react";
import { changeFacultyPassword } from "../../data/facultyStore";

export default function FacultyChangePassword({ faculty }) {
  const [current, setCurrent] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const checks = [
    { label: "Minimum 8 characters length", ok: newPass.length >= 8 },
    { label: "Contains at least one number", ok: /\d/.test(newPass) },
    { label: "Contains uppercase or lowercase letters", ok: /[a-zA-Z]/.test(newPass) },
    { label: "New password matches confirmation", ok: Boolean(newPass) && newPass === confirm },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (newPass !== confirm) {
      setFeedback({ type: "error", msg: "New password and confirmation do not match." });
      return;
    }
    const res = changeFacultyPassword(faculty.facultyId, current, newPass);
    if (!res.ok) {
      setFeedback({ type: "error", msg: res.error });
      return;
    }
    setCurrent("");
    setNewPass("");
    setConfirm("");
    setFeedback({ type: "success", msg: "Password updated successfully! Use your new password next time you sign in." });
  };

  return (
    <main className="p-3 sm:p-5 pb-10 max-w-4xl mx-auto">
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-2xs space-y-6">
        <div className="flex items-center gap-3.5 border-b border-slate-100 pb-4">
          <div className="w-11 h-11 rounded-2xl bg-[#f0eaff] text-[#7656f4] flex items-center justify-center shrink-0">
            <Lock size={20} />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Account Security &amp; Password
            </h2>
            <p className="text-xs text-slate-400">
              Update login credentials for Faculty ID: <strong className="text-slate-700">{faculty?.facultyId}</strong>
            </p>
          </div>
        </div>

        {feedback && (
          <div
            className={`p-3.5 rounded-2xl border text-xs sm:text-sm font-bold flex items-center gap-2 ${
              feedback.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {feedback.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{feedback.msg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Current Password</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={current}
                  onChange={(e) => setCurrent(e.target.value)}
                  placeholder="Enter current password"
                  required
                  className="w-full px-3.5 py-2.5 pr-10 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 outline-none focus:bg-white focus:border-[#7656f4]"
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
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Minimum 8 characters"
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 outline-none focus:bg-white focus:border-[#7656f4]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Confirm New Password</label>
              <input
                type={showPass ? "text" : "password"}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter new password"
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 outline-none focus:bg-white focus:border-[#7656f4]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] text-white text-sm font-bold shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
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
                {checks.map((item) => (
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
              Password changes take effect immediately for all future Faculty Portal logins.
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
