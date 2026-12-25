import {
  LayoutGrid,
  User,
  FileText,
  ClipboardList,
  CalendarCheck,
  Star,
  MessageSquare,
  CalendarDays,
  Megaphone,
  Settings,
  Headphones,
  LogOut,
  X
} from "lucide-react";

const navSections = [
  {
    label: "MAIN",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
      { id: "profile", label: "Profile", icon: User },
    ],
  },
  {
    label: "ACADEMICS",
    items: [
      { id: "subjects", label: "Subjects", icon: FileText },
      { id: "results", label: "Results", icon: ClipboardList },
      { id: "attendances", label: "Attendances", icon: CalendarCheck },
      { id: "credit-points", label: "Credit Points", icon: Star },
    ],
  },
  {
    label: "COMMUNICATION",
    items: [
      { id: "message", label: "Message", icon: MessageSquare },
      { id: "activities", label: "Activities", icon: CalendarDays },
      { id: "notices", label: "Notices", icon: Megaphone },
    ],
  },
  {
    label: "SYSTEM",
    items: [
      { id: "settings", label: "Settings", icon: Settings },
      { id: "support", label: "Support Center", icon: Headphones },
    ],
  },
];

export default function StudentSidebar({
  activePage = "dashboard",
  onNavigate,
  open = false,
  onClose,
  onLogout,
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
            if (onNavigate) onNavigate("dashboard");
            if (onClose) onClose();
          }}
        >
          <img
            src="/logo.svg"
            alt="Trackademy"
            className="h-7 w-auto max-w-[140px] object-contain"
          />
          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-[#E7EFFE] text-[#2384FD] border border-blue-200/70">
            Student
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

      {/* Nav List with proportional spacing matching UI reference */}
      <nav className="flex-1 overflow-hidden px-3.5 py-3.5 space-y-4">
        {navSections.map((section) => (
          <div key={section.label}>
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-3 mb-1.5 font-roboto select-none">
              {section.label}
            </p>
            <div className="space-y-1">
              {section.items.map(({ id, label, icon: Icon }) => {
                const isActive = activePage === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      onNavigate?.(id);
                      onClose?.();
                    }}
                    className={`relative w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm transition-all duration-200 cursor-pointer group ${
                      isActive
                        ? "bg-[#E7EFFE] text-[#2384FD] font-semibold shadow-xs"
                        : "text-[#5A6A80] hover:bg-gray-50 hover:text-gray-900 hover:translate-x-1 font-medium"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 bg-[#2384FD] rounded-r-full" />
                    )}
                    <Icon
                      size={18}
                      className={`shrink-0 transition-transform duration-200 ${
                        isActive
                          ? "text-[#2384FD] scale-105"
                          : "text-[#5A6A80] group-hover:text-gray-900 group-hover:scale-110"
                      }`}
                    />
                    <span className="truncate">{label}</span>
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
            if (onLogout) onLogout();
            else onNavigate?.("logout");
          }}
          className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl text-sm font-semibold text-[#FF4D4F] bg-[#FFF0F0] hover:bg-[#FEECEB] hover:shadow-xs active:scale-[0.98] transition-all duration-200 cursor-pointer group"
        >
          <LogOut size={18} className="shrink-0 stroke-[2.2] transition-transform duration-200 group-hover:-translate-x-0.5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
