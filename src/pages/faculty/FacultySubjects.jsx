import { useState, useMemo } from "react";
import {
  Search,
  BookOpen,
  Building2,
  CalendarDays,
  Layers,
  ClipboardCheck,
  X,
} from "lucide-react";

export default function FacultySubjects({ faculty, onNavigate }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("All");
  const [semesterFilter, setSemesterFilter] = useState("All");

  const assignments = useMemo(() => faculty?.assignments || [], [faculty]);

  const academicYears = useMemo(
    () => ["All", ...Array.from(new Set(assignments.map((a) => a.academicYear)))],
    [assignments]
  );
  const semesters = useMemo(
    () => ["All", ...Array.from(new Set(assignments.map((a) => a.semester)))],
    [assignments]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assignments.filter((a) => {
      const matchSearch =
        !q ||
        a.subjectName.toLowerCase().includes(q) ||
        a.subjectCode.toLowerCase().includes(q) ||
        a.className.toLowerCase().includes(q) ||
        a.department.toLowerCase().includes(q);
      const matchYear = yearFilter === "All" || a.academicYear === yearFilter;
      const matchSem = semesterFilter === "All" || a.semester === semesterFilter;
      return matchSearch && matchYear && matchSem;
    });
  }, [assignments, searchQuery, yearFilter, semesterFilter]);

  return (
    <main className="p-3 sm:p-5 pb-10 space-y-4">
      {/* Compact Search & Filter Bar */}
      <div className="bg-white rounded-2xl px-3 py-2.5 sm:px-4 border border-slate-200/80 shadow-2xs flex flex-col md:flex-row items-center gap-2.5">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search assigned subjects by code, name, or class..."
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

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-[#7656f4] cursor-pointer"
          >
            {academicYears.map((y) => (
              <option key={y} value={y}>
                {y === "All" ? "All Academic Years" : y}
              </option>
            ))}
          </select>

          <select
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
            className="h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-[#7656f4] cursor-pointer"
          >
            {semesters.map((s) => (
              <option key={s} value={s}>
                {s === "All" ? "All Semesters" : s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-[#f0eaff] text-[#7656f4] flex items-center justify-center mx-auto">
            <BookOpen size={24} />
          </div>
          <h3 className="text-base font-bold text-slate-800">No Assigned Subjects Found</h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            {assignments.length === 0
              ? "The Administrator has not assigned any subjects to your faculty account yet."
              : "No assigned subjects match your current search or filters."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((subject) => (
            <div
              key={subject.id}
              className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-purple-200 transition-all flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="px-3 py-1 rounded-xl bg-[#f0eaff] text-[#7656f4] text-xs font-extrabold tracking-wide">
                    {subject.subjectCode}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[11px] font-bold">
                    {subject.credits || 4} Credits
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 mt-3 leading-snug">
                  {subject.subjectName}
                </h3>

                <div className="mt-3 space-y-2 text-xs text-slate-600">
                  <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                    <span className="inline-flex items-center gap-1.5 text-slate-400 font-medium">
                      <Building2 size={13} /> Department
                    </span>
                    <span className="font-bold text-slate-800">{subject.department}</span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                    <span className="inline-flex items-center gap-1.5 text-slate-400 font-medium">
                      <CalendarDays size={13} /> Academic Year &amp; Sem
                    </span>
                    <span className="font-bold text-slate-800">
                      {subject.academicYear} • {subject.semester}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="inline-flex items-center gap-1.5 text-slate-400 font-medium">
                      <Layers size={13} /> Class &amp; Section
                    </span>
                    <span className="font-bold text-[#7656f4]">
                      {subject.className} • {subject.section}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate?.("take-attendance", subject)}
                className="w-full py-2.5 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs active:scale-[0.99]"
              >
                <ClipboardCheck size={15} />
                <span>Take Attendance</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
