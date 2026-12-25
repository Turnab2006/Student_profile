import { useState, useRef, useEffect } from "react";
import {
  Menu,
  Bell,
  HelpCircle,
  ChevronDown,
  Settings,
  LogOut,
  User,
  ShieldCheck,
  Clock,
} from "lucide-react";

export default function FacultyNavbar({
  activeTab = "dashboard",
  faculty,
  recentRecords = [],
  onSelectTab,
  onLogout,
  onOpenSidebar,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(() =>
    recentRecords.length > 0 ? Math.min(3, recentRecords.length) : 1
  );
  const containerRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setProfileOpen(false);
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const rawName = faculty?.name || "Faculty Member";
  const displayFirstName =
    rawName
      .split(" ")
      .find((w) => !["dr.", "prof.", "mr.", "ms."].includes(w.toLowerCase())) ||
    rawName.split(" ")[0];

  const initials =
    rawName
      .split(" ")
      .filter((w) => !["dr.", "prof.", "mr.", "ms."].includes(w.toLowerCase()))
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "FC";

  const PAGE_META = {
    dashboard: {
      title: "Dashboard",
      subtitle: `Welcome back, ${displayFirstName}! Here's what's happening today.`,
    },
    profile: {
      title: "My Profile",
      subtitle: "View your faculty credentials, digital ID card, and update contact details.",
    },
    subjects: {
      title: "My Subjects",
      subtitle: "Courses officially assigned to you by the Administrator.",
    },
    classes: {
      title: "My Classes",
      subtitle: "Assigned academic classes and sections under your teaching schedule.",
    },
    students: {
      title: "My Students",
      subtitle: "Students enrolled in your assigned classes and sections.",
    },
    "take-attendance": {
      title: "Take Attendance",
      subtitle: "Record daily classroom attendance by Academic Year, Semester, Subject, Class & Section.",
    },
    "attendance-history": {
      title: "Attendance History",
      subtitle: "Inspect, filter, export PDFs, or edit previously submitted attendance sessions.",
    },
    "attendance-reports": {
      title: "Attendance Reports",
      subtitle: "Subject-wise, student-wise, and monthly attendance analytics with PDF export.",
    },
    settings: {
      title: "Settings",
      subtitle: "Manage portal preferences, profile details, and password security.",
    },
    support: {
      title: "Support Center",
      subtitle: "Help desk and technical assistance for faculty members.",
    },
  };

  const meta = PAGE_META[activeTab] || PAGE_META.dashboard;

  const navigateTo = (tab) => {
    setProfileOpen(false);
    setNotifOpen(false);
    onSelectTab?.(tab);
  };

  return (
    <header
      ref={containerRef}
      className="sticky top-0 z-30 h-[56px] sm:h-[65px] bg-white border-b border-gray-100 px-2.5 sm:px-6 flex items-center justify-between shrink-0 shadow-2xs w-full font-['Roboto',sans-serif]"
    >
      {/* Left side: Mobile menu button + Title & Subtitle matching Mentor header */}
      <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 pr-1">
        {onOpenSidebar && (
          <button
            type="button"
            onClick={onOpenSidebar}
            className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-gray-100/80 hover:bg-gray-200 active:scale-95 flex items-center justify-center text-gray-700 lg:hidden cursor-pointer transition-all shrink-0"
            aria-label="Open sidebar"
          >
            <Menu size={19} />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="text-base sm:text-xl font-bold text-gray-800 tracking-tight truncate">
            {meta.title}
          </h1>
          <p className="text-xs text-gray-400 mt-0.5 truncate hidden sm:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* Right side: Bell + Help Circle + Divider + User Profile */}
      <div className="flex items-center gap-1 sm:gap-3.5 relative select-none shrink-0">
        {/* Notification Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors cursor-pointer focus:outline-none"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell size={18} className="stroke-[1.8]" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] sm:h-[18px] sm:min-w-[18px] items-center justify-center rounded-full bg-[#FF4D4F] px-1 text-[9px] sm:text-[10px] font-bold text-white shadow-sm ring-1.5 sm:ring-2 ring-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-[calc(100vw-24px)] max-w-xs sm:w-80 rounded-2xl border border-gray-100 bg-white p-3 shadow-2xl z-50">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2.5 px-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-gray-800">Notifications</h4>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-600">
                      {unreadCount} New
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setUnreadCount(0)}
                  className="text-[11px] font-semibold text-emerald-600 hover:underline cursor-pointer"
                >
                  Mark all read
                </button>
              </div>

              <div className="py-2 space-y-2 max-h-72 overflow-y-auto">
                <div className="flex items-start gap-3 p-2 rounded-xl bg-[#f8f6ff] border border-purple-100">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-[#7656f4]">
                    <ShieldCheck size={15} />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-xs font-bold text-gray-800 leading-tight">
                      Admin Permission Status
                    </p>
                    <p className="text-[11px] text-gray-500 leading-tight mt-0.5">
                      {faculty?.canEditAttendance
                        ? "Attendance editing is permitted by Administrator."
                        : "Attendance editing is currently locked by Administrator."}
                    </p>
                  </div>
                </div>

                {recentRecords.slice(0, 3).map((rec) => (
                  <div
                    key={rec.id}
                    onClick={() => navigateTo("attendance-history")}
                    className="flex items-start gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                      <Clock size={15} />
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="text-xs font-bold text-gray-800 leading-tight truncate">
                        {rec.subjectCode} • {rec.className} ({rec.section})
                      </p>
                      <p className="text-[11px] text-gray-500 leading-tight mt-0.5">
                        {rec.presentCount}/{rec.totalStudents} Present ({rec.percentage}%)
                      </p>
                      <p className="text-[10px] text-gray-400 font-medium mt-1">{rec.date}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-2 text-center">
                <button
                  type="button"
                  onClick={() => navigateTo("attendance-history")}
                  className="w-full py-1.5 text-xs font-semibold text-[#7656f4] hover:bg-purple-50 rounded-xl transition-colors cursor-pointer"
                >
                  View Attendance History
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Help Circle Button */}
        <button
          type="button"
          onClick={() => navigateTo("support")}
          className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors cursor-pointer focus:outline-none"
          title="Support Center"
          aria-label="Support Center"
        >
          <HelpCircle size={18} className="stroke-[1.8]" />
        </button>

        {/* Divider */}
        <div className="hidden sm:block h-5 w-[1px] bg-gray-200" />

        {/* User Profile Block matching MentorNavbar styling */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-1.5 sm:gap-3 p-0.5 sm:p-1 rounded-xl hover:bg-gray-100/70 transition-all cursor-pointer focus:outline-none group"
            aria-expanded={profileOpen}
          >
            {/* Avatar with purple ring + green online dot */}
            <div className="relative">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden bg-gradient-to-br from-purple-100 to-indigo-100 flex items-center justify-center border border-gray-200 shadow-xs ring-2 ring-purple-500/20">
                {faculty?.avatar ? (
                  <img
                    src={faculty.avatar}
                    alt={faculty.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = "none";
                      if (e.target.nextSibling) e.target.nextSibling.style.display = "flex";
                    }}
                  />
                ) : null}
                <span
                  className={`${
                    faculty?.avatar ? "hidden " : ""
                  }w-full h-full flex items-center justify-center text-xs font-bold text-[#7656f4]`}
                >
                  {initials}
                </span>
              </div>
              <span className="absolute bottom-0 right-0 h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>

            {/* Name & Designation Text */}
            <div className="text-left leading-tight hidden sm:block">
              <p className="text-sm font-semibold text-gray-900 group-hover:text-[#7656f4] transition-colors">
                {faculty?.name}
              </p>
              <p className="text-xs text-gray-500 font-medium">
                {faculty?.designation || `${faculty?.facultyId} • ${faculty?.department}`}
              </p>
            </div>

            <ChevronDown
              size={14}
              className={`text-gray-500 transition-transform duration-200 ${
                profileOpen ? "rotate-180 text-[#7656f4]" : "group-hover:text-gray-700"
              }`}
            />
          </button>

          {/* Profile Dropdown Menu */}
          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-48 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl z-50">
              <div className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => navigateTo("profile")}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-purple-50 hover:text-[#7656f4] rounded-xl transition-colors cursor-pointer"
                >
                  <User size={15} className="text-gray-400" />
                  <span>My Profile</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo("settings")}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-purple-50 hover:text-[#7656f4] rounded-xl transition-colors cursor-pointer"
                >
                  <Settings size={15} className="text-gray-400" />
                  <span>Settings</span>
                </button>

                <div className="h-[1px] bg-slate-100 my-1" />

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout?.();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                >
                  <LogOut size={15} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
