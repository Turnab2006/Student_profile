import {
  LayoutGrid,
  User,
  BookOpen,
  Layers,
  Users,
  ClipboardCheck,
  History,
  BarChart3,
  Settings,
  LogOut,
  X,
} from "lucide-react";

function SystemSupportHeadsetIcon({ size = 20, strokeWidth = 2, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3 11a9 9 0 0 1 18 0v5" />
      <rect x="2" y="12" width="4" height="6" rx="2" />
      <rect x="18" y="12" width="4" height="6" rx="2" />
      <path d="M18 16a5 5 0 0 1-5 5h-2" />
    </svg>
  );
}

const menuGroups = [
  {
    title: "MAIN",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
      { id: "profile", label: "My Profile", icon: User },
    ],
  },
  {
    title: "ACADEMICS",
    items: [
      { id: "subjects", label: "My Subjects", icon: BookOpen },
      { id: "classes", label: "My Classes", icon: Layers },
      { id: "students", label: "My Students", icon: Users },
    ],
  },
  {
    title: "ATTENDANCE",
    items: [
      { id: "take-attendance", label: "Take Attendance", icon: ClipboardCheck },
      { id: "attendance-history", label: "Attendance History", icon: History },
      { id: "attendance-reports", label: "Attendance Reports", icon: BarChart3 },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { id: "settings", label: "Settings", icon: Settings },
      { id: "support", label: "System Support", icon: SystemSupportHeadsetIcon },
    ],
  },
];

export default function FacultySidebar({
  activeTab = "dashboard",
  onSelectTab,
  onLogout,
  open = false,
  onClose,
}) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-[250px] shrink-0 flex-col overflow-hidden border-r border-gray-100 bg-white font-['Roboto',sans-serif] shadow-xl transition-transform duration-300 ease-in-out lg:w-[250px] lg:translate-x-0 lg:shadow-none select-none ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Brand Logo Header */}
      <div className="h-[65px] flex items-center justify-between border-b border-gray-100 px-6 shrink-0 bg-white">
        <div
          className="flex items-center gap-2 cursor-pointer select-none transition-all duration-200 hover:opacity-90 active:scale-[0.98]"
          onClick={() => {
            onSelectTab?.("dashboard");
            onClose?.();
          }}
        >
          <img
            src="/logo.svg"
            alt="Trackademy"
            className="h-7 w-auto max-w-[140px] object-contain"
          />
          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-[#f0eaff] text-[#7656f4] border border-purple-200/70">
            Faculty
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 lg:hidden cursor-pointer transition-all duration-150 active:scale-95"
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>

      {/* Nav List matching Mentor and Admin sidebars */}
      <nav className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3.5">
        {menuGroups.map((group) => (
          <div key={group.title}>
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-3 mb-1.5 font-roboto select-none">
              {group.title}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab?.(item.id);
                      onClose?.();
                    }}
                    className={`relative w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm transition-all duration-200 cursor-pointer group ${
                      isActive
                        ? "bg-[#f0eaff] text-[#7656f4] font-semibold shadow-xs"
                        : "text-[#5A6A80] hover:bg-gray-50 hover:text-gray-900 hover:translate-x-1 font-medium"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 bg-[#7656f4] rounded-r-full" />
                    )}
                    <Icon
                      size={18}
                      className={`shrink-0 transition-transform duration-200 ${
                        isActive
                          ? "text-[#7656f4] scale-105"
                          : "text-[#5A6A80] group-hover:text-gray-900 group-hover:scale-110"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Logout Button */}
      <div className="p-3.5 border-t border-gray-100 shrink-0 bg-white">
        <button
          type="button"
          onClick={() => {
            onLogout?.();
            onClose?.();
          }}
          className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl text-sm font-semibold text-[#FF4D4F] bg-[#FFF0F0] hover:bg-[#FEECEB] hover:shadow-xs active:scale-[0.98] transition-all duration-200 cursor-pointer group"
        >
          <LogOut
            size={18}
            className="shrink-0 stroke-[2.2] transition-transform duration-200 group-hover:-translate-x-0.5"
          />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
