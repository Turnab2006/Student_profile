import { Layers, Users, BookOpen, ClipboardCheck, ShieldCheck } from "lucide-react";
import { getStudentsForAssignment } from "../../data/facultyStore";

export default function FacultyClasses({ faculty, assignedClasses = [], onNavigate }) {
  return (
    <main className="p-3 sm:p-5 pb-10 space-y-4">
      {/* Access Control Info Banner */}
      <div className="bg-white rounded-2xl border border-purple-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#f0eaff] text-[#7656f4] flex items-center justify-center shrink-0">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Assigned Classes &amp; Sections Scope
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Only classes and sections officially assigned by the Administrator are accessible. Unassigned cohorts are restricted.
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#f0eaff] text-[#7656f4] text-xs font-bold shrink-0 self-start sm:self-center">
          {assignedClasses.length} Assigned Cohort{assignedClasses.length === 1 ? "" : "s"}
        </span>
      </div>

      {assignedClasses.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-[#f0eaff] text-[#7656f4] flex items-center justify-center mx-auto">
            <Layers size={24} />
          </div>
          <h3 className="text-base font-bold text-slate-800">No Classes Assigned</h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Once the Administrator assigns classes and sections to your account, they will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {assignedClasses.map((cls) => {
            const cohortStudents = getStudentsForAssignment(faculty, {
              department: cls.department,
              yearStr: cls.yearStr,
              semester: cls.semester,
              section: cls.section,
            });
            const firstAssignment = (faculty?.assignments || []).find(
              (a) =>
                a.className === cls.className &&
                a.semester === cls.semester &&
                a.section === cls.section
            );

            return (
              <div
                key={cls.key}
                className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-purple-200 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#f0eaff] text-[#7656f4] flex items-center justify-center shrink-0">
                      <Layers size={20} />
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[11px] font-bold">
                      {cls.academicYear}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                      {cls.department} – {cls.yearStr} – {cls.section}
                    </h3>
                    <p className="text-xs font-semibold text-slate-500 mt-0.5">
                      {cls.semester} • {cohortStudents.length} Enrolled Student{cohortStudents.length === 1 ? "" : "s"}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Assigned Subjects ({cls.subjects.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {cls.subjects.map((sub) => (
                        <span
                          key={sub.code}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-700"
                        >
                          <BookOpen size={12} className="text-[#7656f4]" />
                          <span>{sub.code}</span>
                          <span className="text-slate-400">•</span>
                          <span className="truncate max-w-[140px]">{sub.name}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onNavigate?.("students", cls)}
                    className="py-2 rounded-xl border border-slate-200 hover:border-[#7656f4] hover:bg-[#f8f6ff] text-slate-700 hover:text-[#7656f4] text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Users size={14} />
                    <span>View Students</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate?.("take-attendance", firstAssignment)}
                    className="py-2 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
                  >
                    <ClipboardCheck size={14} />
                    <span>Attendance</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
