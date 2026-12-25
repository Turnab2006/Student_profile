import { useState, useMemo, useEffect } from "react";
import {
  Search,
  Plus,
  Users,
  BookOpen,
  ShieldCheck,
  ShieldOff,
  Pencil,
  Trash2,
  X,
  Menu,
  CheckCircle2,
  AlertCircle,
  Eye,
  Download,
  ClipboardCheck,
  UserCheck,
  Lock,
  Unlock,
} from "lucide-react";
import AdminProfile from "../../components/admin/AdminProfile";
import {
  getFacultyAccounts,
  getAllAttendanceRecords,
  createFacultyAccount,
  toggleFacultyStatus,
  toggleFacultyAttendanceEditPermission,
  addAssignmentToFaculty,
  removeAssignmentFromFaculty,
  ACADEMIC_YEARS,
  SEMESTERS,
  DEPARTMENTS,
  SECTIONS,
  SUBJECT_CATALOG,
} from "../../data/facultyStore";
import { exportAttendancePdf } from "../../utils/pdfExport";

const YEARS_LIST = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

export default function FacultyManagement({ onNavigate, onOpenSidebar }) {
  const [activeSubTab, setActiveSubTab] = useState("accounts"); // 'accounts' | 'monitoring'
  const [accounts, setAccounts] = useState(() => getFacultyAccounts());
  const [attendanceRecords, setAttendanceRecords] = useState(() => getAllAttendanceRecords());
  const [searchQuery, setSearchQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Monitoring filters
  const [monFacultyFilter, setMonFacultyFilter] = useState("All");
  const [monSubjectFilter, setMonSubjectFilter] = useState("All");
  const [monDateFilter, setMonDateFilter] = useState("");
  const [viewingSession, setViewingSession] = useState(null);

  // Create Faculty Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newForm, setNewForm] = useState({
    name: "",
    facultyId: "",
    email: "",
    password: "",
    department: "CSE",
    designation: "Assistant Professor",
    phone: "",
    qualification: "",
    canEditAttendance: true,
  });

  // Assign Subjects Modal
  const [assigningFacultyId, setAssigningFacultyId] = useState(null);
  const [assignForm, setAssignForm] = useState({
    catalogCode: SUBJECT_CATALOG[0].code,
    subjectCode: SUBJECT_CATALOG[0].code,
    subjectName: SUBJECT_CATALOG[0].name,
    department: SUBJECT_CATALOG[0].department,
    academicYear: ACADEMIC_YEARS[0],
    yearStr: SUBJECT_CATALOG[0].year,
    semester: SUBJECT_CATALOG[0].semester,
    section: SECTIONS[0],
    credits: SUBJECT_CATALOG[0].credits,
  });

  const [toast, setToast] = useState(null);

  const notify = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  };

  const refreshData = () => {
    setAccounts(getFacultyAccounts());
    setAttendanceRecords(getAllAttendanceRecords());
  };

  useEffect(() => {
    window.addEventListener("trackademy-faculty-sync", refreshData);
    return () => window.removeEventListener("trackademy-faculty-sync", refreshData);
  }, []);

  const assigningFaculty = useMemo(
    () => accounts.find((f) => f.facultyId === assigningFacultyId) || null,
    [accounts, assigningFacultyId]
  );

  const filteredAccounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return accounts.filter((f) => {
      const matchQ =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.facultyId.toLowerCase().includes(q) ||
        f.email.toLowerCase().includes(q) ||
        f.department.toLowerCase().includes(q);
      const matchD = deptFilter === "All" || f.department === deptFilter;
      const matchS = statusFilter === "All" || f.status === statusFilter;
      return matchQ && matchD && matchS;
    });
  }, [accounts, searchQuery, deptFilter, statusFilter]);

  const filteredMonitoring = useMemo(() => {
    return attendanceRecords
      .filter((r) => {
        const matchF = monFacultyFilter === "All" || r.facultyId === monFacultyFilter;
        const matchS = monSubjectFilter === "All" || r.subjectCode === monSubjectFilter;
        const matchD = !monDateFilter || r.date === monDateFilter;
        return matchF && matchS && matchD;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [attendanceRecords, monFacultyFilter, monSubjectFilter, monDateFilter]);

  const handleCreateFaculty = (e) => {
    e.preventDefault();
    const res = createFacultyAccount(newForm);
    if (!res.ok) {
      notify("error", res.error);
      return;
    }
    refreshData();
    setCreateOpen(false);
    setNewForm({
      name: "",
      facultyId: "",
      email: "",
      password: "",
      department: "CSE",
      designation: "Assistant Professor",
      phone: "",
      qualification: "",
      canEditAttendance: true,
    });
    notify("success", `Faculty account "${res.faculty.name}" (${res.faculty.facultyId}) created!`);
  };

  const handleCatalogPick = (code) => {
    if (code === "CUSTOM") {
      setAssignForm((prev) => ({
        ...prev,
        catalogCode: "CUSTOM",
        subjectCode: "",
        subjectName: "",
      }));
      return;
    }
    const found = SUBJECT_CATALOG.find((s) => s.code === code);
    if (found) {
      setAssignForm((prev) => ({
        ...prev,
        catalogCode: found.code,
        subjectCode: found.code,
        subjectName: found.name,
        department: found.department,
        yearStr: found.year,
        semester: found.semester,
        credits: found.credits,
      }));
    }
  };

  const handleAddAssignment = (e) => {
    e.preventDefault();
    if (!assigningFaculty) return;
    const res = addAssignmentToFaculty(assigningFaculty.facultyId, assignForm);
    if (!res.ok) {
      notify("error", res.error);
      return;
    }
    refreshData();
    notify("success", `Assigned ${assignForm.subjectCode} (${assignForm.department} - ${assignForm.yearStr} - ${assignForm.section})!`);
  };

  const handleRemoveAssignment = (facultyId, asgId) => {
    const res = removeAssignmentFromFaculty(facultyId, asgId);
    if (res.ok) {
      refreshData();
      notify("success", "Subject assignment removed.");
    }
  };

  const handleExportMonitoringPdf = () => {
    exportAttendancePdf({
      filename: "Admin_Faculty_Attendance_Monitor.pdf",
      title: "Admin Faculty Attendance Monitoring Report",
      subtitle: "Consolidated attendance sessions submitted across departments",
      meta: [
        { label: "Faculty Filter", value: monFacultyFilter },
        { label: "Subject Filter", value: monSubjectFilter },
        { label: "Date Filter", value: monDateFilter || "All Dates" },
        { label: "Total Sessions", value: String(filteredMonitoring.length) },
      ],
      columns: [
        { header: "Date", width: 1.0 },
        { header: "Faculty", width: 1.6 },
        { header: "Subject", width: 1.6 },
        { header: "Class & Sec", width: 1.5 },
        { header: "Present", width: 0.7 },
        { header: "Absent", width: 0.7 },
        { header: "Rate", width: 0.7 },
      ],
      rows: filteredMonitoring.map((r) => [
        r.date,
        `${r.facultyName} (${r.facultyId})`,
        `${r.subjectCode} - ${r.subjectName}`,
        `${r.className} (${r.section})`,
        String(r.presentCount),
        String(r.absentCount),
        `${r.percentage}%`,
      ]),
    });
  };

  const activeCount = accounts.filter((f) => f.status === "Active").length;
  const totalAssignments = accounts.reduce((acc, f) => acc + (f.assignments?.length || 0), 0);

  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden font-['Roboto',sans-serif] bg-[#f8fafc]">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 h-[56px] sm:h-[65px] bg-white border-b border-gray-100 px-4 py-3 sm:px-6 flex items-center justify-between shrink-0 shadow-2xs w-full">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 pr-1">
          <button
            type="button"
            onClick={() => {
              if (onOpenSidebar) onOpenSidebar();
              else window.dispatchEvent(new CustomEvent("toggle-mobile-sidebar"));
            }}
            className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-gray-100/80 hover:bg-gray-200 active:scale-95 flex items-center justify-center text-gray-700 lg:hidden cursor-pointer transition-all shrink-0"
            aria-label="Open sidebar"
          >
            <Menu size={19} />
          </button>
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-bold text-gray-800 tracking-tight truncate">
              Faculty Management
            </h1>
            <p className="text-xs text-gray-400 mt-0.5 truncate hidden sm:block">
              Create faculty accounts, assign subjects &amp; classes, control permissions &amp; monitor attendance
            </p>
          </div>
        </div>
        <AdminProfile name="John Doe" role="Super Admin" avatar="JD" onNavigate={onNavigate} />
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {toast && (
          <div
            className={`p-3.5 rounded-2xl border text-xs sm:text-sm font-bold flex items-center justify-between gap-2 shadow-xs ${
              toast.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === "success" ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
              <span>{toast.msg}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="cursor-pointer">
              <X size={15} />
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#0da651] flex items-center justify-center shrink-0">
              <Users size={20} />
            </div>
            <div>
              <p className="text-lg font-extrabold text-gray-900">{accounts.length}</p>
              <p className="text-xs font-semibold text-gray-500">Total Faculty</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <UserCheck size={20} />
            </div>
            <div>
              <p className="text-lg font-extrabold text-gray-900">{activeCount}</p>
              <p className="text-xs font-semibold text-gray-500">Active Accounts</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <BookOpen size={20} />
            </div>
            <div>
              <p className="text-lg font-extrabold text-gray-900">{totalAssignments}</p>
              <p className="text-xs font-semibold text-gray-500">Subject Assignments</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <ClipboardCheck size={20} />
            </div>
            <div>
              <p className="text-lg font-extrabold text-gray-900">{attendanceRecords.length}</p>
              <p className="text-xs font-semibold text-gray-500">Attendance Logs</p>
            </div>
          </div>
        </div>

        {/* Sub-Tab Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start">
            <button
              type="button"
              onClick={() => setActiveSubTab("accounts")}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeSubTab === "accounts"
                  ? "bg-[#0da651] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Faculty Accounts &amp; Assignments
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab("monitoring")}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeSubTab === "monitoring"
                  ? "bg-[#0da651] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Attendance Monitor ({attendanceRecords.length})
            </button>
          </div>

          {activeSubTab === "accounts" ? (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#0da651] hover:bg-green-700 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <Plus size={16} />
              <span>Create Faculty Account</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleExportMonitoringPdf}
              className="px-4 py-2.5 rounded-xl bg-[#0da651] hover:bg-green-700 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <Download size={16} />
              <span>Export Monitor PDF</span>
            </button>
          )}
        </div>

        {/* TAB 1: ACCOUNTS & ASSIGNMENTS */}
        {activeSubTab === "accounts" && (
          <>
            <div className="bg-white rounded-2xl p-3 sm:px-4 border border-slate-200/80 shadow-2xs flex flex-col md:flex-row items-center gap-2.5">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search faculty by name, ID, email or department..."
                  className="w-full h-10 pl-9 pr-4 rounded-full bg-slate-50 border border-gray-200 text-sm text-gray-800 outline-none focus:border-[#0da651] focus:bg-white"
                />
              </div>
              <div className="flex items-center gap-2 w-full md:w-auto">
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="h-9 px-3 rounded-xl bg-white border border-gray-200 text-xs sm:text-sm font-semibold text-gray-700 outline-none focus:border-[#0da651] cursor-pointer"
                >
                  <option value="All">All Departments</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-9 px-3 rounded-xl bg-white border border-gray-200 text-xs sm:text-sm font-semibold text-gray-700 outline-none focus:border-[#0da651] cursor-pointer"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-md shadow-slate-200/40 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[880px]">
                  <thead>
                    <tr className="bg-[#eaf8f1] text-[#085a2b] text-xs font-bold uppercase tracking-wider border-b border-emerald-200/70">
                      <th className="py-3.5 px-4">Faculty</th>
                      <th className="py-3.5 px-4">ID &amp; Dept</th>
                      <th className="py-3.5 px-4">Assigned Subjects &amp; Classes</th>
                      <th className="py-3.5 px-4 text-center">Account Status</th>
                      <th className="py-3.5 px-4 text-center">Attendance Edit</th>
                      <th className="py-3.5 px-4 text-right">Manage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAccounts.map((fac) => (
                      <tr key={fac.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={fac.avatar}
                              alt={fac.name}
                              className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                            />
                            <div>
                              <p className="font-bold text-gray-900">{fac.name}</p>
                              <p className="text-xs text-gray-400">{fac.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-mono text-xs font-bold text-gray-800 block">
                            {fac.facultyId}
                          </span>
                          <span className="text-xs text-gray-500">
                            {fac.department} • {fac.designation}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1.5 max-w-xs">
                            {(fac.assignments || []).length === 0 ? (
                              <span className="text-xs text-gray-400 italic">No subjects assigned</span>
                            ) : (
                              fac.assignments.map((a) => (
                                <span
                                  key={a.id}
                                  className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-semibold"
                                >
                                  {a.subjectCode} ({a.className} {a.section})
                                </span>
                              ))
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              const res = toggleFacultyStatus(fac.facultyId);
                              if (res.ok) {
                                refreshData();
                                notify(
                                  "success",
                                  `${fac.name} is now ${res.faculty.status}.`
                                );
                              }
                            }}
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                              fac.status === "Active"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                                : "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
                            }`}
                            title="Click to toggle Active / Inactive"
                          >
                            {fac.status === "Active" ? <ShieldCheck size={13} /> : <ShieldOff size={13} />}
                            <span>{fac.status}</span>
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              const res = toggleFacultyAttendanceEditPermission(fac.facultyId);
                              if (res.ok) {
                                refreshData();
                                notify(
                                  "success",
                                  `Attendance editing ${
                                    res.faculty.canEditAttendance ? "enabled" : "locked"
                                  } for ${fac.name}.`
                                );
                              }
                            }}
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                              fac.canEditAttendance
                                ? "bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100"
                                : "bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100"
                            }`}
                            title="Click to toggle attendance edit permission"
                          >
                            {fac.canEditAttendance ? <Unlock size={12} /> : <Lock size={12} />}
                            <span>{fac.canEditAttendance ? "Allowed" : "Locked"}</span>
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setAssigningFacultyId(fac.facultyId)}
                            className="px-3 py-1.5 rounded-xl bg-[#eaf8f1] hover:bg-[#0da651] text-[#0da651] hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Pencil size={13} />
                            <span>Assign Subjects</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* TAB 2: ATTENDANCE MONITORING */}
        {activeSubTab === "monitoring" && (
          <>
            <div className="bg-white rounded-2xl p-3 sm:px-4 border border-slate-200/80 shadow-2xs flex flex-wrap items-center gap-2.5">
              <select
                value={monFacultyFilter}
                onChange={(e) => setMonFacultyFilter(e.target.value)}
                className="h-9 px-3 rounded-xl bg-white border border-gray-200 text-xs sm:text-sm font-semibold text-gray-700 outline-none focus:border-[#0da651]"
              >
                <option value="All">All Faculty Members</option>
                {accounts.map((f) => (
                  <option key={f.facultyId} value={f.facultyId}>
                    {f.name} ({f.facultyId})
                  </option>
                ))}
              </select>

              <select
                value={monSubjectFilter}
                onChange={(e) => setMonSubjectFilter(e.target.value)}
                className="h-9 px-3 rounded-xl bg-white border border-gray-200 text-xs sm:text-sm font-semibold text-gray-700 outline-none focus:border-[#0da651]"
              >
                <option value="All">All Subjects</option>
                {Array.from(new Set(attendanceRecords.map((r) => r.subjectCode))).map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={monDateFilter}
                onChange={(e) => setMonDateFilter(e.target.value)}
                className="h-9 px-3 rounded-xl bg-white border border-gray-200 text-xs sm:text-sm font-semibold text-gray-700 outline-none focus:border-[#0da651]"
              />

              {(monFacultyFilter !== "All" || monSubjectFilter !== "All" || monDateFilter) && (
                <button
                  type="button"
                  onClick={() => {
                    setMonFacultyFilter("All");
                    setMonSubjectFilter("All");
                    setMonDateFilter("");
                  }}
                  className="text-xs font-bold text-[#0da651] hover:underline cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-md shadow-slate-200/40 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[780px]">
                  <thead>
                    <tr className="bg-[#eaf8f1] text-[#085a2b] text-xs font-bold uppercase tracking-wider border-b border-emerald-200/70">
                      <th className="py-3.5 px-4">Date</th>
                      <th className="py-3.5 px-4">Submitted By</th>
                      <th className="py-3.5 px-4">Subject</th>
                      <th className="py-3.5 px-4">Class &amp; Section</th>
                      <th className="py-3.5 px-4 text-center">Present / Total</th>
                      <th className="py-3.5 px-4 text-center">Rate</th>
                      <th className="py-3.5 px-4 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredMonitoring.map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4 font-bold text-gray-800">{rec.date}</td>
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-gray-900 block">{rec.facultyName}</span>
                          <span className="text-xs font-mono text-gray-400">{rec.facultyId}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-extrabold text-[#0da651]">{rec.subjectCode}</span>
                          <span className="block text-xs text-gray-500">{rec.subjectName}</span>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-gray-700">
                          {rec.className} • {rec.section}
                        </td>
                        <td className="py-3.5 px-4 text-center font-bold text-gray-800">
                          {rec.presentCount} / {rec.totalStudents}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                            {rec.percentage}%
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setViewingSession(rec)}
                            className="px-3 py-1.5 rounded-xl bg-[#eaf8f1] hover:bg-[#0da651] text-[#0da651] hover:text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye size={13} />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>

      {/* CREATE FACULTY MODAL */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-base sm:text-lg font-extrabold text-gray-900">
                Create Faculty Account
              </h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateFaculty} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={newForm.name}
                    onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
                    placeholder="Dr. Sourav Kumar"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-sm outline-none focus:border-[#0da651] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Faculty ID *</label>
                  <input
                    type="text"
                    required
                    value={newForm.facultyId}
                    onChange={(e) => setNewForm({ ...newForm, facultyId: e.target.value })}
                    placeholder="FAC2026005"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-sm font-mono outline-none focus:border-[#0da651] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Login Email *</label>
                  <input
                    type="email"
                    required
                    value={newForm.email}
                    onChange={(e) => setNewForm({ ...newForm, email: e.target.value })}
                    placeholder="sourav.k@trackademy.edu"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-sm outline-none focus:border-[#0da651] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Initial Password *</label>
                  <input
                    type="text"
                    required
                    value={newForm.password}
                    onChange={(e) => setNewForm({ ...newForm, password: e.target.value })}
                    placeholder="Min 6 characters"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-sm outline-none focus:border-[#0da651] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Department</label>
                  <select
                    value={newForm.department}
                    onChange={(e) => setNewForm({ ...newForm, department: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-sm font-semibold outline-none focus:border-[#0da651]"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Designation</label>
                  <input
                    type="text"
                    value={newForm.designation}
                    onChange={(e) => setNewForm({ ...newForm, designation: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-sm outline-none focus:border-[#0da651] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={newForm.phone}
                    onChange={(e) => setNewForm({ ...newForm, phone: e.target.value })}
                    placeholder="+91 98300 ..."
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-sm outline-none focus:border-[#0da651] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Qualification</label>
                  <input
                    type="text"
                    value={newForm.qualification}
                    onChange={(e) => setNewForm({ ...newForm, qualification: e.target.value })}
                    placeholder="Ph.D. / M.Tech"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-sm outline-none focus:border-[#0da651] focus:bg-white"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newForm.canEditAttendance}
                  onChange={(e) =>
                    setNewForm({ ...newForm, canEditAttendance: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#0da651]"
                />
                <span className="font-semibold text-gray-700">
                  Allow this Faculty member to edit submitted attendance records
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0da651] hover:bg-green-700 text-white font-bold cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ASSIGN SUBJECTS, YEARS, SEMESTERS, CLASSES & SECTIONS MODAL */}
      {assigningFaculty && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setAssigningFacultyId(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between pb-3 border-b border-gray-100">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-gray-900">
                  Assign Subjects &amp; Classes • {assigningFaculty.name}
                </h3>
                <p className="text-xs text-gray-500">
                  {assigningFaculty.facultyId} • Department of {assigningFaculty.department}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssigningFacultyId(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Add New Assignment Form */}
            <form
              onSubmit={handleAddAssignment}
              className="p-4 rounded-2xl bg-[#f4fbf7] border border-emerald-200/80 space-y-3 text-xs"
            >
              <p className="font-extrabold text-[#085a2b] uppercase tracking-wider">
                + Add Subject / Class / Section Assignment
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-gray-700 mb-1">Quick Pick from Subject Catalog</label>
                  <select
                    value={assignForm.catalogCode}
                    onChange={(e) => handleCatalogPick(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 text-sm font-semibold outline-none focus:border-[#0da651]"
                  >
                    {SUBJECT_CATALOG.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code} – {s.name} ({s.department} • {s.year})
                      </option>
                    ))}
                    <option value="CUSTOM">Custom Subject...</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Subject Code *</label>
                  <input
                    type="text"
                    required
                    value={assignForm.subjectCode}
                    onChange={(e) =>
                      setAssignForm({ ...assignForm, subjectCode: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 text-sm font-mono outline-none focus:border-[#0da651]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Subject Name *</label>
                  <input
                    type="text"
                    required
                    value={assignForm.subjectName}
                    onChange={(e) =>
                      setAssignForm({ ...assignForm, subjectName: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 text-sm outline-none focus:border-[#0da651]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Academic Year</label>
                  <select
                    value={assignForm.academicYear}
                    onChange={(e) =>
                      setAssignForm({ ...assignForm, academicYear: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 text-sm font-semibold outline-none focus:border-[#0da651]"
                  >
                    {ACADEMIC_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Semester</label>
                  <select
                    value={assignForm.semester}
                    onChange={(e) =>
                      setAssignForm({ ...assignForm, semester: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 text-sm font-semibold outline-none focus:border-[#0da651]"
                  >
                    {SEMESTERS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Class Department</label>
                  <select
                    value={assignForm.department}
                    onChange={(e) =>
                      setAssignForm({ ...assignForm, department: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 text-sm font-semibold outline-none focus:border-[#0da651]"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Year</label>
                    <select
                      value={assignForm.yearStr}
                      onChange={(e) =>
                        setAssignForm({ ...assignForm, yearStr: e.target.value })
                      }
                      className="w-full px-2.5 py-2 rounded-xl bg-white border border-gray-200 text-sm font-semibold outline-none focus:border-[#0da651]"
                    >
                      {YEARS_LIST.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Section</label>
                    <select
                      value={assignForm.section}
                      onChange={(e) =>
                        setAssignForm({ ...assignForm, section: e.target.value })
                      }
                      className="w-full px-2.5 py-2 rounded-xl bg-white border border-gray-200 text-sm font-semibold outline-none focus:border-[#0da651]"
                    >
                      {SECTIONS.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0da651] hover:bg-green-700 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Add Assignment</span>
                </button>
              </div>
            </form>

            {/* Current Assignments List */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Current Assignments ({assigningFaculty.assignments?.length || 0})
              </h4>
              {(assigningFaculty.assignments || []).length === 0 ? (
                <p className="text-xs text-gray-400 py-3 text-center bg-slate-50 rounded-xl">
                  No subjects assigned yet.
                </p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {assigningFaculty.assignments.map((asg) => (
                    <div
                      key={asg.id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-extrabold text-[#0da651]">{asg.subjectCode}</span>
                        <span className="font-bold text-gray-800 ml-1.5">{asg.subjectName}</span>
                        <p className="text-gray-500 mt-0.5">
                          {asg.className} • {asg.section} • {asg.semester} ({asg.academicYear})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveAssignment(assigningFaculty.facultyId, asg.id)
                        }
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer shrink-0"
                        title="Remove Assignment"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW MONITORED ATTENDANCE SESSION MODAL */}
      {viewingSession && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setViewingSession(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between pb-3 border-b border-gray-100">
              <div>
                <h3 className="text-base font-extrabold text-gray-900">
                  {viewingSession.subjectCode} – {viewingSession.subjectName}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Submitted by {viewingSession.facultyName} ({viewingSession.facultyId}) • {viewingSession.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingSession(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden text-xs sm:text-sm">
              {viewingSession.records.map((r) => (
                <div key={r.studentId} className="px-4 py-2.5 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-gray-900">{r.name}</span>
                    <span className="font-mono text-xs text-gray-400 ml-2">{r.rollNo}</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      r.status === "Present"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
