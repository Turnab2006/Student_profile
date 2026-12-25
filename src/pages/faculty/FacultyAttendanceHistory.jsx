import { useState, useMemo } from "react";
import {
  Search,
  Eye,
  Download,
  Pencil,
  Lock,
  Calendar,
  X,
  CheckCircle2,
  XCircle,
  History,
} from "lucide-react";
import { exportAttendancePdf } from "../../utils/pdfExport";

export default function FacultyAttendanceHistory({
  faculty,
  attendanceRecords = [],
  onEditRecord,
}) {
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [classFilter, setClassFilter] = useState("All");
  const [sectionFilter, setSectionFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [detailRecord, setDetailRecord] = useState(null);

  const subjectOptions = useMemo(
    () => ["All", ...Array.from(new Set(attendanceRecords.map((r) => r.subjectCode)))],
    [attendanceRecords]
  );
  const classOptions = useMemo(
    () => ["All", ...Array.from(new Set(attendanceRecords.map((r) => r.className)))],
    [attendanceRecords]
  );
  const sectionOptions = useMemo(
    () => ["All", ...Array.from(new Set(attendanceRecords.map((r) => r.section)))],
    [attendanceRecords]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return attendanceRecords.filter((rec) => {
      const matchS = subjectFilter === "All" || rec.subjectCode === subjectFilter;
      const matchC = classFilter === "All" || rec.className === classFilter;
      const matchSec = sectionFilter === "All" || rec.section === sectionFilter;
      const matchD = !dateFilter || rec.date === dateFilter;
      const matchQ =
        !q ||
        rec.subjectCode.toLowerCase().includes(q) ||
        rec.subjectName.toLowerCase().includes(q) ||
        rec.className.toLowerCase().includes(q) ||
        rec.records.some(
          (stu) =>
            stu.name.toLowerCase().includes(q) ||
            stu.rollNo.toLowerCase().includes(q)
        );
      return matchS && matchC && matchSec && matchD && matchQ;
    });
  }, [attendanceRecords, subjectFilter, classFilter, sectionFilter, dateFilter, searchQuery]);

  const handleDownloadSessionPdf = (rec) => {
    exportAttendancePdf({
      filename: `Attendance_${rec.subjectCode}_${rec.date}.pdf`,
      title: `Daily Attendance Sheet - ${rec.subjectCode}`,
      subtitle: `${rec.subjectName} | ${rec.className} (${rec.section})`,
      meta: [
        { label: "Faculty", value: `${rec.facultyName} (${rec.facultyId})` },
        { label: "Date", value: rec.date },
        { label: "Academic Term", value: `${rec.academicYear} | ${rec.semester}` },
        { label: "Class / Section", value: `${rec.className} - ${rec.section}` },
      ],
      summary: [
        { label: "Total Students", value: String(rec.totalStudents) },
        { label: "Present", value: String(rec.presentCount) },
        { label: "Absent", value: String(rec.absentCount) },
        { label: "Attendance %", value: `${rec.percentage}%` },
      ],
      columns: [
        { header: "#", width: 0.5 },
        { header: "Roll Number", width: 1.4 },
        { header: "Student Name", width: 2.2 },
        { header: "Email", width: 2.2 },
        { header: "Status", width: 1.0 },
      ],
      rows: rec.records.map((r, i) => [
        String(i + 1),
        r.rollNo,
        r.name,
        r.email || "-",
        r.status,
      ]),
    });
  };

  const handleDownloadSummaryPdf = () => {
    exportAttendancePdf({
      filename: `Attendance_History_Summary_${faculty.facultyId}.pdf`,
      title: "Faculty Attendance History Summary",
      subtitle: "Filtered daily attendance sessions submitted to Trackademy",
      meta: [
        { label: "Faculty", value: `${faculty.name} (${faculty.facultyId})` },
        { label: "Department", value: faculty.department },
        { label: "Filter Subject", value: subjectFilter },
        { label: "Total Sessions", value: String(filtered.length) },
      ],
      columns: [
        { header: "Date", width: 1.1 },
        { header: "Subject", width: 1.6 },
        { header: "Class & Section", width: 1.7 },
        { header: "Present", width: 0.8 },
        { header: "Absent", width: 0.8 },
        { header: "Rate", width: 0.8 },
      ],
      rows: filtered.map((rec) => [
        rec.date,
        `${rec.subjectCode} - ${rec.subjectName}`,
        `${rec.className} (${rec.section})`,
        String(rec.presentCount),
        String(rec.absentCount),
        `${rec.percentage}%`,
      ]),
    });
  };

  return (
    <main className="p-3 sm:p-5 pb-10 space-y-4">
      {/* Filter Bar */}
      <div className="bg-white rounded-2xl px-3 py-2.5 sm:px-4 border border-slate-200/80 shadow-2xs flex flex-col xl:flex-row items-center gap-2.5">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by subject, class, student name or roll no..."
            className="w-full h-10 bg-[#f4f6fb] border border-slate-200/80 rounded-full pl-9 pr-9 text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#7656f4] focus:bg-white transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:flex flex-wrap items-center gap-2 w-full xl:w-auto">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-[#7656f4] cursor-pointer"
          >
            {subjectOptions.map((s) => (
              <option key={s} value={s}>
                {s === "All" ? "All Subjects" : s}
              </option>
            ))}
          </select>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-[#7656f4] cursor-pointer"
          >
            {classOptions.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All Classes" : c}
              </option>
            ))}
          </select>

          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-[#7656f4] cursor-pointer"
          >
            {sectionOptions.map((sec) => (
              <option key={sec} value={sec}>
                {sec === "All" ? "All Sections" : sec}
              </option>
            ))}
          </select>

          <div className="relative">
            <Calendar size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#7656f4] pointer-events-none" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="h-9 pl-8 pr-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-[#7656f4]"
            />
          </div>

          <button
            type="button"
            onClick={handleDownloadSummaryPdf}
            className="col-span-2 sm:col-span-1 h-9 px-3.5 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Download size={14} />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3 bg-[#f7f5ff] border-b border-purple-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History size={16} className="text-[#7656f4]" />
            <span className="text-xs sm:text-sm font-bold text-slate-800">
              {filtered.length} Attendance Session{filtered.length === 1 ? "" : "s"}
            </span>
          </div>
          {(subjectFilter !== "All" || classFilter !== "All" || sectionFilter !== "All" || dateFilter || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSubjectFilter("All");
                setClassFilter("All");
                setSectionFilter("All");
                setDateFilter("");
                setSearchQuery("");
              }}
              className="text-xs font-bold text-[#7656f4] hover:underline cursor-pointer"
            >
              Clear Filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No attendance history records match your selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[780px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Class &amp; Section</th>
                  <th className="py-3 px-4 text-center">Present</th>
                  <th className="py-3 px-4 text-center">Absent</th>
                  <th className="py-3 px-4 text-center">Percentage</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-800">{rec.date}</td>
                    <td className="py-3.5 px-4">
                      <span className="font-extrabold text-[#7656f4]">{rec.subjectCode}</span>
                      <p className="text-xs text-slate-500 truncate max-w-[200px]">{rec.subjectName}</p>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {rec.className} • {rec.section}
                      <span className="block text-[11px] text-slate-400 font-normal">
                        {rec.semester} ({rec.academicYear})
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">
                      {rec.presentCount}
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-red-600">
                      {rec.absentCount}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          rec.percentage >= 75
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {rec.percentage}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailRecord(rec)}
                          className="px-2.5 py-1.5 rounded-xl bg-[#f0eaff] hover:bg-[#7656f4] text-[#7656f4] hover:text-white text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          title="View Student Status"
                        >
                          <Eye size={13} />
                          <span>Students</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadSessionPdf(rec)}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          title="Download Session PDF"
                        >
                          <Download size={13} />
                          <span>PDF</span>
                        </button>
                        {faculty?.canEditAttendance ? (
                          <button
                            type="button"
                            onClick={() => onEditRecord?.(rec)}
                            className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-500 text-amber-700 hover:text-white border border-amber-200 text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                            title="Edit Attendance Record"
                          >
                            <Pencil size={13} />
                            <span>Edit</span>
                          </button>
                        ) : (
                          <span
                            className="px-2.5 py-1.5 rounded-xl bg-slate-50 text-slate-400 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1 cursor-not-allowed"
                            title="Editing disabled by Administrator"
                          >
                            <Lock size={12} />
                            <span>Locked</span>
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Individual Session Student Status Modal */}
      {detailRecord && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setDetailRecord(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                  {detailRecord.subjectCode} – {detailRecord.subjectName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {detailRecord.className} ({detailRecord.section}) • Date: <strong>{detailRecord.date}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailRecord(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 font-bold">
                Total: {detailRecord.totalStudents}
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 font-bold">
                Present: {detailRecord.presentCount}
              </div>
              <div className="p-2.5 rounded-xl bg-red-50 text-red-600 font-bold">
                Absent: {detailRecord.absentCount}
              </div>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-2xl overflow-hidden">
              {detailRecord.records.map((stu) => (
                <div
                  key={stu.studentId}
                  className="px-4 py-2.5 flex items-center justify-between text-xs sm:text-sm"
                >
                  <div>
                    <span className="font-bold text-slate-800">{stu.name}</span>
                    <span className="font-mono text-xs text-slate-400 ml-2">{stu.rollNo}</span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      stu.status === "Present"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {stu.status === "Present" ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                    {stu.status}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleDownloadSessionPdf(detailRecord)}
                className="px-4 py-2 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download size={14} />
                <span>Download PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setDetailRecord(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
