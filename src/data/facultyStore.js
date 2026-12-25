// Centralized persistent data & RBAC service for Trackademy Faculty Portal & Admin Integration
// Persists accounts, assignments, attendance records, and authenticated sessions in localStorage.

import { STUDENTS_DATA } from "./studentsData.js";

const KEYS = {
  ACCOUNTS: "trackademy_faculty_accounts_v1",
  SESSION: "trackademy_faculty_session_v1",
  ATTENDANCE: "trackademy_faculty_attendance_v1",
  RESET_TOKENS: "trackademy_faculty_reset_tokens_v1",
};

export const ACADEMIC_YEARS = ["2025-26", "2024-25", "2023-24"];
export const SEMESTERS = [
  "Semester 1",
  "Semester 2",
  "Semester 3",
  "Semester 4",
  "Semester 5",
  "Semester 6",
  "Semester 7",
  "Semester 8",
];
export const DEPARTMENTS = ["CSE", "ECE", "EE", "IT", "ME", "CE", "BCA", "MCA"];
export const SECTIONS = ["Section A", "Section B"];

export const SUBJECT_CATALOG = [
  { code: "CS501", name: "Design & Analysis of Algorithms", department: "CSE", year: "3rd Year", semester: "Semester 5", credits: 4 },
  { code: "CS502", name: "Compiler Design", department: "CSE", year: "3rd Year", semester: "Semester 5", credits: 4 },
  { code: "CS503", name: "Database Management Systems", department: "CSE", year: "3rd Year", semester: "Semester 5", credits: 4 },
  { code: "CS301", name: "Data Structures & Algorithms", department: "CSE", year: "2nd Year", semester: "Semester 3", credits: 4 },
  { code: "CS302", name: "Computer Organization & Architecture", department: "CSE", year: "2nd Year", semester: "Semester 3", credits: 4 },
  { code: "CS201", name: "Programming & Problem Solving", department: "CSE", year: "1st Year", semester: "Semester 2", credits: 4 },
  { code: "IT501", name: "Cloud Computing & Security", department: "IT", year: "3rd Year", semester: "Semester 5", credits: 4 },
  { code: "IT301", name: "Object Oriented Programming", department: "IT", year: "2nd Year", semester: "Semester 3", credits: 4 },
  { code: "IT201", name: "Web Technologies", department: "IT", year: "1st Year", semester: "Semester 2", credits: 3 },
  { code: "EC501", name: "Digital Signal Processing", department: "ECE", year: "3rd Year", semester: "Semester 5", credits: 4 },
  { code: "EC602", name: "VLSI System Design", department: "ECE", year: "3rd Year", semester: "Semester 6", credits: 4 },
  { code: "EE601", name: "Power Systems II", department: "EE", year: "3rd Year", semester: "Semester 6", credits: 4 },
  { code: "EE603", name: "Control Systems", department: "EE", year: "3rd Year", semester: "Semester 6", credits: 3 },
  { code: "ME701", name: "CAD / CAM & Robotics", department: "ME", year: "4th Year", semester: "Semester 7", credits: 4 },
  { code: "BCA401", name: "Software Engineering", department: "BCA", year: "2nd Year", semester: "Semester 4", credits: 4 },
];

const DEFAULT_FACULTY_ACCOUNTS = [
  {
    id: "fac-01",
    facultyId: "FAC2021001",
    name: "Dr. Anirban Mukherjee",
    email: "anirban.m@trackademy.edu",
    password: "faculty123",
    department: "CSE",
    designation: "Professor & Head of Department",
    phone: "+91 98300 54120",
    qualification: "Ph.D. in CSE (IIT Kharagpur), M.Tech",
    experience: "12 Years",
    officeLocation: "Room 301, Academic Block-B",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    bio: "Teaching core algorithms, data structures, and programming foundations to undergraduate CSE cohorts.",
    status: "Active",
    canEditAttendance: true,
    createdAt: "2024-07-10T09:00:00.000Z",
    assignments: [
      {
        id: "asg-101",
        subjectCode: "CS501",
        subjectName: "Design & Analysis of Algorithms",
        department: "CSE",
        academicYear: "2025-26",
        yearStr: "3rd Year",
        semester: "Semester 5",
        className: "CSE - 3rd Year",
        section: "Section A",
        credits: 4,
        assignedAt: "2025-07-15",
      },
      {
        id: "asg-102",
        subjectCode: "CS301",
        subjectName: "Data Structures & Algorithms",
        department: "CSE",
        academicYear: "2025-26",
        yearStr: "2nd Year",
        semester: "Semester 3",
        className: "CSE - 2nd Year",
        section: "Section A",
        credits: 4,
        assignedAt: "2025-07-15",
      },
      {
        id: "asg-103",
        subjectCode: "CS201",
        subjectName: "Programming & Problem Solving",
        department: "CSE",
        academicYear: "2025-26",
        yearStr: "1st Year",
        semester: "Semester 2",
        className: "CSE - 1st Year",
        section: "Section A",
        credits: 4,
        assignedAt: "2026-01-12",
      },
    ],
  },
  {
    id: "fac-02",
    facultyId: "FAC2022004",
    name: "Dr. Payel Dutta",
    email: "payel.dutta@trackademy.edu",
    password: "faculty123",
    department: "ECE",
    designation: "Associate Professor",
    phone: "+91 98314 78210",
    qualification: "Ph.D. in VLSI & Embedded Systems",
    experience: "9 Years",
    officeLocation: "Room 204, Academic Block-A",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80",
    bio: "Specializing in Digital Signal Processing, FPGA verification, and low-power VLSI architectures.",
    status: "Active",
    canEditAttendance: true,
    createdAt: "2024-08-01T09:00:00.000Z",
    assignments: [
      {
        id: "asg-201",
        subjectCode: "EC501",
        subjectName: "Digital Signal Processing",
        department: "ECE",
        academicYear: "2025-26",
        yearStr: "3rd Year",
        semester: "Semester 5",
        className: "ECE - 3rd Year",
        section: "Section A",
        credits: 4,
        assignedAt: "2025-07-18",
      },
      {
        id: "asg-202",
        subjectCode: "EC602",
        subjectName: "VLSI System Design",
        department: "ECE",
        academicYear: "2025-26",
        yearStr: "3rd Year",
        semester: "Semester 6",
        className: "ECE - 3rd Year",
        section: "Section A",
        credits: 4,
        assignedAt: "2026-01-10",
      },
    ],
  },
  {
    id: "fac-03",
    facultyId: "FAC2020002",
    name: "Prof. Debarati Roy",
    email: "debarati.roy@trackademy.edu",
    password: "faculty123",
    department: "EE",
    designation: "Assistant Professor",
    phone: "+91 98309 65211",
    qualification: "M.Tech in Power Systems (Jadavpur University)",
    experience: "7 Years",
    officeLocation: "Room 108, Academic Block-C",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80",
    bio: "Focused on smart grids, power electronics, and linear control systems.",
    status: "Active",
    canEditAttendance: false,
    createdAt: "2024-08-12T09:00:00.000Z",
    assignments: [
      {
        id: "asg-301",
        subjectCode: "EE601",
        subjectName: "Power Systems II",
        department: "EE",
        academicYear: "2025-26",
        yearStr: "3rd Year",
        semester: "Semester 6",
        className: "EE - 3rd Year",
        section: "Section A",
        credits: 4,
        assignedAt: "2026-01-10",
      },
      {
        id: "asg-302",
        subjectCode: "EE603",
        subjectName: "Control Systems",
        department: "EE",
        academicYear: "2025-26",
        yearStr: "3rd Year",
        semester: "Semester 6",
        className: "EE - 3rd Year",
        section: "Section A",
        credits: 3,
        assignedAt: "2026-01-10",
      },
    ],
  },
];

const DEFAULT_ATTENDANCE_RECORDS = [
  {
    id: "att-seed-101",
    facultyId: "FAC2021001",
    facultyName: "Dr. Anirban Mukherjee",
    academicYear: "2025-26",
    semester: "Semester 5",
    subjectCode: "CS501",
    subjectName: "Design & Analysis of Algorithms",
    department: "CSE",
    className: "CSE - 3rd Year",
    section: "Section A",
    date: "2026-12-18",
    submittedAt: "2026-12-18T10:15:00.000Z",
    updatedAt: "2026-12-18T10:15:00.000Z",
    totalStudents: 2,
    presentCount: 2,
    absentCount: 0,
    percentage: 100,
    records: [
      { studentId: "stu-01", rollNo: "CSE2023001", name: "Tanuka Saha", email: "tanuka.saha@trackademy.edu", status: "Present" },
      { studentId: "stu-02", rollNo: "CSE2023002", name: "Turnab Roy", email: "turnab.roy@trackademy.edu", status: "Present" },
    ],
  },
  {
    id: "att-seed-102",
    facultyId: "FAC2021001",
    facultyName: "Dr. Anirban Mukherjee",
    academicYear: "2025-26",
    semester: "Semester 5",
    subjectCode: "CS501",
    subjectName: "Design & Analysis of Algorithms",
    department: "CSE",
    className: "CSE - 3rd Year",
    section: "Section A",
    date: "2026-12-20",
    submittedAt: "2026-12-20T10:10:00.000Z",
    updatedAt: "2026-12-20T10:10:00.000Z",
    totalStudents: 2,
    presentCount: 1,
    absentCount: 1,
    percentage: 50,
    records: [
      { studentId: "stu-01", rollNo: "CSE2023001", name: "Tanuka Saha", email: "tanuka.saha@trackademy.edu", status: "Present" },
      { studentId: "stu-02", rollNo: "CSE2023002", name: "Turnab Roy", email: "turnab.roy@trackademy.edu", status: "Absent" },
    ],
  },
  {
    id: "att-seed-103",
    facultyId: "FAC2021001",
    facultyName: "Dr. Anirban Mukherjee",
    academicYear: "2025-26",
    semester: "Semester 3",
    subjectCode: "CS301",
    subjectName: "Data Structures & Algorithms",
    department: "CSE",
    className: "CSE - 2nd Year",
    section: "Section A",
    date: "2026-12-21",
    submittedAt: "2026-12-21T11:45:00.000Z",
    updatedAt: "2026-12-21T11:45:00.000Z",
    totalStudents: 1,
    presentCount: 1,
    absentCount: 0,
    percentage: 100,
    records: [
      { studentId: "stu-13", rollNo: "CSE2024013", name: "Priyanka Sen", email: "priyanka.sen@trackademy.edu", status: "Present" },
    ],
  },
  {
    id: "att-seed-201",
    facultyId: "FAC2022004",
    facultyName: "Dr. Payel Dutta",
    academicYear: "2025-26",
    semester: "Semester 6",
    subjectCode: "EC602",
    subjectName: "VLSI System Design",
    department: "ECE",
    className: "ECE - 3rd Year",
    section: "Section A",
    date: "2026-12-19",
    submittedAt: "2026-12-19T12:15:00.000Z",
    updatedAt: "2026-12-19T12:15:00.000Z",
    totalStudents: 3,
    presentCount: 3,
    absentCount: 0,
    percentage: 100,
    records: [
      { studentId: "stu-07", rollNo: "ECE2023007", name: "Subhamita Ganguly", email: "subhamita.ganguly@trackademy.edu", status: "Present" },
      { studentId: "stu-11", rollNo: "ECE2023011", name: "Alok Bhattacharya", email: "alok.bhattacharya@trackademy.edu", status: "Present" },
      { studentId: "stu-12", rollNo: "ECE2023012", name: "Subhankar Mazumdar", email: "subhankar.mazumdar@trackademy.edu", status: "Present" },
    ],
  },
];

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("trackademy-faculty-sync", { detail: { key } }));
  } catch (err) {
    console.error("Failed to write facultyStore:", err);
  }
}

export function getFacultyAccounts() {
  const existing = safeRead(KEYS.ACCOUNTS, null);
  if (Array.isArray(existing) && existing.length > 0) return existing;
  safeWrite(KEYS.ACCOUNTS, DEFAULT_FACULTY_ACCOUNTS);
  return DEFAULT_FACULTY_ACCOUNTS;
}

export function saveFacultyAccounts(accounts) {
  safeWrite(KEYS.ACCOUNTS, accounts);
}

export function getFacultyById(facultyId) {
  return getFacultyAccounts().find(
    (f) => f.facultyId === facultyId || f.id === facultyId
  ) || null;
}

// ============================================================================
// AUTHENTICATION & SESSION MANAGEMENT
// ============================================================================

export function getCurrentFacultySession() {
  const session = safeRead(KEYS.SESSION, null);
  if (!session || !session.facultyId) return null;
  const freshAccount = getFacultyById(session.facultyId);
  if (!freshAccount || freshAccount.status !== "Active") {
    clearFacultySession();
    return null;
  }
  return freshAccount;
}

export function clearFacultySession() {
  try {
    localStorage.removeItem(KEYS.SESSION);
    const globalUser = safeRead("trackademy_user", null);
    if (globalUser?.role === "faculty") {
      localStorage.removeItem("trackademy_user");
    }
  } catch {
    // ignore
  }
}

export function authenticateFaculty(identifier, password) {
  const idClean = String(identifier || "").trim().toLowerCase();
  const passClean = String(password || "");

  if (!idClean || !passClean) {
    return { ok: false, error: "Please enter both Faculty ID/Email and password." };
  }

  const accounts = getFacultyAccounts();
  const match = accounts.find(
    (f) =>
      f.facultyId.toLowerCase() === idClean ||
      f.email.toLowerCase() === idClean
  );

  if (!match) {
    return { ok: false, error: "No faculty account found for that Faculty ID or Email." };
  }
  if (match.status !== "Active") {
    return {
      ok: false,
      error: "Your faculty account has been deactivated by the Administrator. Please contact Admin.",
    };
  }
  if (match.password !== passClean) {
    return { ok: false, error: "Incorrect password. Please try again or use Forgot Password." };
  }

  const sessionPayload = {
    id: match.id,
    facultyId: match.facultyId,
    email: match.email,
    name: match.name,
    role: "faculty",
    loggedInAt: new Date().toISOString(),
  };
  safeWrite(KEYS.SESSION, sessionPayload);
  safeWrite("trackademy_user", sessionPayload);
  return { ok: true, faculty: match };
}

export function requestFacultyPasswordReset(identifier) {
  const idClean = String(identifier || "").trim().toLowerCase();
  if (!idClean) {
    return { ok: false, error: "Please enter your Faculty ID or registered email." };
  }
  const accounts = getFacultyAccounts();
  const match = accounts.find(
    (f) =>
      f.facultyId.toLowerCase() === idClean ||
      f.email.toLowerCase() === idClean
  );
  if (!match) {
    return { ok: false, error: "No faculty account found with that ID or email." };
  }
  if (match.status !== "Active") {
    return { ok: false, error: "Account is deactivated. Contact Administrator." };
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const tokens = safeRead(KEYS.RESET_TOKENS, {});
  tokens[match.facultyId] = {
    code,
    expiresAt: Date.now() + 15 * 60 * 1000,
  };
  safeWrite(KEYS.RESET_TOKENS, tokens);
  return {
    ok: true,
    facultyId: match.facultyId,
    email: match.email,
    verificationCode: code,
  };
}

export function resetFacultyPassword(identifier, code, newPassword) {
  const idClean = String(identifier || "").trim().toLowerCase();
  const accounts = getFacultyAccounts();
  const idx = accounts.findIndex(
    (f) =>
      f.facultyId.toLowerCase() === idClean ||
      f.email.toLowerCase() === idClean
  );
  if (idx === -1) return { ok: false, error: "Faculty account not found." };

  const tokens = safeRead(KEYS.RESET_TOKENS, {});
  const token = tokens[accounts[idx].facultyId];
  if (!token || token.code !== String(code || "").trim()) {
    return { ok: false, error: "Invalid verification code." };
  }
  if (Date.now() > token.expiresAt) {
    return { ok: false, error: "Verification code expired. Request a new one." };
  }
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters long." };
  }

  accounts[idx] = { ...accounts[idx], password: newPassword };
  saveFacultyAccounts(accounts);
  delete tokens[accounts[idx].facultyId];
  safeWrite(KEYS.RESET_TOKENS, tokens);
  return { ok: true };
}

export function changeFacultyPassword(facultyId, currentPassword, newPassword) {
  const accounts = getFacultyAccounts();
  const idx = accounts.findIndex((f) => f.facultyId === facultyId);
  if (idx === -1) return { ok: false, error: "Faculty account not found." };
  if (accounts[idx].password !== currentPassword) {
    return { ok: false, error: "Current password is incorrect." };
  }
  if (!newPassword || newPassword.length < 8) {
    return { ok: false, error: "New password must be at least 8 characters long." };
  }
  accounts[idx] = { ...accounts[idx], password: newPassword };
  saveFacultyAccounts(accounts);
  return { ok: true };
}

export function updateFacultyProfile(facultyId, updates) {
  const accounts = getFacultyAccounts();
  const idx = accounts.findIndex((f) => f.facultyId === facultyId);
  if (idx === -1) return { ok: false, error: "Faculty account not found." };

  const allowedFields = ["name", "phone", "officeLocation", "qualification", "bio", "avatar"];
  const next = { ...accounts[idx] };
  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) {
      next[field] = updates[field];
    }
  });
  accounts[idx] = next;
  saveFacultyAccounts(accounts);
  return { ok: true, faculty: next };
}

// ============================================================================
// STUDENT & CLASS SCOPING (RBAC — ONLY ASSIGNED CLASSES & SECTIONS)
// ============================================================================

const SUPPLEMENTAL_STUDENT_NAMES = [
  "Aarav Chatterjee",
  "Riya Sen",
  "Subhojit Dey",
  "Anwesha Ghosh",
  "Soumyadip Paul",
  "Sayantani Roy",
  "Koustav Mondal",
  "Sreeparna Bose",
  "Debraj Bhattacharya",
  "Tiyasha Dasgupta",
  "Arnab Chakraborty",
  "Poulomi Saha",
  "Saptarshi Mitra",
  "Nandini Kar",
  "Ritwik Banerjee",
  "Shreyashi Dutta",
  "Indranil Mukherjee",
  "Moubani Halder",
  "Prantik Biswas",
  "Oindrila Sarkar",
  "Sagnik Majumdar",
  "Aditi Basu",
  "Tamalika Nandi",
  "Subhrajit Kundu",
];

const DEPT_FULL_NAMES = {
  CSE: "Computer Science & Engineering",
  ECE: "Electronics & Communication",
  EE: "Electrical Engineering",
  IT: "Information Technology",
  ME: "Mechanical Engineering",
  CE: "Civil Engineering",
  BCA: "Computer Applications",
  MCA: "Master of Computer Applications",
};

const YEAR_TO_ADMISSION = {
  "1st Year": "2025",
  "2nd Year": "2024",
  "3rd Year": "2023",
  "4th Year": "2022",
};

function normalizeStudentRecord(s) {
  const deptCode = s.deptCode || s.department || "CSE";
  const yearStr =
    s.yearStr ||
    (s.yearNum
      ? `${s.yearNum}${s.yearNum === 1 ? "st" : s.yearNum === 2 ? "nd" : s.yearNum === 3 ? "rd" : "th"} Year`
      : "3rd Year");
  const semester = s.semester || (s.semNum ? `Semester ${s.semNum}` : "Semester 5");
  return {
    ...s,
    rollNo: s.rollNo || s.roll,
    deptCode,
    yearStr,
    semester,
    section: s.section || "Section A",
    className: `${deptCode} - ${yearStr}`,
  };
}

export function getAllNormalizedStudents() {
  const extra = safeRead("trackademy_custom_students", []);
  const baseNormalized = [...STUDENTS_DATA, ...(Array.isArray(extra) ? extra : [])].map(
    normalizeStudentRecord
  );

  // Ensure every assigned faculty cohort (and core cohorts) has at least 20 students
  const targetCohorts = [
    { deptCode: "CSE", yearStr: "3rd Year", semester: "Semester 5", section: "Section A" },
    { deptCode: "CSE", yearStr: "2nd Year", semester: "Semester 3", section: "Section A" },
    { deptCode: "CSE", yearStr: "1st Year", semester: "Semester 2", section: "Section A" },
    { deptCode: "ECE", yearStr: "3rd Year", semester: "Semester 5", section: "Section A" },
    { deptCode: "ECE", yearStr: "3rd Year", semester: "Semester 6", section: "Section A" },
    { deptCode: "EE", yearStr: "3rd Year", semester: "Semester 6", section: "Section A" },
  ];

  const accounts = safeRead(KEYS.ACCOUNTS, DEFAULT_FACULTY_ACCOUNTS);
  if (Array.isArray(accounts)) {
    accounts.forEach((fac) => {
      (fac.assignments || []).forEach((asg) => {
        const deptCode = asg.department || "CSE";
        const yearStr = asg.yearStr || (asg.className?.split(" - ")[1] || "3rd Year");
        const semester = asg.semester || "Semester 5";
        const section = asg.section || "Section A";
        if (
          !targetCohorts.some(
            (c) =>
              c.deptCode === deptCode &&
              c.yearStr === yearStr &&
              c.semester === semester &&
              c.section === section
          )
        ) {
          targetCohorts.push({ deptCode, yearStr, semester, section });
        }
      });
    });
  }

  const supplemental = [];
  targetCohorts.forEach((cohort, cohortIdx) => {
    const existingCount = baseNormalized.filter(
      (s) =>
        s.deptCode === cohort.deptCode &&
        s.yearStr === cohort.yearStr &&
        s.semester === cohort.semester &&
        s.section === cohort.section
    ).length;

    const needed = Math.max(0, 20 - existingCount);
    const admYear = YEAR_TO_ADMISSION[cohort.yearStr] || "2024";
    const semDigits = cohort.semester.match(/\d+/)?.[0] || "5";
    const secTag = cohort.section.replace("Section ", "").trim() || "A";
    const program = cohort.deptCode === "BCA" ? "BCA" : cohort.deptCode === "MCA" ? "MCA" : "B.Tech";

    for (let i = 0; i < needed; i++) {
      const seqNum = existingCount + i + 1;
      const fullName =
        SUPPLEMENTAL_STUDENT_NAMES[(cohortIdx * 7 + i) % SUPPLEMENTAL_STUDENT_NAMES.length];
      const parts = fullName.split(" ");
      const initials = `${parts[0][0]}${parts[1]?.[0] || "S"}`.toUpperCase();
      const rollNo = `${cohort.deptCode}${admYear}${secTag}${String(seqNum).padStart(3, "0")}`;
      const emailSlug = `${parts[0].toLowerCase()}.${(parts[1] || "s").toLowerCase()}.${rollNo.toLowerCase()}`;
      const attRate = 76 + ((seqNum * 3 + cohortIdx) % 22);

      supplemental.push(
        normalizeStudentRecord({
          id: `stu-${cohort.deptCode.toLowerCase()}-s${semDigits}-${secTag.toLowerCase()}-${seqNum}`,
          initials,
          name: fullName,
          roll: rollNo,
          rollNo,
          email: `${emailSlug}@trackademy.edu`,
          phone: `+91 98${String(310 + cohortIdx).padStart(3, "0")} ${String(41000 + seqNum * 137).slice(0, 5)}`,
          dept: DEPT_FULL_NAMES[cohort.deptCode] || cohort.deptCode,
          deptCode: cohort.deptCode,
          program,
          year: cohort.yearStr.replace(" Year", ""),
          yearNum: Number(cohort.yearStr[0]) || 3,
          yearStr: cohort.yearStr,
          semester: cohort.semester,
          semNum: Number(semDigits) || 5,
          section: cohort.section,
          mentor: "Dr. Anirban Mukherjee",
          status: "Active",
          attendanceRate: attRate,
          percentage: attRate,
        })
      );
    }
  });

  return [...baseNormalized, ...supplemental];
}

export function getAssignedClassesForFaculty(faculty) {
  if (!faculty || !Array.isArray(faculty.assignments)) return [];
  const map = new Map();
  faculty.assignments.forEach((asg) => {
    const key = `${asg.department}|${asg.yearStr || asg.className}|${asg.semester}|${asg.section}`;
    if (!map.has(key)) {
      map.set(key, {
        key,
        className: asg.className || `${asg.department} - ${asg.yearStr}`,
        department: asg.department,
        yearStr: asg.yearStr || (asg.className?.split(" - ")[1] || "3rd Year"),
        academicYear: asg.academicYear,
        semester: asg.semester,
        section: asg.section,
        subjects: [],
      });
    }
    map.get(key).subjects.push({
      code: asg.subjectCode,
      name: asg.subjectName,
      credits: asg.credits,
    });
  });
  return Array.from(map.values());
}

export function isFacultyAssignedTo(faculty, { subjectCode, className, section, semester }) {
  if (!faculty || faculty.status !== "Active") return false;
  return (faculty.assignments || []).some(
    (a) =>
      (!subjectCode || a.subjectCode === subjectCode) &&
      (!className || a.className === className) &&
      (!section || a.section === section) &&
      (!semester || a.semester === semester)
  );
}

export function getStudentsForAssignment(faculty, { department, yearStr, className, semester, section }) {
  if (!faculty || faculty.status !== "Active") return [];
  const allowedClasses = getAssignedClassesForFaculty(faculty);
  const allStudents = getAllNormalizedStudents();

  return allStudents.filter((stu) => {
    const matchesAllowed = allowedClasses.some(
      (c) =>
        stu.deptCode === c.department &&
        stu.yearStr === c.yearStr &&
        stu.semester === c.semester &&
        stu.section === c.section
    );
    if (!matchesAllowed) return false;

    if (department && stu.deptCode !== department) return false;
    if (yearStr && stu.yearStr !== yearStr) return false;
    if (className && stu.className !== className) return false;
    if (semester && stu.semester !== semester) return false;
    if (section && stu.section !== section) return false;
    return true;
  });
}

export function getStudentsForFaculty(faculty) {
  return getStudentsForAssignment(faculty, {});
}

// ============================================================================
// ATTENDANCE PERSISTENCE & MONITORING
// ============================================================================

export function getAllAttendanceRecords() {
  const existing = safeRead(KEYS.ATTENDANCE, null);
  if (Array.isArray(existing)) return existing;
  safeWrite(KEYS.ATTENDANCE, DEFAULT_ATTENDANCE_RECORDS);
  return DEFAULT_ATTENDANCE_RECORDS;
}

export function getFacultyAttendanceRecords(facultyId) {
  return getAllAttendanceRecords()
    .filter((rec) => rec.facultyId === facultyId)
    .sort((a, b) => b.date.localeCompare(a.date) || b.submittedAt.localeCompare(a.submittedAt));
}

export function findDuplicateAttendance({ subjectCode, className, section, date }) {
  return (
    getAllAttendanceRecords().find(
      (r) =>
        r.subjectCode === subjectCode &&
        r.className === className &&
        r.section === section &&
        r.date === date
    ) || null
  );
}

export function submitFacultyAttendance(faculty, payload) {
  if (!faculty || faculty.status !== "Active") {
    return { ok: false, error: "Unauthorized: Active faculty account required." };
  }

  const { academicYear, semester, subjectCode, subjectName, department, className, section, date, records } = payload;

  if (!academicYear || !semester || !subjectCode || !className || !section || !date) {
    return { ok: false, error: "All attendance selection fields are required." };
  }

  const hasAccess = isFacultyAssignedTo(faculty, { subjectCode, className, section, semester });
  if (!hasAccess) {
    return { ok: false, error: "Access Denied: You are not assigned to this subject, class, or section." };
  }

  if (!Array.isArray(records) || records.length === 0) {
    return { ok: false, error: "No students found for this section to record attendance." };
  }

  const existing = findDuplicateAttendance({ subjectCode, className, section, date });
  if (existing) {
    return {
      ok: false,
      isDuplicate: true,
      existingRecord: existing,
      error: `Attendance for ${subjectCode} (${className} - ${section}) on ${date} has already been submitted.`,
    };
  }

  const totalStudents = records.length;
  const presentCount = records.filter((r) => r.status === "Present").length;
  const absentCount = totalStudents - presentCount;
  const percentage = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0;

  const newRecord = {
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    facultyId: faculty.facultyId,
    facultyName: faculty.name,
    academicYear,
    semester,
    subjectCode,
    subjectName,
    department,
    className,
    section,
    date,
    submittedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    totalStudents,
    presentCount,
    absentCount,
    percentage,
    records,
  };

  const all = getAllAttendanceRecords();
  safeWrite(KEYS.ATTENDANCE, [newRecord, ...all]);
  return { ok: true, record: newRecord };
}

export function submitBulkFacultyAttendance(faculty, sessions = []) {
  if (!faculty || faculty.status !== "Active") {
    return { ok: false, error: "Unauthorized: Active faculty account required." };
  }
  if (!Array.isArray(sessions) || sessions.length === 0) {
    return { ok: false, error: "No valid attendance sessions provided for bulk upload." };
  }

  const all = [...getAllAttendanceRecords()];
  const created = [];
  const skippedDuplicates = [];
  const errors = [];

  sessions.forEach((session, idx) => {
    const {
      academicYear,
      semester,
      subjectCode,
      subjectName,
      department,
      className,
      section,
      date,
      records,
    } = session;

    if (!academicYear || !semester || !subjectCode || !className || !section || !date) {
      errors.push(`Session #${idx + 1}: missing required fields.`);
      return;
    }
    if (!isFacultyAssignedTo(faculty, { subjectCode, className, section, semester })) {
      errors.push(`${subjectCode} (${className} - ${section}): not assigned to your account.`);
      return;
    }
    if (!Array.isArray(records) || records.length === 0) {
      errors.push(`${date}: no students found.`);
      return;
    }

    const dup = all.some(
      (r) =>
        r.subjectCode === subjectCode &&
        r.className === className &&
        r.section === section &&
        r.date === date
    );
    if (dup) {
      skippedDuplicates.push(date);
      return;
    }

    const totalStudents = records.length;
    const presentCount = records.filter((r) => r.status === "Present").length;
    const absentCount = totalStudents - presentCount;
    const percentage = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0;

    const newRecord = {
      id: `att-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      facultyId: faculty.facultyId,
      facultyName: faculty.name,
      academicYear,
      semester,
      subjectCode,
      subjectName,
      department,
      className,
      section,
      date,
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      totalStudents,
      presentCount,
      absentCount,
      percentage,
      records,
    };

    all.unshift(newRecord);
    created.push(newRecord);
  });

  if (created.length === 0) {
    if (skippedDuplicates.length > 0 && errors.length === 0) {
      return {
        ok: false,
        error: `All ${skippedDuplicates.length} selected date(s) already have recorded attendance (${skippedDuplicates.join(", ")}).`,
      };
    }
    return { ok: false, error: errors[0] || "Failed to save bulk attendance." };
  }

  safeWrite(KEYS.ATTENDANCE, all);
  return {
    ok: true,
    createdCount: created.length,
    created,
    skippedDuplicates,
    errors,
  };
}

export function updateFacultyAttendance(faculty, recordId, updatedRecords) {
  if (!faculty || faculty.status !== "Active") {
    return { ok: false, error: "Unauthorized: Active faculty account required." };
  }
  if (!faculty.canEditAttendance) {
    return {
      ok: false,
      error: "Permission Denied: Administrator has disabled attendance editing for your account.",
    };
  }

  const all = getAllAttendanceRecords();
  const idx = all.findIndex((r) => r.id === recordId);
  if (idx === -1) return { ok: false, error: "Attendance record not found." };
  if (all[idx].facultyId !== faculty.facultyId) {
    return { ok: false, error: "Access Denied: You can only edit attendance submitted by you." };
  }

  const totalStudents = updatedRecords.length;
  const presentCount = updatedRecords.filter((r) => r.status === "Present").length;
  const absentCount = totalStudents - presentCount;
  const percentage = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0;

  all[idx] = {
    ...all[idx],
    records: updatedRecords,
    totalStudents,
    presentCount,
    absentCount,
    percentage,
    updatedAt: new Date().toISOString(),
  };
  safeWrite(KEYS.ATTENDANCE, all);
  return { ok: true, record: all[idx] };
}

export function getStudentAttendanceSummaryForFaculty(facultyId, studentId) {
  const records = getFacultyAttendanceRecords(facultyId);
  let attended = 0;
  let total = 0;
  const bySubject = {};

  records.forEach((session) => {
    const match = session.records.find((r) => r.studentId === studentId);
    if (match) {
      total += 1;
      if (match.status === "Present") attended += 1;
      if (!bySubject[session.subjectCode]) {
        bySubject[session.subjectCode] = {
          subjectCode: session.subjectCode,
          subjectName: session.subjectName,
          attended: 0,
          total: 0,
        };
      }
      bySubject[session.subjectCode].total += 1;
      if (match.status === "Present") bySubject[session.subjectCode].attended += 1;
    }
  });

  const percentage = total > 0 ? Math.round((attended / total) * 100) : null;
  return {
    attended,
    total,
    percentage,
    subjects: Object.values(bySubject).map((s) => ({
      ...s,
      percentage: s.total > 0 ? Math.round((s.attended / s.total) * 100) : 0,
    })),
  };
}

// ============================================================================
// ADMIN INTEGRATION HELPERS
// ============================================================================

export function createFacultyAccount(form) {
  const accounts = getFacultyAccounts();
  const cleanId = String(form.facultyId || "").trim().toUpperCase();
  const cleanEmail = String(form.email || "").trim().toLowerCase();

  if (!form.name?.trim() || !cleanId || !cleanEmail || !form.password?.trim()) {
    return { ok: false, error: "Name, Faculty ID, Email, and Password are required." };
  }
  if (accounts.some((f) => f.facultyId.toUpperCase() === cleanId)) {
    return { ok: false, error: `Faculty ID "${cleanId}" already exists.` };
  }
  if (accounts.some((f) => f.email.toLowerCase() === cleanEmail)) {
    return { ok: false, error: `Email "${cleanEmail}" is already registered.` };
  }

  const newFaculty = {
    id: `fac-${Date.now()}`,
    facultyId: cleanId,
    name: form.name.trim(),
    email: cleanEmail,
    password: form.password.trim(),
    department: form.department || "CSE",
    designation: form.designation || "Assistant Professor",
    phone: form.phone?.trim() || "+91 98300 00000",
    qualification: form.qualification?.trim() || "M.Tech / Ph.D.",
    experience: form.experience?.trim() || "1+ Year",
    officeLocation: form.officeLocation?.trim() || "Academic Block",
    avatar:
      form.avatar ||
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80",
    bio: form.bio?.trim() || "Faculty member at Trackademy Academic Institution.",
    status: "Active",
    canEditAttendance: Boolean(form.canEditAttendance ?? true),
    createdAt: new Date().toISOString(),
    assignments: Array.isArray(form.assignments) ? form.assignments : [],
  };

  saveFacultyAccounts([newFaculty, ...accounts]);
  return { ok: true, faculty: newFaculty };
}

export function toggleFacultyStatus(facultyId) {
  const accounts = getFacultyAccounts();
  const idx = accounts.findIndex((f) => f.facultyId === facultyId);
  if (idx === -1) return { ok: false, error: "Faculty not found." };
  const nextStatus = accounts[idx].status === "Active" ? "Inactive" : "Active";
  accounts[idx] = { ...accounts[idx], status: nextStatus };
  saveFacultyAccounts(accounts);
  return { ok: true, faculty: accounts[idx] };
}

export function toggleFacultyAttendanceEditPermission(facultyId) {
  const accounts = getFacultyAccounts();
  const idx = accounts.findIndex((f) => f.facultyId === facultyId);
  if (idx === -1) return { ok: false, error: "Faculty not found." };
  accounts[idx] = {
    ...accounts[idx],
    canEditAttendance: !accounts[idx].canEditAttendance,
  };
  saveFacultyAccounts(accounts);
  return { ok: true, faculty: accounts[idx] };
}

export function addAssignmentToFaculty(facultyId, assignment) {
  const accounts = getFacultyAccounts();
  const idx = accounts.findIndex((f) => f.facultyId === facultyId);
  if (idx === -1) return { ok: false, error: "Faculty not found." };

  const { subjectCode, subjectName, department, academicYear, yearStr, semester, section, credits } = assignment;
  if (!subjectCode || !subjectName || !department || !academicYear || !yearStr || !semester || !section) {
    return { ok: false, error: "All assignment fields are required." };
  }

  const className = `${department} - ${yearStr}`;
  const current = accounts[idx].assignments || [];
  const dup = current.some(
    (a) =>
      a.subjectCode === subjectCode &&
      a.academicYear === academicYear &&
      a.semester === semester &&
      a.className === className &&
      a.section === section
  );
  if (dup) {
    return { ok: false, error: "This exact subject, class, semester, and section is already assigned." };
  }

  const newAsg = {
    id: `asg-${Date.now()}`,
    subjectCode: subjectCode.trim().toUpperCase(),
    subjectName: subjectName.trim(),
    department,
    academicYear,
    yearStr,
    semester,
    className,
    section,
    credits: Number(credits) || 4,
    assignedAt: new Date().toISOString().slice(0, 10),
  };

  accounts[idx] = { ...accounts[idx], assignments: [newAsg, ...current] };
  saveFacultyAccounts(accounts);
  return { ok: true, faculty: accounts[idx] };
}

export function removeAssignmentFromFaculty(facultyId, assignmentId) {
  const accounts = getFacultyAccounts();
  const idx = accounts.findIndex((f) => f.facultyId === facultyId);
  if (idx === -1) return { ok: false, error: "Faculty not found." };

  accounts[idx] = {
    ...accounts[idx],
    assignments: (accounts[idx].assignments || []).filter((a) => a.id !== assignmentId),
  };
  saveFacultyAccounts(accounts);
  return { ok: true, faculty: accounts[idx] };
}
