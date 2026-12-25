import { useState, useRef, useEffect } from "react";
import JsBarcode from "jsbarcode";
import {
  User,
  Phone,
  Mail,
  CalendarDays,
  CheckCircle2,
  MapPin,
  BookOpen,
  ShieldCheck,
  Shield,
  ArrowLeft,
  RotateCw,
  Download,
  Share2,
  Home,
  Headphones,
  FlaskConical,
  ClipboardList,
  Utensils,
  Trophy,
  Building,
} from "lucide-react";
import dummySign from "../../assets/studentAssests/dummy sign.svg";
import { exportAttendancePdf } from "../../utils/pdfExport";

function FacultyBarcode({ value, width = 1.15, height = 34, fontSize = 10 }) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (svgRef.current && value) {
      try {
        JsBarcode(svgRef.current, String(value), {
          format: "CODE128",
          width,
          height,
          displayValue: true,
          font: "Roboto, sans-serif",
          fontSize,
          fontOptions: "bold",
          margin: 0,
          background: "transparent",
          lineColor: "#0f172a",
        });
      } catch (e) {
        console.error("Barcode generation error:", e);
      }
    }
  }, [value, width, height, fontSize]);

  return <svg ref={svgRef} className="max-w-full" />;
}

export default function FacultyDigitalIdSection({ faculty, onBack, showToast }) {
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  const facultyId = faculty?.facultyId || "FAC2021001";
  const department = faculty?.department || "CSE";
  const designation = faculty?.designation || "Faculty Member";
  const phone = faculty?.phone || "+91 98300 54120";
  const email = faculty?.email || "faculty@trackademy.edu";
  const officeLocation = faculty?.officeLocation || "Academic Block, Trackademy Campus";
  const joiningDate = faculty?.createdAt
    ? new Date(faculty.createdAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "15 Jul 2024";

  const handleDownloadIdPdf = () => {
    exportAttendancePdf({
      filename: `Trackademy_Faculty_ID_${facultyId}.pdf`,
      title: "Verified Digital Faculty Identity Card",
      subtitle: "Official Trackademy Institutional Faculty Credential",
      meta: [
        { label: "Faculty Name", value: faculty?.name || "Faculty Member" },
        { label: "Faculty ID", value: facultyId },
        { label: "Department", value: department },
        { label: "Designation", value: designation },
        { label: "Email", value: email },
        { label: "Phone", value: phone },
      ],
      summary: [
        { label: "Account Status", value: faculty?.status || "Active" },
        { label: "Validity", value: "Permanent" },
        { label: "Assigned Subjects", value: String(faculty?.assignments?.length || 0) },
      ],
      columns: [
        { header: "Subject Code", width: 1.2 },
        { header: "Subject Name", width: 2.2 },
        { header: "Class & Section", width: 1.6 },
        { header: "Semester", width: 1.1 },
      ],
      rows: (faculty?.assignments || []).map((a) => [
        a.subjectCode,
        a.subjectName,
        `${a.className} (${a.section})`,
        a.semester,
      ]),
    });
    showToast?.("Downloading Faculty Digital ID Card PDF...");
  };

  const handleShare = async () => {
    const shareText = `Trackademy Verified Faculty ID | ${faculty?.name} (${facultyId}) | Dept: ${department}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
    } catch {
      // ignore clipboard restrictions
    }
    showToast?.("Digital Faculty ID details copied to clipboard!");
  };

  return (
    <div className="w-full space-y-3.5 pb-10 sm:pb-8">
      {/* 1. Top Banner Header Card */}
      <div className="bg-gradient-to-r from-[#4f2bd8] via-[#633ef2] to-[#7450fa] rounded-2xl border border-purple-300/30 p-3.5 md:px-5 md:py-3.5 shadow-lg shadow-purple-950/20 relative overflow-hidden text-white w-full">
        <div
          className="absolute inset-0 pointer-events-none opacity-15"
          style={{
            backgroundImage: "radial-gradient(#ffffff 1.2px, transparent 1.2px)",
            backgroundSize: "14px 14px",
          }}
        />

        {/* Mobile Header */}
        <div className="relative z-10 flex items-start gap-2.5 w-full md:hidden">
          <button
            type="button"
            onClick={onBack}
            className="flex h-7 w-7 items-center justify-center text-white/90 hover:text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-all cursor-pointer shrink-0 mt-0.5"
            title="Back to Faculty Profile"
            aria-label="Back"
          >
            <ArrowLeft size={15} className="stroke-[2.4]" />
          </button>

          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#5531dc] shadow-md shrink-0 mt-0.5">
            <ShieldCheck size={18} className="stroke-[2.4]" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h1 className="text-sm font-bold text-white tracking-tight leading-snug">
                Digital Faculty ID Card
              </h1>
              <CheckCircle2 size={14} className="text-purple-200 stroke-[2.2] shrink-0" />
            </div>
            <p className="text-[11px] text-white/85 leading-tight mt-0.5">
              Verified digital faculty identity for campus and academic portal access
            </p>
            <div className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/30 text-white text-[11px] font-semibold">
              <Shield size={12} className="text-purple-200 stroke-[2.4]" />
              <span>Verified Faculty</span>
            </div>
          </div>
        </div>

        {/* Desktop Header */}
        <div className="relative z-10 hidden md:flex items-center justify-between gap-4 w-full">
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="flex h-9 w-9 items-center justify-center text-white/90 hover:text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-all cursor-pointer shrink-0 -ml-1"
              title="Back to Faculty Profile"
              aria-label="Back"
            >
              <ArrowLeft size={20} className="stroke-[2.4]" />
            </button>

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#5531dc] shadow-md shrink-0">
              <ShieldCheck size={22} className="stroke-[2.4]" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-white tracking-tight leading-snug">
                  Digital Faculty ID Card
                </h1>
                <CheckCircle2 size={16} className="text-purple-200 stroke-[2.2] shrink-0" />
              </div>
              <p className="text-[13px] text-purple-100/90 font-normal mt-0.5 truncate">
                Verified digital faculty identity for campus and academic portal access
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/30 text-white text-[13px] font-semibold shrink-0">
            <Shield size={14} className="text-purple-200 stroke-[2.4]" />
            <span>Verified Faculty</span>
          </div>
        </div>
      </div>

      {/* 2. Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        {/* Left Column (Span 7): 3D Flip Digital ID Card */}
        <div className="lg:col-span-7 space-y-3.5">
          <div className="space-y-2">
            <div
              className="group [perspective:1400px] w-full cursor-pointer select-none"
              onClick={() => setIsCardFlipped((prev) => !prev)}
              title="Click or hover to flip ID Card"
            >
              <div
                className={`relative w-full transition-transform duration-700 [transform-style:preserve-3d] min-h-[440px] sm:min-h-[400px] ${
                  isCardFlipped
                    ? "[transform:rotateY(-180deg)]"
                    : "[@media(hover:hover)]:group-hover:[transform:rotateY(-180deg)]"
                }`}
              >
                {/* FRONT FACE */}
                <div className="w-full h-full [backface-visibility:hidden] rounded-3xl bg-white border border-slate-200/90 shadow-md p-4 sm:p-6 flex flex-col justify-between overflow-hidden">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      <div className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white border border-slate-200/90 shadow-2xs p-0.5 shrink-0 overflow-hidden">
                        <img
                          src="/favicon.svg"
                          alt="Trackademy Logo"
                          className="h-full w-full object-contain rounded-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-base sm:text-[20px] font-bold text-[#4927b5] tracking-tight leading-tight truncate">
                          Trackademy
                        </h2>
                        <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate">
                          Academic Faculty Identity
                        </p>
                      </div>
                    </div>

                    <div
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-bold shrink-0 whitespace-nowrap ${
                        faculty?.status === "Active"
                          ? "bg-[#edf9f0] border border-[#bbf0c8] text-[#16a34a]"
                          : "bg-red-50 border border-red-200 text-red-600"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full shrink-0 ${
                          faculty?.status === "Active" ? "bg-[#16a34a]" : "bg-red-500"
                        }`}
                      />
                      <span>{faculty?.status === "Active" ? "Active Faculty" : "Inactive"}</span>
                    </div>
                  </div>

                  {/* Lavender Body */}
                  <div className="bg-[#f6f2fe] rounded-2xl p-3.5 sm:p-5 border border-purple-100/90 my-2 sm:my-2.5 w-full">
                    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3.5 sm:gap-5 w-full">
                      <div className="relative shrink-0">
                        <div className="h-24 w-24 sm:h-32 sm:w-32 rounded-2xl border-[3px] border-[#6846f6] p-0.5 overflow-hidden bg-white shadow-xs flex items-center justify-center mx-auto">
                          <img
                            src={faculty?.avatar}
                            alt={faculty?.name}
                            className="h-full w-full object-cover rounded-[13px]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-0.5 sm:space-y-1 flex-1 min-w-0 w-full">
                        <h3 className="text-lg sm:text-[24px] font-bold mb-0.5 sm:mb-1 text-[#4927b5] tracking-tight break-words max-w-full">
                          {faculty?.name}
                        </h3>
                        <p className="text-xs sm:text-[14px] font-bold text-[#64748b] tracking-wide pt-0.5">
                          Faculty ID: {facultyId}
                        </p>
                        <p className="text-xs sm:text-[14px] font-semibold text-[#64748b] pt-0.5">
                          {designation}
                        </p>
                        <p className="text-xs sm:text-[14px] font-semibold text-[#64748b] pt-0.5">
                          Department of {department}
                        </p>

                        <div className="pt-1.5 sm:pt-2 self-center sm:self-end flex flex-col items-center sm:items-end">
                          <img
                            src={dummySign}
                            alt="Director Signature"
                            className="h-8 sm:h-12 w-auto object-contain brightness-90 contrast-125"
                          />
                          <p className="text-[10px] sm:text-xs font-bold text-[#4927b5] tracking-tight mt-0.5">
                            Dean / Director
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Validity + Barcode */}
                  <div className="flex items-center justify-between gap-2 pt-1.5 sm:pt-1">
                    <div className="shrink-0">
                      <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        VALID UNTIL
                      </p>
                      <p className="text-xs sm:text-xl lg:text-2xl font-bold text-[#4927b5] mt-0.5 leading-tight whitespace-nowrap">
                        Permanent / Active
                      </p>
                    </div>
                    <div className="shrink-0 flex items-center justify-end max-w-[58%] sm:max-w-none overflow-hidden">
                      <FacultyBarcode value={facultyId} />
                    </div>
                  </div>
                </div>

                {/* BACK FACE */}
                <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-3xl bg-white border border-slate-200/90 shadow-md p-4 sm:p-6 flex flex-col justify-between overflow-hidden">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      <div className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white border border-slate-200/90 shadow-2xs p-0.5 shrink-0 overflow-hidden">
                        <img
                          src="/favicon.svg"
                          alt="Trackademy Logo"
                          className="h-full w-full object-contain rounded-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-base sm:text-[20px] font-bold text-[#4927b5] tracking-tight leading-tight truncate">
                          Trackademy
                        </h2>
                        <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate">
                          Academic Faculty Identity
                        </p>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3.5 sm:py-1 rounded-full bg-[#edf9f0] border border-[#bbf0c8] text-[#16a34a] text-[11px] sm:text-xs font-bold shrink-0 whitespace-nowrap">
                      <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-[#16a34a] shrink-0" />
                      <span>Verified</span>
                    </div>
                  </div>

                  <div className="bg-[#f6f2fe] rounded-2xl p-3.5 sm:p-5 border border-purple-100/90 space-y-2.5 sm:space-y-3.5 my-2 sm:my-2.5 flex-1 flex flex-col justify-center">
                    <div className="flex items-center gap-3 sm:gap-3.5">
                      <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-purple-100 text-[#6846f6] shrink-0">
                        <Phone size={16} className="stroke-[2.2]" />
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-[#475569]">{phone}</span>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-3.5">
                      <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-purple-100 text-[#6846f6] shrink-0">
                        <Mail size={16} className="stroke-[2.2]" />
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-[#475569] truncate">
                        {email}
                      </span>
                    </div>

                    <div className="flex items-start gap-3 sm:gap-3.5">
                      <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-purple-100 text-[#6846f6] shrink-0 mt-0.5">
                        <Home size={16} className="stroke-[2.2]" />
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-[#475569] leading-snug">
                        {officeLocation}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1.5 sm:pt-1">
                    <div className="shrink-0">
                      <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        VALID UNTIL
                      </p>
                      <p className="text-xs sm:text-xl lg:text-2xl font-bold text-[#4927b5] mt-0.5 leading-tight whitespace-nowrap">
                        Permanent / Active
                      </p>
                    </div>
                    <div className="shrink-0 flex items-center justify-end max-w-[58%] sm:max-w-none overflow-hidden">
                      <FacultyBarcode value={facultyId} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Flip Hint */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsCardFlipped((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 hover:bg-purple-50 text-slate-600 hover:text-[#6846f6] text-xs font-medium transition-colors cursor-pointer"
              >
                <RotateCw
                  size={12}
                  className={`text-[#6846f6] transition-transform duration-500 ${
                    isCardFlipped ? "rotate-180" : ""
                  }`}
                />
                <span className="sm:hidden">
                  {isCardFlipped ? "Tap card to view front side" : "Tap card to view back side"}
                </span>
                <span className="hidden sm:inline">
                  {isCardFlipped ? "Click to View Front Side" : "Click / Hover to View Back Side"}
                </span>
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={handleDownloadIdPdf}
              className="flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#6846f6] hover:bg-[#5531dc] text-white font-bold text-xs sm:text-sm shadow-md transition-colors cursor-pointer"
            >
              <Download size={16} className="stroke-[2.2]" />
              <span>Download ID Card</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-700 font-bold text-xs sm:text-sm shadow-2xs transition-colors cursor-pointer"
            >
              <Share2 size={16} className="stroke-[2.2]" />
              <span>Share ID</span>
            </button>
          </div>
        </div>

        {/* Right Column (Span 5): Contact & Privileges */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-md shadow-slate-200/60 space-y-3.5">
            <div className="flex items-center gap-2.5 text-[#6846f6]">
              <User size={18} className="stroke-[2.2]" />
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-800">
                  Faculty Contact Details
                </h3>
                <p className="text-xs text-slate-400 font-normal">
                  Linked to Trackademy Faculty Portal
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#f8f5fe] border border-purple-100">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ede5ff] text-[#6846f6]">
                  <Mail size={16} />
                </div>
                <div className="overflow-hidden">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                    College Email
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">{email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#f8f5fe] border border-purple-100">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ede5ff] text-[#6846f6]">
                  <Phone size={16} />
                </div>
                <div className="overflow-hidden">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                    Phone Number
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">{phone}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#f8f5fe] border border-purple-100">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ede5ff] text-[#6846f6]">
                  <CalendarDays size={16} />
                </div>
                <div className="overflow-hidden">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                    Registered Date
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    {joiningDate}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-md shadow-slate-200/60 space-y-3.5">
            <div className="flex items-center gap-2 text-[#6846f6]">
              <MapPin size={18} className="stroke-[2.2]" />
              <h3 className="text-sm sm:text-base font-bold text-slate-800">
                Faculty Privileges &amp; Access
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {[
                { label: "Central Library", icon: BookOpen },
                { label: "Research Labs", icon: FlaskConical },
                { label: "Exam Control", icon: ClipboardList },
                { label: "Faculty Lounge", icon: Building },
                { label: "Faculty Dining", icon: Utensils },
                { label: "Sports Complex", icon: Trophy },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-2.5 p-2.5 sm:p-3 rounded-xl bg-[#f8f5fe] border border-purple-100 text-slate-800 text-xs sm:text-sm font-semibold"
                  >
                    <Icon size={16} className="text-[#6846f6] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="w-full bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex items-center gap-2.5">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-50 text-[#6846f6] shrink-0">
            <ShieldCheck size={14} />
          </div>
          <span className="font-medium">
            This digital faculty ID is verified and valid across all Trackademy institutional facilities.
          </span>
        </div>

        <div className="flex items-center gap-2 text-slate-500">
          <Headphones size={15} className="text-[#6846f6]" />
          <span>Verified Institutional Credential</span>
        </div>
      </div>
    </div>
  );
}
