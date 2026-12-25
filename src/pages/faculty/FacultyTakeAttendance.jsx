import { useState, useMemo } from "react";
import {
  CheckCircle2,
  XCircle,
  Users,
  Calendar,
  BookOpen,
  Layers,
  AlertTriangle,
  Lock,
  Pencil,
  CheckCheck,
  UserX,
  Send,
  ShieldCheck,
  X,
  CalendarRange,
  ClipboardCheck,
} from "lucide-react";
import FacultyBulkAttendance from "../../components/faculty/FacultyBulkAttendance";
import {
  getStudentsForAssignment,
  findDuplicateAttendance,
  submitFacultyAttendance,
  updateFacultyAttendance,
} from "../../data/facultyStore";

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function FacultyTakeAttendance({
  faculty,
  preselectedAssignment = null,
  preselectedRecord = null,
  onAttendanceSaved,
}) {
  const assignments = useMemo(() => faculty?.assignments || [], [faculty]);

  const initialMap = useMemo(() => {
    const map = {};
    if (preselectedRecord?.records) {
      preselectedRecord.records.forEach((r) => {
        map[r.studentId] = r.status;
      });
    }
    return map;
  }, [preselectedRecord]);

  const [selectedYear, setSelectedYear] = useState(
    () =>
      preselectedRecord?.academicYear ||
      preselectedAssignment?.academicYear ||
      assignments[0]?.academicYear ||
      ""
  );
  const [selectedSemester, setSelectedSemester] = useState(
    () =>
      preselectedRecord?.semester ||
      preselectedAssignment?.semester ||
      assignments[0]?.semester ||
      ""
  );
  const [selectedSubjectCode, setSelectedSubjectCode] = useState(
    () =>
      preselectedRecord?.subjectCode ||
      preselectedAssignment?.subjectCode ||
      assignments[0]?.subjectCode ||
      ""
  );
  const [selectedClassName, setSelectedClassName] = useState(
    () =>
      preselectedRecord?.className ||
      preselectedAssignment?.className ||
      assignments[0]?.className ||
      ""
  );
  const [selectedSection, setSelectedSection] = useState(
    () =>
      preselectedRecord?.section ||
      preselectedAssignment?.section ||
      assignments[0]?.section ||
      ""
  );
  const [date, setDate] = useState(() => preselectedRecord?.date || todayISO());

  // Attendance status overrides keyed by studentId (defaults to "Present")
  const [statusMap, setStatusMap] = useState(initialMap);
  const [editingRecordId, setEditingRecordId] = useState(
    () => preselectedRecord?.id || null
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [attendanceMode, setAttendanceMode] = useState("daily"); // 'daily' | 'bulk'

  // Derived Cascading Options (Strictly scoped to Faculty's assignments)
  const yearOptions = useMemo(
    () => Array.from(new Set(assignments.map((a) => a.academicYear))),
    [assignments]
  );
  const academicYear = yearOptions.includes(selectedYear)
    ? selectedYear
    : yearOptions[0] || "";

  const semesterOptions = useMemo(
    () =>
      Array.from(
        new Set(
          assignments
            .filter((a) => !academicYear || a.academicYear === academicYear)
            .map((a) => a.semester)
        )
      ),
    [assignments, academicYear]
  );
  const semester = semesterOptions.includes(selectedSemester)
    ? selectedSemester
    : semesterOptions[0] || "";

  const subjectOptions = useMemo(() => {
    const map = new Map();
    assignments
      .filter(
        (a) =>
          (!academicYear || a.academicYear === academicYear) &&
          (!semester || a.semester === semester)
      )
      .forEach((a) => {
        if (!map.has(a.subjectCode)) {
          map.set(a.subjectCode, { code: a.subjectCode, name: a.subjectName });
        }
      });
    return Array.from(map.values());
  }, [assignments, academicYear, semester]);
  const subjectCode = subjectOptions.some((s) => s.code === selectedSubjectCode)
    ? selectedSubjectCode
    : subjectOptions[0]?.code || "";

  const classOptions = useMemo(
    () =>
      Array.from(
        new Set(
          assignments
            .filter(
              (a) =>
                (!academicYear || a.academicYear === academicYear) &&
                (!semester || a.semester === semester) &&
                (!subjectCode || a.subjectCode === subjectCode)
            )
            .map((a) => a.className)
        )
      ),
    [assignments, academicYear, semester, subjectCode]
  );
  const className = classOptions.includes(selectedClassName)
    ? selectedClassName
    : classOptions[0] || "";

  const sectionOptions = useMemo(
    () =>
      Array.from(
        new Set(
          assignments
            .filter(
              (a) =>
                (!academicYear || a.academicYear === academicYear) &&
                (!semester || a.semester === semester) &&
                (!subjectCode || a.subjectCode === subjectCode) &&
                (!className || a.className === className)
            )
            .map((a) => a.section)
        )
      ),
    [assignments, academicYear, semester, subjectCode, className]
  );
  const section = sectionOptions.includes(selectedSection)
    ? selectedSection
    : sectionOptions[0] || "";

  const activeAssignment = useMemo(
    () =>
      assignments.find(
        (a) =>
          a.academicYear === academicYear &&
          a.semester === semester &&
          a.subjectCode === subjectCode &&
          a.className === className &&
          a.section === section
      ) || null,
    [assignments, academicYear, semester, subjectCode, className, section]
  );

  // Students for the selected section
  const sectionStudents = useMemo(() => {
    if (!activeAssignment) return [];
    return getStudentsForAssignment(faculty, {
      department: activeAssignment.department,
      yearStr: activeAssignment.yearStr,
      className: activeAssignment.className,
      semester: activeAssignment.semester,
      section: activeAssignment.section,
    });
  }, [faculty, activeAssignment]);

  // Duplicate check for (subjectCode, className, section, date)
  const existingDuplicate = useMemo(() => {
    if (!subjectCode || !className || !section || !date) return null;
    return findDuplicateAttendance({ subjectCode, className, section, date });
  }, [subjectCode, className, section, date]);

  const resetRollCallState = () => {
    setEditingRecordId(null);
    setStatusMap({});
    setFeedback(null);
  };

  const handleLoadExistingForEdit = () => {
    if (!existingDuplicate || !faculty?.canEditAttendance) return;
    setEditingRecordId(existingDuplicate.id);
    const map = {};
    sectionStudents.forEach((s) => {
      const found = existingDuplicate.records.find((r) => r.studentId === s.id);
      map[s.id] = found ? found.status : "Present";
    });
    setStatusMap(map);
    setFeedback({
      type: "info",
      msg: `Loaded existing attendance for ${date} in edit mode.`,
    });
  };

  const markAll = (status) => {
    const next = {};
    sectionStudents.forEach((s) => {
      next[s.id] = status;
    });
    setStatusMap(next);
  };

  const toggleStudentStatus = (studentId, status) => {
    setStatusMap((prev) => ({ ...prev, [studentId]: status }));
  };

  const totalCount = sectionStudents.length;
  const presentCount = sectionStudents.filter(
    (s) => (statusMap[s.id] || "Present") === "Present"
  ).length;
  const absentCount = totalCount - presentCount;
  const percentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  const isDuplicateBlocked =
    Boolean(existingDuplicate) && editingRecordId !== existingDuplicate?.id;

  const handleOpenConfirm = () => {
    setFeedback(null);
    if (!activeAssignment || !date) {
      setFeedback({ type: "error", msg: "Please complete all 6 selection fields first." });
      return;
    }
    if (totalCount === 0) {
      setFeedback({ type: "error", msg: "No students enrolled in this section." });
      return;
    }
    if (isDuplicateBlocked) {
      setFeedback({
        type: "error",
        msg: `Duplicate entry blocked: attendance for ${subjectCode} (${className} - ${section}) on ${date} already exists.`,
      });
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSubmit = () => {
    const recordsPayload = sectionStudents.map((s) => ({
      studentId: s.id,
      rollNo: s.rollNo,
      name: s.name,
      email: s.email,
      status: (statusMap[s.id] || "Present") === "Absent" ? "Absent" : "Present",
    }));

    const wasEditing = Boolean(editingRecordId);
    let res;
    if (editingRecordId) {
      res = updateFacultyAttendance(faculty, editingRecordId, recordsPayload);
    } else {
      res = submitFacultyAttendance(faculty, {
        academicYear,
        semester,
        subjectCode: activeAssignment.subjectCode,
        subjectName: activeAssignment.subjectName,
        department: activeAssignment.department,
        className: activeAssignment.className,
        section: activeAssignment.section,
        date,
        records: recordsPayload,
      });
    }

    setConfirmOpen(false);
    if (!res.ok) {
      setFeedback({ type: "error", msg: res.error });
      return;
    }

    setEditingRecordId(null);
    setFeedback({
      type: "success",
      msg: wasEditing
        ? `Attendance updated successfully for ${activeAssignment.subjectCode} (${date})!`
        : `Attendance saved permanently for ${activeAssignment.subjectCode} • ${className} • ${section} (${date})!`,
    });
    onAttendanceSaved?.(res.record);
  };

  if (assignments.length === 0) {
    return (
      <main className="p-3 sm:p-5 pb-10">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2 shadow-2xs">
          <AlertTriangle size={28} className="text-amber-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Assigned Subjects</h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            You cannot take attendance until the Administrator assigns subjects, classes, and sections to your account.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="p-3 sm:p-5 pb-10 space-y-4">
      {/* Feedback Toast Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-2xl border text-xs sm:text-sm font-bold flex items-center justify-between gap-3 shadow-xs ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : feedback.type === "info"
              ? "bg-[#f0eaff] border-purple-200 text-[#6242e2]"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertTriangle size={18} />
            )}
            <span>{feedback.msg}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Step 1 - 6 Selection Controls */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Session Selection (Steps 1 – 6)
            </h2>
            <p className="text-xs text-slate-400">
              Only subjects, classes, and sections assigned to you are available.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
            <div className="inline-flex bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setAttendanceMode("daily")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  attendanceMode === "daily"
                    ? "bg-[#7656f4] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ClipboardCheck size={14} />
                <span>Daily Roll-Call</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAttendanceMode("bulk");
                  setEditingRecordId(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  attendanceMode === "bulk"
                    ? "bg-[#7656f4] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <CalendarRange size={14} />
                <span>Bulk Attendance</span>
              </button>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                faculty?.canEditAttendance
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-amber-50 text-amber-700 border border-amber-200"
              }`}
            >
              {faculty?.canEditAttendance ? <ShieldCheck size={14} /> : <Lock size={14} />}
              {faculty?.canEditAttendance ? "Edit Permitted by Admin" : "Edit Locked by Admin"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {/* 1. Academic Year */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              1. Academic Year
            </label>
            <select
              value={academicYear}
              onChange={(e) => {
                setSelectedYear(e.target.value);
                resetRollCallState();
              }}
              className="w-full h-10 px-3 rounded-xl bg-[#f8f9fc] border border-slate-200 text-sm font-semibold text-slate-800 outline-none focus:border-[#7656f4] focus:bg-white cursor-pointer"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Semester */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              2. Semester
            </label>
            <select
              value={semester}
              onChange={(e) => {
                setSelectedSemester(e.target.value);
                resetRollCallState();
              }}
              className="w-full h-10 px-3 rounded-xl bg-[#f8f9fc] border border-slate-200 text-sm font-semibold text-slate-800 outline-none focus:border-[#7656f4] focus:bg-white cursor-pointer"
            >
              {semesterOptions.map((sem) => (
                <option key={sem} value={sem}>
                  {sem}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Assigned Subject */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              3. Assigned Subject
            </label>
            <select
              value={subjectCode}
              onChange={(e) => {
                setSelectedSubjectCode(e.target.value);
                resetRollCallState();
              }}
              className="w-full h-10 px-3 rounded-xl bg-[#f8f9fc] border border-slate-200 text-sm font-semibold text-slate-800 outline-none focus:border-[#7656f4] focus:bg-white cursor-pointer"
            >
              {subjectOptions.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.code} – {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Assigned Class */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              4. Assigned Class
            </label>
            <select
              value={className}
              onChange={(e) => {
                setSelectedClassName(e.target.value);
                resetRollCallState();
              }}
              className="w-full h-10 px-3 rounded-xl bg-[#f8f9fc] border border-slate-200 text-sm font-semibold text-slate-800 outline-none focus:border-[#7656f4] focus:bg-white cursor-pointer"
            >
              {classOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* 5. Section */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              5. Section
            </label>
            <select
              value={section}
              onChange={(e) => {
                setSelectedSection(e.target.value);
                resetRollCallState();
              }}
              className="w-full h-10 px-3 rounded-xl bg-[#f8f9fc] border border-slate-200 text-sm font-semibold text-slate-800 outline-none focus:border-[#7656f4] focus:bg-white cursor-pointer"
            >
              {sectionOptions.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </div>

          {/* 6. Attendance Date (shown in Daily Roll-Call mode) */}
          {attendanceMode === "daily" && (
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                6. Attendance Date
              </label>
              <div className="relative">
                <Calendar
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7656f4] pointer-events-none"
                />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    resetRollCallState();
                  }}
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#f8f9fc] border border-slate-200 text-sm font-semibold text-slate-800 outline-none focus:border-[#7656f4] focus:bg-white"
                />
              </div>
            </div>
          )}
        </div>

        {/* Duplicate Warning Banner */}
        {attendanceMode === "daily" && isDuplicateBlocked && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-900">
              <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">
                  Attendance Already Recorded for {subjectCode} ({className} – {section}) on {date}
                </p>
                <p className="text-xs text-amber-700 mt-0.5">
                  Duplicate submissions are prevented to protect data integrity.
                </p>
              </div>
            </div>
            {faculty?.canEditAttendance ? (
              <button
                type="button"
                onClick={handleLoadExistingForEdit}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Pencil size={13} />
                <span>Load &amp; Edit Existing</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-800 text-xs font-bold shrink-0">
                <Lock size={13} />
                <span>Editing Locked by Admin</span>
              </span>
            )}
          </div>
        )}

        {attendanceMode === "daily" && editingRecordId && (
          <div className="p-3 rounded-2xl bg-[#f0eaff] border border-purple-200 flex items-center justify-between gap-3 text-xs font-bold text-[#6242e2]">
            <span>Editing existing attendance record for {date}</span>
            <button
              type="button"
              onClick={() => setEditingRecordId(null)}
              className="underline cursor-pointer"
            >
              Cancel Edit
            </button>
          </div>
        )}
      </section>

      {attendanceMode === "bulk" ? (
        <FacultyBulkAttendance
          faculty={faculty}
          activeAssignment={activeAssignment}
          sectionStudents={sectionStudents}
          onAttendanceSaved={onAttendanceSaved}
        />
      ) : (
        <>
      {/* Live Summary KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Students</p>
            <p className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">{totalCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#f0eaff] text-[#7656f4] flex items-center justify-center">
            <Users size={18} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Present</p>
            <p className="text-xl sm:text-2xl font-extrabold text-emerald-600 mt-0.5">{presentCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 size={18} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Absent</p>
            <p className="text-xl sm:text-2xl font-extrabold text-red-600 mt-0.5">{absentCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
            <XCircle size={18} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Attendance %</p>
            <p className="text-xl sm:text-2xl font-extrabold text-[#7656f4] mt-0.5">{percentage}%</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <BookOpen size={18} />
          </div>
        </div>
      </section>

      {/* Step 7: Student Roll-Call List */}
      <section className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-[#f7f5ff] border-b border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              7. Section Roll-Call • {className} ({section})
            </h3>
            <p className="text-xs text-slate-500">
              {activeAssignment?.subjectCode} – {activeAssignment?.subjectName} • {date}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => markAll("Present")}
              disabled={totalCount === 0}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <CheckCheck size={14} />
              <span>Select All Present</span>
            </button>
            <button
              type="button"
              onClick={() => markAll("Absent")}
              disabled={totalCount === 0}
              className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 disabled:opacity-40 text-red-600 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <UserX size={14} />
              <span>Mark All Absent</span>
            </button>
          </div>
        </div>

        {sectionStudents.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No enrolled students found for {className} – {section} ({semester}).
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {sectionStudents.map((stu, idx) => {
              const status = statusMap[stu.id] || "Present";
              const isPresent = status === "Present";
              return (
                <div
                  key={stu.id}
                  className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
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
                      <p className="text-sm font-bold text-slate-900 truncate">{stu.name}</p>
                      <p className="text-xs font-mono text-slate-500">{stu.rollNo}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => toggleStudentStatus(stu.id, "Present")}
                      className={`px-4 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer border ${
                        isPresent
                          ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                          : "bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:text-emerald-700"
                      }`}
                    >
                      <CheckCircle2 size={14} />
                      <span>Present</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleStudentStatus(stu.id, "Absent")}
                      className={`px-4 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer border ${
                        !isPresent
                          ? "bg-red-600 text-white border-red-600 shadow-xs"
                          : "bg-white text-slate-600 border-slate-200 hover:border-red-300 hover:text-red-600"
                      }`}
                    >
                      <XCircle size={14} />
                      <span>Absent</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Submit Footer */}
        <div className="px-4 sm:px-5 py-4 bg-slate-50/80 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-slate-500 font-medium">
            Summary: <strong className="text-emerald-700">{presentCount} Present</strong>,{" "}
            <strong className="text-red-600">{absentCount} Absent</strong> ({percentage}% attendance)
          </p>
          <button
            type="button"
            onClick={handleOpenConfirm}
            disabled={totalCount === 0 || isDuplicateBlocked}
            className="px-5 py-2.5 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold shadow-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Send size={15} />
            <span>{editingRecordId ? "Update Attendance" : "Submit Attendance"}</span>
          </button>
        </div>
      </section>

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setConfirmOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#f0eaff] text-[#7656f4] flex items-center justify-center">
                  <Layers size={18} />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Confirm Attendance Submission
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 flex justify-between">
                <span className="text-slate-500">Subject</span>
                <span className="font-bold text-slate-900">
                  {activeAssignment?.subjectCode} – {activeAssignment?.subjectName}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 flex justify-between">
                <span className="text-slate-500">Class &amp; Section</span>
                <span className="font-bold text-slate-900">
                  {className} • {section} ({semester})
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 flex justify-between">
                <span className="text-slate-500">Date</span>
                <span className="font-bold text-slate-900">{date}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-center">
                  <span className="block text-[11px] text-emerald-700 font-semibold">Present</span>
                  <span className="text-base font-extrabold text-emerald-700">{presentCount}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-red-50 text-center">
                  <span className="block text-[11px] text-red-600 font-semibold">Absent</span>
                  <span className="text-base font-extrabold text-red-600">{absentCount}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#f0eaff] text-center">
                  <span className="block text-[11px] text-[#7656f4] font-semibold">Rate</span>
                  <span className="text-base font-extrabold text-[#7656f4]">{percentage}%</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                className="px-5 py-2 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                {editingRecordId ? "Confirm & Update" : "Confirm & Save"}
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </main>
  );
}
