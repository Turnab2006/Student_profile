import { useState, useMemo } from "react";
import {
  Search,
  Users,
  Eye,
  Mail,
  Phone,
  X,
  GraduationCap,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { getStudentAttendanceSummaryForFaculty } from "../../data/facultyStore";

export default function FacultyStudents({
  faculty,
  assignedStudents = [],
  initialFilter = null,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [yearFilter, setYearFilter] = useState(initialFilter?.yearStr || "All");
  const [semesterFilter, setSemesterFilter] = useState(initialFilter?.semester || "All");
  const [sectionFilter, setSectionFilter] = useState(initialFilter?.section || "All");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const yearOptions = useMemo(
    () => ["All", ...Array.from(new Set(assignedStudents.map((s) => s.yearStr)))],
    [assignedStudents]
  );
  const semesterOptions = useMemo(
    () => ["All", ...Array.from(new Set(assignedStudents.map((s) => s.semester)))],
    [assignedStudents]
  );
  const sectionOptions = useMemo(
    () => ["All", ...Array.from(new Set(assignedStudents.map((s) => s.section)))],
    [assignedStudents]
  );

  const enrichedStudents = useMemo(() => {
    return assignedStudents.map((stu) => {
      const summary = getStudentAttendanceSummaryForFaculty(faculty.facultyId, stu.id);
      return {
        ...stu,
        facultyAttSummary: summary,
      };
    });
  }, [assignedStudents, faculty.facultyId]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedStudents.filter((s) => {
      const matchQ =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.rollNo.toLowerCase().includes(q) ||
        (s.email && s.email.toLowerCase().includes(q));
      const matchY = yearFilter === "All" || s.yearStr === yearFilter;
      const matchS = semesterFilter === "All" || s.semester === semesterFilter;
      const matchSec = sectionFilter === "All" || s.section === sectionFilter;
      return matchQ && matchY && matchS && matchSec;
    });
  }, [enrichedStudents, searchQuery, yearFilter, semesterFilter, sectionFilter]);

  return (
    <main className="p-3 sm:p-5 pb-10 space-y-4">
      {/* Compact Search & Filter Bar */}
      <div className="bg-white rounded-2xl px-3 py-2.5 sm:px-4 border border-slate-200/80 shadow-2xs flex flex-col lg:flex-row items-center gap-2.5">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search assigned students by name or roll number..."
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

        <div className="grid grid-cols-3 lg:flex items-center gap-2 w-full lg:w-auto">
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="h-9 px-2.5 sm:px-3 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-[#7656f4] cursor-pointer"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y === "All" ? "All Years" : y}
              </option>
            ))}
          </select>

          <select
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
            className="h-9 px-2.5 sm:px-3 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-[#7656f4] cursor-pointer"
          >
            {semesterOptions.map((sem) => (
              <option key={sem} value={sem}>
                {sem === "All" ? "All Semesters" : sem}
              </option>
            ))}
          </select>

          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="h-9 px-2.5 sm:px-3 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-[#7656f4] cursor-pointer"
          >
            {sectionOptions.map((sec) => (
              <option key={sec} value={sec}>
                {sec === "All" ? "All Sections" : sec}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3 bg-[#f7f5ff] border-b border-purple-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-[#7656f4]" />
            <span className="text-xs sm:text-sm font-bold text-slate-800">
              Showing {filtered.length} of {assignedStudents.length} assigned student{assignedStudents.length === 1 ? "" : "s"}
            </span>
          </div>
          {(yearFilter !== "All" || semesterFilter !== "All" || sectionFilter !== "All" || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setYearFilter("All");
                setSemesterFilter("All");
                setSectionFilter("All");
              }}
              className="text-xs font-bold text-[#7656f4] hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No students found in your assigned classes/sections matching these filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[740px]">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500 text-xs font-bold uppercase tracking-wider bg-slate-50/70">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Roll No</th>
                  <th className="py-3 px-4">Class &amp; Section</th>
                  <th className="py-3 px-4">Semester</th>
                  <th className="py-3 px-4 text-center">Class Attendance</th>
                  <th className="py-3 px-4 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((stu) => {
                  const pct =
                    stu.facultyAttSummary.percentage !== null
                      ? stu.facultyAttSummary.percentage
                      : stu.attendanceRate || 0;
                  const sessionInfo =
                    stu.facultyAttSummary.total > 0
                      ? `${stu.facultyAttSummary.attended}/${stu.facultyAttSummary.total} classes`
                      : "Overall ERP rate";

                  return (
                    <tr key={stu.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {stu.avatar ? (
                            <img
                              src={stu.avatar}
                              alt={stu.name}
                              className="w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-xl bg-[#f0eaff] text-[#7656f4] font-bold text-xs flex items-center justify-center shrink-0">
                              {stu.initials}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate">{stu.name}</p>
                            <p className="text-[11px] text-slate-400 truncate">{stu.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs font-bold text-slate-700">
                        {stu.rollNo}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-700">
                        {stu.className} • {stu.section}
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{stu.semester}</td>
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex flex-col items-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              pct >= 75
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-red-50 text-red-600"
                            }`}
                          >
                            {pct}%
                          </span>
                          <span className="text-[10px] text-slate-400 mt-0.5">{sessionInfo}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(stu)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f0eaff] hover:bg-[#7656f4] text-[#7656f4] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Eye size={14} />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Student Profile & Attendance Summary Modal */}
      {selectedStudent && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setSelectedStudent(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                {selectedStudent.avatar ? (
                  <img
                    src={selectedStudent.avatar}
                    alt={selectedStudent.name}
                    className="w-14 h-14 rounded-2xl object-cover border border-purple-100"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-[#f0eaff] text-[#7656f4] font-bold text-lg flex items-center justify-center">
                    {selectedStudent.initials}
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {selectedStudent.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#7656f4]">
                    {selectedStudent.rollNo} • {selectedStudent.className} ({selectedStudent.section})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block">Program &amp; Semester</span>
                <span className="font-bold text-slate-800 mt-0.5 block">
                  {selectedStudent.program} • {selectedStudent.semester}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block">Mentor</span>
                <span className="font-bold text-slate-800 mt-0.5 block">
                  {selectedStudent.mentor || "Assigned"}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2 col-span-2">
                <Mail size={14} className="text-[#7656f4] shrink-0" />
                <span className="font-semibold text-slate-700 truncate">{selectedStudent.email}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2 col-span-2">
                <Phone size={14} className="text-[#7656f4] shrink-0" />
                <span className="font-semibold text-slate-700">{selectedStudent.phone || "N/A"}</span>
              </div>
            </div>

            {/* Subject-wise Attendance under this Faculty */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <GraduationCap size={14} className="text-[#7656f4]" />
                  <span>Your Subject Attendance Summary</span>
                </h4>
                {selectedStudent.facultyAttSummary.percentage !== null && (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      selectedStudent.facultyAttSummary.percentage >= 75
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {selectedStudent.facultyAttSummary.percentage >= 75 ? (
                      <CheckCircle2 size={12} />
                    ) : (
                      <AlertTriangle size={12} />
                    )}
                    {selectedStudent.facultyAttSummary.percentage}% Overall
                  </span>
                )}
              </div>

              {selectedStudent.facultyAttSummary.subjects.length === 0 ? (
                <p className="text-xs text-slate-400 bg-slate-50 rounded-xl p-3 text-center">
                  No attendance sessions recorded for this student yet under your subjects.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedStudent.facultyAttSummary.subjects.map((sub) => (
                    <div
                      key={sub.subjectCode}
                      className="p-3 rounded-xl bg-[#f8f6ff] border border-purple-100 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-[#7656f4]">{sub.subjectCode}</span>
                        <span className="text-slate-700 font-semibold ml-2">{sub.subjectName}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-extrabold text-slate-900">{sub.percentage}%</span>
                        <span className="text-slate-500 ml-1.5">
                          ({sub.attended}/{sub.total})
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
