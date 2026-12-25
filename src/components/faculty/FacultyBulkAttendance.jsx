import { useState, useMemo, useRef } from "react";
import {
  CalendarRange,
  UploadCloud,
  Download,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileSpreadsheet,
  Send,
  X,
  CheckCheck,
  UserX,
  Users,
} from "lucide-react";
import {
  findDuplicateAttendance,
  submitBulkFacultyAttendance,
} from "../../data/facultyStore";

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function addDaysISO(baseIso, offsetDays) {
  const d = new Date(`${baseIso}T00:00:00`);
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function enumerateDates(startIso, endIso, skipSundays = true) {
  if (!startIso || !endIso || startIso > endIso) return [];
  const dates = [];
  const cur = new Date(`${startIso}T00:00:00`);
  const end = new Date(`${endIso}T00:00:00`);
  let guard = 0;
  while (cur <= end && guard < 60) {
    if (!skipSundays || cur.getDay() !== 0) {
      dates.push(
        `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, "0")}-${String(
          cur.getDate()
        ).padStart(2, "0")}`
      );
    }
    cur.setDate(cur.getDate() + 1);
    guard += 1;
  }
  return dates;
}

export default function FacultyBulkAttendance({
  faculty,
  activeAssignment,
  sectionStudents = [],
  onAttendanceSaved,
}) {
  const [bulkMethod, setBulkMethod] = useState("range"); // 'range' | 'csv'

  // Method A: Multi-Date Range Bulk State
  const [fromDate, setFromDate] = useState(() => addDaysISO(todayISO(), -4));
  const [toDate, setToDate] = useState(() => todayISO());
  const [skipSundays, setSkipSundays] = useState(true);
  const [statusMap, setStatusMap] = useState({});
  const [absentRollsText, setAbsentRollsText] = useState("");

  // Method B: CSV Upload Bulk State
  const [csvFileName, setCsvFileName] = useState("");
  const [csvParsedSessions, setCsvParsedSessions] = useState([]);
  const [csvParseErrors, setCsvParseErrors] = useState([]);
  const fileInputRef = useRef(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Derived dates for Range mode
  const rangeDates = useMemo(
    () => enumerateDates(fromDate, toDate, skipSundays),
    [fromDate, toDate, skipSundays]
  );

  const rangeDateChecks = useMemo(() => {
    if (!activeAssignment) return [];
    return rangeDates.map((d) => ({
      date: d,
      duplicate: Boolean(
        findDuplicateAttendance({
          subjectCode: activeAssignment.subjectCode,
          className: activeAssignment.className,
          section: activeAssignment.section,
          date: d,
        })
      ),
    }));
  }, [rangeDates, activeAssignment]);

  const validNewRangeDates = rangeDateChecks.filter((d) => !d.duplicate).map((d) => d.date);

  const applyAbsentRollsInput = () => {
    const tokens = absentRollsText
      .split(/[\s,;]+/)
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    if (tokens.length === 0) return;

    const next = {};
    let matched = 0;
    sectionStudents.forEach((s) => {
      const rollLower = s.rollNo.toLowerCase();
      if (tokens.some((tok) => rollLower === tok || rollLower.endsWith(tok))) {
        next[s.id] = "Absent";
        matched += 1;
      } else {
        next[s.id] = statusMap[s.id] || "Present";
      }
    });
    setStatusMap(next);
    setFeedback({
      type: matched > 0 ? "info" : "error",
      msg:
        matched > 0
          ? `Marked ${matched} student(s) Absent from roll number input.`
          : "No matching roll numbers found in this section.",
    });
  };

  const markAllRange = (status) => {
    const next = {};
    sectionStudents.forEach((s) => {
      next[s.id] = status;
    });
    setStatusMap(next);
  };

  const toggleStudent = (id, status) => {
    setStatusMap((prev) => ({ ...prev, [id]: status }));
  };

  const presentCount = sectionStudents.filter(
    (s) => (statusMap[s.id] || "Present") === "Present"
  ).length;
  const absentCount = sectionStudents.length - presentCount;

  // CSV Template Download
  const handleDownloadCsvTemplate = () => {
    if (!activeAssignment || sectionStudents.length === 0) return;
    const sampleDate = todayISO();
    const header = "rollNo,studentName,date,status";
    const rows = sectionStudents.map(
      (s) => `${s.rollNo},"${s.name}",${sampleDate},Present`
    );
    const csvContent = [header, ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Bulk_Attendance_Template_${activeAssignment.subjectCode}_${activeAssignment.section.replace(
      " ",
      "_"
    )}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // CSV Parser
  const handleCsvFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeAssignment) return;
    setCsvFileName(file.name);
    setFeedback(null);

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length < 2) {
        setCsvParseErrors(["CSV must include a header row and at least one student row."]);
        setCsvParsedSessions([]);
        return;
      }

      const headers = lines[0]
        .split(",")
        .map((h) => h.replace(/^"|"$/g, "").trim().toLowerCase());
      const rollIdx = headers.findIndex((h) => h.includes("roll"));
      const dateIdx = headers.findIndex((h) => h.includes("date"));
      const statusIdx = headers.findIndex((h) => h.includes("status"));

      if (rollIdx === -1 || statusIdx === -1) {
        setCsvParseErrors([
          "CSV header must contain 'rollNo' and 'status' columns (and optional 'date' column).",
        ]);
        setCsvParsedSessions([]);
        return;
      }

      const studentByRoll = new Map(
        sectionStudents.map((s) => [s.rollNo.toLowerCase(), s])
      );
      const byDate = new Map();
      const errs = [];

      lines.slice(1).forEach((line, i) => {
        const cols = line
          .match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g)
          ?.map((c) => c.replace(/^"|"$/g, "").trim()) || line.split(",").map((c) => c.trim());

        const rollVal = (cols[rollIdx] || "").trim();
        const dateVal = dateIdx !== -1 && cols[dateIdx] ? cols[dateIdx].trim() : todayISO();
        const statusRaw = (cols[statusIdx] || "Present").trim().toLowerCase();

        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateVal)) {
          errs.push(`Row ${i + 2}: invalid date "${dateVal}" (expected YYYY-MM-DD).`);
          return;
        }
        const stu = studentByRoll.get(rollVal.toLowerCase());
        if (!stu) {
          errs.push(`Row ${i + 2}: roll "${rollVal}" does not belong to ${activeAssignment.className} (${activeAssignment.section}).`);
          return;
        }
        const normalizedStatus =
          statusRaw === "a" || statusRaw === "absent" ? "Absent" : "Present";

        if (!byDate.has(dateVal)) byDate.set(dateVal, new Map());
        byDate.get(dateVal).set(stu.id, normalizedStatus);
      });

      const sessions = Array.from(byDate.entries()).map(([d, stuMap]) => {
        const records = sectionStudents.map((s) => ({
          studentId: s.id,
          rollNo: s.rollNo,
          name: s.name,
          email: s.email,
          status: stuMap.get(s.id) || "Present",
        }));
        const pCount = records.filter((r) => r.status === "Present").length;
        const dup = Boolean(
          findDuplicateAttendance({
            subjectCode: activeAssignment.subjectCode,
            className: activeAssignment.className,
            section: activeAssignment.section,
            date: d,
          })
        );
        return {
          date: d,
          records,
          presentCount: pCount,
          absentCount: records.length - pCount,
          totalStudents: records.length,
          duplicate: dup,
        };
      });

      setCsvParseErrors(errs);
      setCsvParsedSessions(sessions.sort((a, b) => a.date.localeCompare(b.date)));
    };
    reader.readAsText(file);
  };

  const pendingSessionsCount =
    bulkMethod === "range"
      ? validNewRangeDates.length
      : csvParsedSessions.filter((s) => !s.duplicate).length;

  const handleConfirmBulkSave = () => {
    if (!activeAssignment) return;

    let payloadSessions;
    if (bulkMethod === "range") {
      const recordsTemplate = sectionStudents.map((s) => ({
        studentId: s.id,
        rollNo: s.rollNo,
        name: s.name,
        email: s.email,
        status: (statusMap[s.id] || "Present") === "Absent" ? "Absent" : "Present",
      }));

      payloadSessions = rangeDates.map((d) => ({
        academicYear: activeAssignment.academicYear,
        semester: activeAssignment.semester,
        subjectCode: activeAssignment.subjectCode,
        subjectName: activeAssignment.subjectName,
        department: activeAssignment.department,
        className: activeAssignment.className,
        section: activeAssignment.section,
        date: d,
        records: recordsTemplate.map((r) => ({ ...r })),
      }));
    } else {
      payloadSessions = csvParsedSessions.map((s) => ({
        academicYear: activeAssignment.academicYear,
        semester: activeAssignment.semester,
        subjectCode: activeAssignment.subjectCode,
        subjectName: activeAssignment.subjectName,
        department: activeAssignment.department,
        className: activeAssignment.className,
        section: activeAssignment.section,
        date: s.date,
        records: s.records,
      }));
    }

    const res = submitBulkFacultyAttendance(faculty, payloadSessions);
    setConfirmOpen(false);
    if (!res.ok) {
      setFeedback({ type: "error", msg: res.error });
      return;
    }

    const skippedMsg =
      res.skippedDuplicates.length > 0
        ? ` (${res.skippedDuplicates.length} duplicate date(s) skipped)`
        : "";
    setFeedback({
      type: "success",
      msg: `Bulk attendance saved permanently for ${res.createdCount} session(s) in ${activeAssignment.subjectCode}${skippedMsg}!`,
    });
    if (bulkMethod === "csv") {
      setCsvParsedSessions([]);
      setCsvFileName("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
    onAttendanceSaved?.(res.created[0]);
  };

  return (
    <div className="space-y-4">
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
            {feedback.type === "success" ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
            <span>{feedback.msg}</span>
          </div>
          <button type="button" onClick={() => setFeedback(null)} className="cursor-pointer">
            <X size={15} />
          </button>
        </div>
      )}

      {/* Bulk Mode Method Switcher */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Bulk Attendance Mode • {activeAssignment?.subjectCode} ({activeAssignment?.className} –{" "}
              {activeAssignment?.section})
            </h3>
            <p className="text-xs text-slate-400">
              Record multiple dates at once via Date Range or upload a filled CSV attendance sheet.
            </p>
          </div>

          <div className="inline-flex bg-slate-100 p-1 rounded-xl self-start sm:self-center">
            <button
              type="button"
              onClick={() => setBulkMethod("range")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                bulkMethod === "range"
                  ? "bg-[#7656f4] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <CalendarRange size={14} />
              <span>Multi-Date Range</span>
            </button>
            <button
              type="button"
              onClick={() => setBulkMethod("csv")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                bulkMethod === "csv"
                  ? "bg-[#7656f4] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FileSpreadsheet size={14} />
              <span>CSV Sheet Upload</span>
            </button>
          </div>
        </div>

        {/* METHOD A: MULTI-DATE RANGE */}
        {bulkMethod === "range" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">From Date</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#f8f9fc] border border-slate-200 text-sm font-semibold text-slate-800 outline-none focus:border-[#7656f4] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">To Date</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#f8f9fc] border border-slate-200 text-sm font-semibold text-slate-800 outline-none focus:border-[#7656f4] focus:bg-white"
                />
              </div>
              <label className="flex items-center gap-2 h-10 px-3 rounded-xl bg-[#f8f9fc] border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={skipSundays}
                  onChange={(e) => setSkipSundays(e.target.checked)}
                  className="w-4 h-4 accent-[#7656f4]"
                />
                <span>Skip Sundays automatically</span>
              </label>
            </div>

            {/* Date Preview Pills */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700">
                  Selected Dates ({rangeDateChecks.length} total •{" "}
                  <span className="text-emerald-700">{validNewRangeDates.length} new</span>)
                </span>
                {rangeDateChecks.some((d) => d.duplicate) && (
                  <span className="text-amber-700 font-semibold">
                    Amber dates already exist and will be skipped
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {rangeDateChecks.length === 0 ? (
                  <span className="text-xs text-red-600 font-semibold">
                    Select a valid date range (From Date &le; To Date).
                  </span>
                ) : (
                  rangeDateChecks.map((d) => (
                    <span
                      key={d.date}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                        d.duplicate
                          ? "bg-amber-50 text-amber-700 border-amber-200 line-through"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200"
                      }`}
                    >
                      {d.date}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Quick Absent Roll Entry */}
            <div className="p-3.5 rounded-2xl bg-[#f8f6ff] border border-purple-100 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
              <div className="flex-1">
                <label className="block text-[11px] font-bold text-[#6242e2] mb-1">
                  Quick Absent Roll Numbers (comma or space separated, e.g. CSE2023002, 005)
                </label>
                <input
                  type="text"
                  value={absentRollsText}
                  onChange={(e) => setAbsentRollsText(e.target.value)}
                  placeholder="Enter absent roll numbers or last digits..."
                  className="w-full h-9 px-3 rounded-xl bg-white border border-purple-200 text-xs sm:text-sm outline-none focus:border-[#7656f4]"
                />
              </div>
              <button
                type="button"
                onClick={applyAbsentRollsInput}
                className="h-9 px-4 sm:mt-5 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                Apply Absent Rolls
              </button>
            </div>
          </div>
        )}

        {/* METHOD B: CSV UPLOAD */}
        {bulkMethod === "csv" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#f8f6ff] border border-purple-100">
              <div>
                <p className="text-sm font-bold text-slate-900">1. Download Section CSV Template</p>
                <p className="text-xs text-slate-500">
                  Pre-filled with all {sectionStudents.length} students in {activeAssignment?.section}. Edit{" "}
                  <code>date</code> (YYYY-MM-DD) and <code>status</code> (Present/Absent).
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadCsvTemplate}
                className="px-4 py-2 rounded-xl bg-white hover:bg-purple-50 border border-purple-200 text-[#7656f4] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Download size={14} />
                <span>Download CSV Template</span>
              </button>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-purple-200 hover:border-[#7656f4] bg-[#fcfaff] rounded-2xl p-6 text-center cursor-pointer transition-colors"
            >
              <UploadCloud size={28} className="text-[#7656f4] mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-800">
                {csvFileName ? `Loaded: ${csvFileName}` : "2. Click to Upload Filled CSV Attendance File"}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Columns required: rollNo, studentName, date (YYYY-MM-DD), status (Present/Absent)
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={handleCsvFileChange}
              />
            </div>

            {csvParseErrors.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                <p className="font-bold">CSV Validation Notes ({csvParseErrors.length}):</p>
                <ul className="list-disc pl-4 space-y-0.5 max-h-28 overflow-y-auto">
                  {csvParseErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {csvParsedSessions.length > 0 && (
              <div className="rounded-2xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#f7f5ff] text-[#7656f4] text-xs font-bold border-b border-purple-100">
                      <th className="py-2.5 px-4">Date</th>
                      <th className="py-2.5 px-4 text-center">Present</th>
                      <th className="py-2.5 px-4 text-center">Absent</th>
                      <th className="py-2.5 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {csvParsedSessions.map((s) => (
                      <tr key={s.date}>
                        <td className="py-2.5 px-4 font-bold text-slate-800">{s.date}</td>
                        <td className="py-2.5 px-4 text-center font-bold text-emerald-600">
                          {s.presentCount}
                        </td>
                        <td className="py-2.5 px-4 text-center font-bold text-red-600">
                          {s.absentCount}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          {s.duplicate ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
                              Duplicate (Will Skip)
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                              Ready to Save
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Student Roll-Call Matrix for Range Mode */}
      {bulkMethod === "range" && (
        <section className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 bg-[#f7f5ff] border-b border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-[#7656f4]" />
              <span className="text-sm font-bold text-slate-900">
                Section Students ({sectionStudents.length}) • {presentCount} Present / {absentCount} Absent per session
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => markAllRange("Present")}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck size={14} />
                <span>All Present</span>
              </button>
              <button
                type="button"
                onClick={() => markAllRange("Absent")}
                className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <UserX size={14} />
                <span>All Absent</span>
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto">
            {sectionStudents.map((stu, idx) => {
              const isPresent = (statusMap[stu.id] || "Present") === "Present";
              return (
                <div
                  key={stu.id}
                  className="px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50/70"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">{stu.name}</p>
                      <p className="text-[11px] font-mono text-slate-500">{stu.rollNo}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleStudent(stu.id, "Present")}
                      className={`px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 border cursor-pointer ${
                        isPresent
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-white text-slate-600 border-slate-200"
                      }`}
                    >
                      <CheckCircle2 size={13} />
                      <span>Present</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleStudent(stu.id, "Absent")}
                      className={`px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 border cursor-pointer ${
                        !isPresent
                          ? "bg-red-600 text-white border-red-600"
                          : "bg-white text-slate-600 border-slate-200"
                      }`}
                    >
                      <XCircle size={13} />
                      <span>Absent</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Submit Bulk Footer */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <p className="text-xs text-slate-500 font-medium">
          Ready to save{" "}
          <strong className="text-[#7656f4]">{pendingSessionsCount} session(s)</strong> for{" "}
          <strong>{sectionStudents.length} students</strong>.
        </p>
        <button
          type="button"
          disabled={pendingSessionsCount === 0 || sectionStudents.length === 0}
          onClick={() => setConfirmOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
        >
          <Send size={15} />
          <span>Submit Bulk Attendance ({pendingSessionsCount})</span>
        </button>
      </div>

      {/* Bulk Confirmation Modal */}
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
              <h3 className="text-base font-extrabold text-slate-900">
                Confirm Bulk Attendance Submission
              </h3>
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
                  {activeAssignment?.className} • {activeAssignment?.section}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#f0eaff] flex justify-between text-[#6242e2]">
                <span className="font-semibold">Sessions to Record</span>
                <span className="font-extrabold">{pendingSessionsCount} date(s)</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmBulkSave}
                className="px-5 py-2 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] text-white text-xs font-bold cursor-pointer"
              >
                Confirm &amp; Save Bulk
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
