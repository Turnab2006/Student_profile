import {
  BookOpen,
  Layers,
  Users,
  ClipboardCheck,
  CreditCard,
  Mail,
  PhoneCall,
  Building2,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  History,
  BarChart3,
  ShieldCheck,
  ShieldAlert,
  IdCard,
} from "lucide-react";

export default function FacultyDashboardHome({
  faculty,
  assignedClasses = [],
  assignedStudents = [],
  attendanceRecords = [],
  onNavigate,
}) {
  const assignments = faculty?.assignments || [];
  const uniqueSectionsCount = new Set(
    assignments.map((a) => `${a.className}|${a.section}`)
  ).size;

  const statCards = [
    {
      label: "Assigned Subjects",
      value: String(assignments.length),
      note: "Active course load",
      icon: BookOpen,
      cardClass: "bg-white border border-slate-200 border-l-4 border-l-[#7656f4]",
      iconWrap: "bg-[#F3EEFF] text-[#7656f4]",
      tab: "subjects",
    },
    {
      label: "Assigned Classes",
      value: String(new Set(assignments.map((a) => a.className)).size),
      note: `${assignedClasses.length} semester cohort${assignedClasses.length === 1 ? "" : "s"}`,
      icon: Layers,
      cardClass: "bg-white border border-slate-200 border-l-4 border-l-[#22C55E]",
      iconWrap: "bg-[#EAFBF1] text-[#22C55E]",
      tab: "classes",
    },
    {
      label: "Assigned Sections",
      value: String(uniqueSectionsCount),
      note: "Class & section pairs",
      icon: CalendarDays,
      cardClass: "bg-white border border-slate-200 border-l-4 border-l-[#F59E0B]",
      iconWrap: "bg-[#FFF5E8] text-[#F59E0B]",
      tab: "classes",
    },
    {
      label: "Total Students",
      value: String(assignedStudents.length),
      note: "Across assigned sections",
      icon: Users,
      cardClass: "bg-white border border-slate-200 border-l-4 border-l-[#3B82F6]",
      iconWrap: "bg-[#EEF5FF] text-[#3B82F6]",
      tab: "students",
    },
  ];

  const recentRecords = attendanceRecords.slice(0, 5);
  const recentAssignments = assignments.slice(0, 4);

  return (
    <main className="space-y-4 p-3 sm:p-5 pb-10 w-full max-w-full">
      {/* Hero Profile Card matching MentorProfileCard style */}
      <article className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#5b3be8] via-[#7656f4] to-[#8b6ff8] text-white p-5 sm:p-6 shadow-lg shadow-purple-900/15">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.45) 1.2px, transparent 1.2px)",
            backgroundSize: "14px 14px",
          }}
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <img
              src={faculty?.avatar}
              alt={faculty?.name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-white/60 shadow-md shrink-0 bg-white/10"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  {faculty?.name}
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold backdrop-blur-xs">
                  <CheckCircle2 size={13} />
                  Verified Faculty
                </span>
              </div>
              <p className="text-xs sm:text-sm text-purple-100 font-medium">
                {faculty?.designation} • Department of {faculty?.department}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 font-semibold">
                  <CreditCard size={13} />
                  {faculty?.facultyId}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 font-semibold">
                  <Building2 size={13} />
                  {faculty?.department}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 font-semibold">
                  <Mail size={13} />
                  {faculty?.email}
                </span>
                {faculty?.phone && (
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 font-semibold">
                    <PhoneCall size={13} />
                    {faculty.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate?.("take-attendance")}
              className="px-4 py-2.5 rounded-xl bg-white text-[#6242e2] hover:bg-purple-50 text-xs sm:text-sm font-bold shadow-md flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              <ClipboardCheck size={17} />
              <span>Take Attendance</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.("profile", { openDigitalId: true })}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer"
            >
              <IdCard size={16} />
              <span>Digital ID Card</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.("profile")}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs sm:text-sm font-bold transition-all cursor-pointer"
            >
              View Profile
            </button>
          </div>
        </div>
      </article>

      {/* 4 KPI Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate?.(card.tab)}
              className={`${card.cardClass} rounded-2xl p-4 flex items-center justify-between text-left shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer`}
            >
              <div>
                <p className="text-xs font-semibold text-slate-500">{card.label}</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">{card.value}</p>
                <p className="text-[11px] font-medium text-slate-400 mt-0.5">{card.note}</p>
              </div>
              <div className={`w-11 h-11 rounded-2xl ${card.iconWrap} flex items-center justify-center shrink-0`}>
                <Icon size={22} />
              </div>
            </button>
          );
        })}
      </section>

      {/* Quick Actions + Admin Permission Status */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Recent Attendance Records (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Recent Attendance Records</h3>
                <p className="text-xs text-slate-400">Latest attendance sessions submitted by you</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate?.("attendance-history")}
                className="text-xs font-bold text-[#7656f4] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>View History</span>
                <ArrowRight size={13} />
              </button>
            </div>

            {recentRecords.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">
                No attendance submitted yet. Click &ldquo;Take Attendance&rdquo; to record your first session.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#f7f5ff] text-[#7656f4] text-xs font-bold">
                      <th className="py-2.5 px-3 rounded-l-xl">Subject</th>
                      <th className="py-2.5 px-3">Class &amp; Section</th>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3 text-center">Present / Total</th>
                      <th className="py-2.5 px-3 text-right rounded-r-xl">Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentRecords.map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-3">
                          <div className="font-bold text-slate-800">{rec.subjectCode}</div>
                          <div className="text-[11px] text-slate-400 truncate max-w-[170px]">{rec.subjectName}</div>
                        </td>
                        <td className="py-3 px-3 font-medium text-slate-700">
                          {rec.className} • {rec.section}
                        </td>
                        <td className="py-3 px-3 text-slate-500 font-medium">{rec.date}</td>
                        <td className="py-3 px-3 text-center font-bold text-slate-800">
                          {rec.presentCount} / {rec.totalStudents}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              rec.percentage >= 75
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {rec.percentage}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Quick Access & Recently Assigned Subjects (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Quick Actions */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900">Quick Access</h3>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  faculty?.canEditAttendance
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                {faculty?.canEditAttendance ? <ShieldCheck size={12} /> : <ShieldAlert size={12} />}
                {faculty?.canEditAttendance ? "Attendance Edit Allowed" : "Edit Locked by Admin"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate?.("take-attendance")}
                className="p-3 rounded-2xl bg-[#F0FDF4] border border-[#DCFCE7] hover:shadow-xs text-left transition-all cursor-pointer"
              >
                <ClipboardCheck size={20} className="text-[#16A34A] mb-1.5" />
                <div className="text-xs font-bold text-[#16A34A]">Take Attendance</div>
                <div className="text-[11px] text-slate-500">Mark section roll-call</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate?.("attendance-history")}
                className="p-3 rounded-2xl bg-[#F9F5FF] border border-[#ECD9FF] hover:shadow-xs text-left transition-all cursor-pointer"
              >
                <History size={20} className="text-[#7656f4] mb-1.5" />
                <div className="text-xs font-bold text-[#7656f4]">Attendance History</div>
                <div className="text-[11px] text-slate-500">{attendanceRecords.length} sessions logged</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate?.("attendance-reports")}
                className="p-3 rounded-2xl bg-[#F0F5FF] border border-[#D6E4FF] hover:shadow-xs text-left transition-all cursor-pointer"
              >
                <BarChart3 size={20} className="text-[#2384FD] mb-1.5" />
                <div className="text-xs font-bold text-[#2384FD]">Export PDF Reports</div>
                <div className="text-[11px] text-slate-500">Subject & student stats</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate?.("students")}
                className="p-3 rounded-2xl bg-[#FFF9EE] border border-[#FFE8C2] hover:shadow-xs text-left transition-all cursor-pointer"
              >
                <Users size={20} className="text-[#D97706] mb-1.5" />
                <div className="text-xs font-bold text-[#D97706]">My Students</div>
                <div className="text-[11px] text-slate-500">{assignedStudents.length} enrolled</div>
              </button>
            </div>
          </div>

          {/* Recently Assigned Subjects & Classes */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 sm:p-5">
            <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Recently Assigned Subjects</h3>
              <button
                type="button"
                onClick={() => onNavigate?.("subjects")}
                className="text-xs font-bold text-[#7656f4] hover:underline cursor-pointer"
              >
                All ({assignments.length})
              </button>
            </div>

            {recentAssignments.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No subjects assigned by Admin yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentAssignments.map((asg) => (
                  <div
                    key={asg.id}
                    className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/70 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#f0eaff] text-[#7656f4]">
                          {asg.subjectCode}
                        </span>
                        <span className="text-xs font-bold text-slate-800 truncate">
                          {asg.subjectName}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        {asg.className} • {asg.section} • {asg.semester} ({asg.academicYear})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate?.("take-attendance", asg)}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-purple-200 text-[#7656f4] hover:bg-[#7656f4] hover:text-white text-xs font-bold transition-colors shrink-0 cursor-pointer"
                    >
                      Mark
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
