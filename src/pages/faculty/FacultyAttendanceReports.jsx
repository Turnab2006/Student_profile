import { useState, useMemo } from "react";
import {
  BarChart3,
  Download,
  BookOpen,
  Users,
  CalendarDays,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { exportAttendancePdf } from "../../utils/pdfExport";

export default function FacultyAttendanceReports({
  faculty,
  attendanceRecords = [],
  assignedStudents = [],
}) {
  const [reportTab, setReportTab] = useState("subject"); // 'subject' | 'student' | 'monthly'
  const [subjectFilter, setSubjectFilter] = useState("All");

  // Overall stats
  const overallStats = useMemo(() => {
    const totalSessions = attendanceRecords.length;
    const totalPresent = attendanceRecords.reduce((acc, r) => acc + (r.presentCount || 0), 0);
    const totalAbsent = attendanceRecords.reduce((acc, r) => acc + (r.absentCount || 0), 0);
    const totalMarks = totalPresent + totalAbsent;
    const avgRate = totalMarks > 0 ? Math.round((totalPresent / totalMarks) * 100) : 0;
    return { totalSessions, totalPresent, totalAbsent, avgRate };
  }, [attendanceRecords]);

  // Subject-wise summary
  const subjectReports = useMemo(() => {
    const map = new Map();
    (faculty?.assignments || []).forEach((asg) => {
      const key = `${asg.subjectCode}|${asg.className}|${asg.section}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          subjectCode: asg.subjectCode,
          subjectName: asg.subjectName,
          className: asg.className,
          section: asg.section,
          sessions: 0,
          present: 0,
          absent: 0,
          percentage: 0,
        });
      }
    });

    attendanceRecords.forEach((rec) => {
      const key = `${rec.subjectCode}|${rec.className}|${rec.section}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          subjectCode: rec.subjectCode,
          subjectName: rec.subjectName,
          className: rec.className,
          section: rec.section,
          sessions: 0,
          present: 0,
          absent: 0,
          percentage: 0,
        });
      }
      const item = map.get(key);
      item.sessions += 1;
      item.present += rec.presentCount || 0;
      item.absent += rec.absentCount || 0;
      const tot = item.present + item.absent;
      item.percentage = tot > 0 ? Math.round((item.present / tot) * 100) : 0;
    });

    return Array.from(map.values());
  }, [faculty, attendanceRecords]);

  // Student-wise percentage
  const studentReports = useMemo(() => {
    const filteredSessions =
      subjectFilter === "All"
        ? attendanceRecords
        : attendanceRecords.filter((r) => r.subjectCode === subjectFilter);

    return assignedStudents.map((stu) => {
      let present = 0;
      let absent = 0;
      filteredSessions.forEach((session) => {
        const entry = session.records.find((r) => r.studentId === stu.id);
        if (entry) {
          if (entry.status === "Present") present += 1;
          else absent += 1;
        }
      });
      const total = present + absent;
      const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
      return {
        id: stu.id,
        rollNo: stu.rollNo,
        name: stu.name,
        className: stu.className,
        section: stu.section,
        present,
        absent,
        total,
        percentage,
        status: total === 0 ? "No Classes" : percentage >= 75 ? "Regular" : "Low (<75%)",
      };
    });
  }, [assignedStudents, attendanceRecords, subjectFilter]);

  // Monthly attendance summary
  const monthlyReports = useMemo(() => {
    const map = new Map();
    attendanceRecords.forEach((rec) => {
      const monthKey = rec.date ? rec.date.slice(0, 7) : "Unknown";
      if (!map.has(monthKey)) {
        map.set(monthKey, {
          month: monthKey,
          sessions: 0,
          present: 0,
          absent: 0,
          percentage: 0,
        });
      }
      const m = map.get(monthKey);
      m.sessions += 1;
      m.present += rec.presentCount || 0;
      m.absent += rec.absentCount || 0;
      const tot = m.present + m.absent;
      m.percentage = tot > 0 ? Math.round((m.present / tot) * 100) : 0;
    });
    return Array.from(map.values()).sort((a, b) => a.month.localeCompare(b.month));
  }, [attendanceRecords]);

  const handleExportPdf = () => {
    if (reportTab === "subject") {
      exportAttendancePdf({
        filename: `Subject_Attendance_Report_${faculty.facultyId}.pdf`,
        title: "Subject-Wise Attendance Report",
        subtitle: `Prepared by ${faculty.name} (${faculty.facultyId})`,
        meta: [
          { label: "Faculty", value: faculty.name },
          { label: "Department", value: faculty.department },
          { label: "Total Sessions", value: String(overallStats.totalSessions) },
          { label: "Overall Rate", value: `${overallStats.avgRate}%` },
        ],
        summary: [
          { label: "Total Sessions", value: String(overallStats.totalSessions) },
          { label: "Total Present", value: String(overallStats.totalPresent) },
          { label: "Total Absent", value: String(overallStats.totalAbsent) },
          { label: "Avg Rate", value: `${overallStats.avgRate}%` },
        ],
        columns: [
          { header: "Code", width: 0.9 },
          { header: "Subject Name", width: 2.2 },
          { header: "Class & Section", width: 1.6 },
          { header: "Sessions", width: 0.8 },
          { header: "Present", width: 0.8 },
          { header: "Absent", width: 0.8 },
          { header: "Rate", width: 0.8 },
        ],
        rows: subjectReports.map((r) => [
          r.subjectCode,
          r.subjectName,
          `${r.className} (${r.section})`,
          String(r.sessions),
          String(r.present),
          String(r.absent),
          `${r.percentage}%`,
        ]),
      });
    } else if (reportTab === "student") {
      exportAttendancePdf({
        filename: `Student_Attendance_Report_${faculty.facultyId}.pdf`,
        title: "Student-Wise Attendance Report",
        subtitle: `Filter: ${subjectFilter === "All" ? "All Assigned Subjects" : subjectFilter}`,
        meta: [
          { label: "Faculty", value: `${faculty.name} (${faculty.facultyId})` },
          { label: "Subject Filter", value: subjectFilter },
          { label: "Students", value: String(studentReports.length) },
          { label: "Overall Rate", value: `${overallStats.avgRate}%` },
        ],
        columns: [
          { header: "Roll No", width: 1.3 },
          { header: "Student Name", width: 2.0 },
          { header: "Class & Sec", width: 1.5 },
          { header: "Present", width: 0.8 },
          { header: "Absent", width: 0.8 },
          { header: "Rate", width: 0.8 },
          { header: "Standing", width: 1.1 },
        ],
        rows: studentReports.map((s) => [
          s.rollNo,
          s.name,
          `${s.className} (${s.section})`,
          String(s.present),
          String(s.absent),
          `${s.percentage}%`,
          s.status,
        ]),
      });
    } else {
      exportAttendancePdf({
        filename: `Monthly_Attendance_Summary_${faculty.facultyId}.pdf`,
        title: "Monthly Attendance Summary Report",
        subtitle: `Prepared by ${faculty.name} (${faculty.facultyId})`,
        meta: [
          { label: "Faculty", value: faculty.name },
          { label: "Department", value: faculty.department },
          { label: "Months Covered", value: String(monthlyReports.length) },
          { label: "Overall Rate", value: `${overallStats.avgRate}%` },
        ],
        columns: [
          { header: "Month (YYYY-MM)", width: 1.4 },
          { header: "Sessions Held", width: 1.2 },
          { header: "Total Present", width: 1.2 },
          { header: "Total Absent", width: 1.2 },
          { header: "Attendance %", width: 1.2 },
        ],
        rows: monthlyReports.map((m) => [
          m.month,
          String(m.sessions),
          String(m.present),
          String(m.absent),
          `${m.percentage}%`,
        ]),
      });
    }
  };

  const subjectCodes = useMemo(
    () => ["All", ...Array.from(new Set((faculty?.assignments || []).map((a) => a.subjectCode)))],
    [faculty]
  );

  return (
    <main className="p-3 sm:p-5 pb-10 space-y-4">
      {/* KPI Statistics Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Sessions Conducted</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{overallStats.totalSessions}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#f0eaff] text-[#7656f4] flex items-center justify-center">
            <CalendarDays size={18} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Present Marks</p>
            <p className="text-2xl font-extrabold text-emerald-600 mt-0.5">{overallStats.totalPresent}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 size={18} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Absent Marks</p>
            <p className="text-2xl font-extrabold text-red-600 mt-0.5">{overallStats.totalAbsent}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
            <XCircle size={18} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Overall Attendance</p>
            <p className="text-2xl font-extrabold text-[#7656f4] mt-0.5">{overallStats.avgRate}%</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <BarChart3 size={18} />
          </div>
        </div>
      </section>

      {/* Report Tab Switcher & PDF Export */}
      <div className="bg-white rounded-2xl p-3 sm:px-4 border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          {[
            { id: "subject", label: "Subject-Wise", icon: BookOpen },
            { id: "student", label: "Student-Wise", icon: Users },
            { id: "monthly", label: "Monthly Summary", icon: CalendarDays },
          ].map((t) => {
            const Icon = t.icon;
            const active = reportTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setReportTab(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? "bg-[#7656f4] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon size={14} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {reportTab === "student" && (
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 outline-none focus:border-[#7656f4] cursor-pointer"
            >
              {subjectCodes.map((c) => (
                <option key={c} value={c}>
                  {c === "All" ? "All Subjects" : c}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={handleExportPdf}
            className="h-9 px-4 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Download size={14} />
            <span>Export Report PDF</span>
          </button>
        </div>
      </div>

      {/* Report Content */}
      {reportTab === "subject" && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[680px]">
            <thead>
              <tr className="bg-[#f7f5ff] text-[#7656f4] text-xs font-bold uppercase tracking-wider border-b border-purple-100">
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Class &amp; Section</th>
                <th className="py-3 px-4 text-center">Sessions</th>
                <th className="py-3 px-4 text-center">Present</th>
                <th className="py-3 px-4 text-center">Absent</th>
                <th className="py-3 px-4 text-right">Attendance %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subjectReports.map((r) => (
                <tr key={r.key} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <span className="font-extrabold text-[#7656f4]">{r.subjectCode}</span>
                    <p className="text-xs text-slate-500">{r.subjectName}</p>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-700">
                    {r.className} • {r.section}
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-slate-800">{r.sessions}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-emerald-600">{r.present}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-red-600">{r.absent}</td>
                  <td className="py-3.5 px-4 text-right">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        r.sessions === 0
                          ? "bg-slate-100 text-slate-500"
                          : r.percentage >= 75
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {r.sessions === 0 ? "No Data" : `${r.percentage}%`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {reportTab === "student" && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[700px]">
            <thead>
              <tr className="bg-[#f7f5ff] text-[#7656f4] text-xs font-bold uppercase tracking-wider border-b border-purple-100">
                <th className="py-3 px-4">Roll No</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Class &amp; Section</th>
                <th className="py-3 px-4 text-center">Present / Total</th>
                <th className="py-3 px-4 text-center">Absent</th>
                <th className="py-3 px-4 text-right">Percentage &amp; Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {studentReports.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4 font-mono text-xs font-bold text-slate-700">{s.rollNo}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{s.name}</td>
                  <td className="py-3.5 px-4 text-slate-600 font-medium">
                    {s.className} • {s.section}
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-slate-800">
                    {s.present} / {s.total}
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-red-600">{s.absent}</td>
                  <td className="py-3.5 px-4 text-right">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        s.total === 0
                          ? "bg-slate-100 text-slate-500"
                          : s.percentage >= 75
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      {s.total === 0 ? "No Classes" : `${s.percentage}% • ${s.status}`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {reportTab === "monthly" && (
        <div className="space-y-4">
          {monthlyReports.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-800 mb-3">
                Monthly Attendance Trend (%)
              </h3>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyReports}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="percentage" name="Attendance %" fill="#7656f4" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[560px]">
              <thead>
                <tr className="bg-[#f7f5ff] text-[#7656f4] text-xs font-bold uppercase tracking-wider border-b border-purple-100">
                  <th className="py-3 px-4">Month (YYYY-MM)</th>
                  <th className="py-3 px-4 text-center">Sessions</th>
                  <th className="py-3 px-4 text-center">Present</th>
                  <th className="py-3 px-4 text-center">Absent</th>
                  <th className="py-3 px-4 text-right">Attendance %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {monthlyReports.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      No monthly attendance sessions recorded yet.
                    </td>
                  </tr>
                ) : (
                  monthlyReports.map((m) => (
                    <tr key={m.month} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-bold text-slate-800">{m.month}</td>
                      <td className="py-3.5 px-4 text-center font-bold text-slate-700">{m.sessions}</td>
                      <td className="py-3.5 px-4 text-center font-bold text-emerald-600">{m.present}</td>
                      <td className="py-3.5 px-4 text-center font-bold text-red-600">{m.absent}</td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#f0eaff] text-[#7656f4] text-xs font-bold">
                          {m.percentage}%
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
