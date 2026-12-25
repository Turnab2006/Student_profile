import { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import FacultySidebar from "../../components/faculty/FacultySidebar";
import FacultyNavbar from "../../components/faculty/FacultyNavbar";
import FacultyDashboardHome from "./FacultyDashboardHome";
import FacultyProfile from "./FacultyProfile";
import FacultySubjects from "./FacultySubjects";
import FacultyClasses from "./FacultyClasses";
import FacultyStudents from "./FacultyStudents";
import FacultyTakeAttendance from "./FacultyTakeAttendance";
import FacultyAttendanceHistory from "./FacultyAttendanceHistory";
import FacultyAttendanceReports from "./FacultyAttendanceReports";
import FacultySettings from "./FacultySettings";
import MentorSupport from "../mentor/MentorSupport";
import {
  getCurrentFacultySession,
  clearFacultySession,
  getAssignedClassesForFaculty,
  getStudentsForFaculty,
  getFacultyAttendanceRecords,
  getFacultyById,
} from "../../data/facultyStore";

const TAB_PATH_MAP = {
  dashboard: "/faculty/dashboard",
  profile: "/faculty/profile",
  subjects: "/faculty/subjects",
  classes: "/faculty/classes",
  students: "/faculty/students",
  "take-attendance": "/faculty/take-attendance",
  "attendance-history": "/faculty/attendance-history",
  "attendance-reports": "/faculty/attendance-reports",
  settings: "/faculty/settings",
  support: "/faculty/support",
};

function getTabFromPath(path) {
  if (path.includes("/faculty/profile")) return "profile";
  if (path.includes("/faculty/subjects")) return "subjects";
  if (path.includes("/faculty/classes")) return "classes";
  if (path.includes("/faculty/students")) return "students";
  if (path.includes("/faculty/take-attendance")) return "take-attendance";
  if (path.includes("/faculty/attendance-history")) return "attendance-history";
  if (path.includes("/faculty/attendance-reports")) return "attendance-reports";
  if (path.includes("/faculty/settings") || path.includes("/faculty/change-password")) return "settings";
  if (path.includes("/faculty/support")) return "support";
  return "dashboard";
}

export default function FacultyPortal({ onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [faculty, setFaculty] = useState(() => getCurrentFacultySession());
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [attendanceVersion, setAttendanceVersion] = useState(0);
  const [preselectedAssignment, setPreselectedAssignment] = useState(null);
  const [preselectedRecord, setPreselectedRecord] = useState(null);
  const [studentInitialFilter, setStudentInitialFilter] = useState(null);
  const [openDigitalIdOnProfile, setOpenDigitalIdOnProfile] = useState(false);

  const activeTab = getTabFromPath(location.pathname);

  // Enforce Faculty authentication & Active status on mount and store updates
  useEffect(() => {
    const syncState = () => {
      const sessionFaculty = getCurrentFacultySession();
      if (!sessionFaculty) {
        navigate("/login?role=faculty", { replace: true });
        return;
      }
      setFaculty(getFacultyById(sessionFaculty.facultyId));
      setAttendanceVersion((v) => v + 1);
    };

    syncState();
    window.addEventListener("trackademy-faculty-sync", syncState);
    return () => window.removeEventListener("trackademy-faculty-sync", syncState);
  }, [navigate]);

  const assignedClasses = useMemo(
    () => (faculty ? getAssignedClassesForFaculty(faculty) : []),
    [faculty]
  );

  const assignedStudents = useMemo(
    () => (faculty ? getStudentsForFaculty(faculty) : []),
    [faculty]
  );

  const attendanceRecords = useMemo(() => {
    void attendanceVersion;
    return faculty ? getFacultyAttendanceRecords(faculty.facultyId) : [];
  }, [faculty, attendanceVersion]);

  const handleSelectTab = (tab, payload = null) => {
    if (tab === "logout") {
      handleLogout();
      return;
    }
    if (tab === "take-attendance") {
      setPreselectedAssignment(payload && payload.subjectCode ? payload : null);
      setPreselectedRecord(null);
    } else if (tab === "students") {
      setStudentInitialFilter(payload || null);
    } else if (tab === "profile") {
      setOpenDigitalIdOnProfile(Boolean(payload?.openDigitalId));
    }
    setMobileSidebarOpen(false);
    navigate(TAB_PATH_MAP[tab] || "/faculty/dashboard");
  };

  const handleEditAttendanceRecord = (record) => {
    setPreselectedRecord(record);
    setPreselectedAssignment(null);
    navigate("/faculty/take-attendance");
  };

  const handleLogout = () => {
    clearFacultySession();
    if (onLogout) {
      onLogout();
    } else {
      navigate("/login?role=faculty", { replace: true });
    }
  };

  if (!faculty) {
    return null;
  }

  return (
    <div className="relative flex h-full w-full bg-[#EEF2F6] overflow-hidden min-h-screen font-['Roboto',sans-serif]">
      {mobileSidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden cursor-pointer"
        />
      )}

      <FacultySidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onLogout={handleLogout}
        open={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen overflow-hidden lg:ml-[250px]">
        <FacultyNavbar
          activeTab={activeTab}
          faculty={faculty}
          recentRecords={attendanceRecords}
          onSelectTab={handleSelectTab}
          onLogout={handleLogout}
          onOpenSidebar={() => setMobileSidebarOpen(true)}
        />

        <div className="flex-1 overflow-y-auto">
          {activeTab === "dashboard" && (
            <FacultyDashboardHome
              faculty={faculty}
              assignedClasses={assignedClasses}
              assignedStudents={assignedStudents}
              attendanceRecords={attendanceRecords}
              onNavigate={handleSelectTab}
            />
          )}
          {activeTab === "profile" && (
            <FacultyProfile
              key={openDigitalIdOnProfile ? "id-open" : "profile"}
              faculty={faculty}
              assignedClasses={assignedClasses}
              initialShowDigitalId={openDigitalIdOnProfile}
              onFacultyUpdated={(updated) => setFaculty(updated)}
            />
          )}
          {activeTab === "subjects" && (
            <FacultySubjects faculty={faculty} onNavigate={handleSelectTab} />
          )}
          {activeTab === "classes" && (
            <FacultyClasses
              faculty={faculty}
              assignedClasses={assignedClasses}
              onNavigate={handleSelectTab}
            />
          )}
          {activeTab === "students" && (
            <FacultyStudents
              faculty={faculty}
              assignedStudents={assignedStudents}
              initialFilter={studentInitialFilter}
            />
          )}
          {activeTab === "take-attendance" && (
            <FacultyTakeAttendance
              key={preselectedRecord?.id || preselectedAssignment?.id || "default"}
              faculty={faculty}
              preselectedAssignment={preselectedAssignment}
              preselectedRecord={preselectedRecord}
              onAttendanceSaved={() => {
                setPreselectedRecord(null);
                setAttendanceVersion((v) => v + 1);
              }}
            />
          )}
          {activeTab === "attendance-history" && (
            <FacultyAttendanceHistory
              faculty={faculty}
              attendanceRecords={attendanceRecords}
              onEditRecord={handleEditAttendanceRecord}
            />
          )}
          {activeTab === "attendance-reports" && (
            <FacultyAttendanceReports
              faculty={faculty}
              attendanceRecords={attendanceRecords}
              assignedStudents={assignedStudents}
            />
          )}
          {activeTab === "settings" && (
            <FacultySettings
              faculty={faculty}
              initialTab={location.pathname.includes("/faculty/change-password") ? "security" : "profile"}
              onFacultyUpdated={(updated) => setFaculty(updated)}
            />
          )}
          {activeTab === "support" && (
            <MentorSupport onNavigate={handleSelectTab} />
          )}
        </div>
      </div>
    </div>
  );
}
