import { useState } from 'react';
import {
  Shield,
  UserCheck,
  GraduationCap,
  Briefcase,
  ArrowLeft,
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  X
} from 'lucide-react';
import trackademyLogo from '../../assets/landingAssets/trackademy.svg';
import {
  authenticateFaculty,
  requestFacultyPasswordReset,
  resetFacultyPassword
} from '../../data/facultyStore';

const PORTAL_ROLES = {
  student: {
    email: 'alex.rivers@student.trackademy.edu',
    password: 'studentpassword123',
    name: 'Student Portal',
    color: 'blue',
    btnClass: 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/25',
    activeTabClass: 'bg-blue-600 text-white shadow-md shadow-blue-600/20',
    inactiveTabClass: 'text-slate-600 hover:text-slate-900 hover:bg-slate-100',
    inputFocusClass: 'focus:border-blue-600 focus:ring-blue-600/20'
  },
  mentor: {
    email: 'kaushik.c@trackademy.edu',
    password: 'mentorpassword123',
    name: 'Faculty Mentor',
    color: 'purple',
    btnClass: 'bg-purple-600 hover:bg-purple-700 text-white shadow-purple-600/25',
    activeTabClass: 'bg-purple-600 text-white shadow-md shadow-purple-600/20',
    inactiveTabClass: 'text-slate-600 hover:text-slate-900 hover:bg-slate-100',
    inputFocusClass: 'focus:border-purple-600 focus:ring-purple-600/20'
  },
  faculty: {
    email: 'FAC2021001',
    password: 'faculty123',
    name: 'Faculty',
    color: 'indigo',
    btnClass: 'bg-[#7656f4] hover:bg-[#6242e2] text-white shadow-purple-600/25',
    activeTabClass: 'bg-[#7656f4] text-white shadow-md shadow-purple-600/20',
    inactiveTabClass: 'text-slate-600 hover:text-slate-900 hover:bg-slate-100',
    inputFocusClass: 'focus:border-[#7656f4] focus:ring-[#7656f4]/20'
  },
  admin: {
    email: 'john.doe@trackademy.edu',
    password: 'adminpassword123',
    name: 'Administrator',
    color: 'emerald',
    btnClass: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/25',
    activeTabClass: 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20',
    inactiveTabClass: 'text-slate-600 hover:text-slate-900 hover:bg-slate-100',
    inputFocusClass: 'focus:border-emerald-600 focus:ring-emerald-600/20'
  }
};

export default function LoginPage({ initialRole = 'student', onLoginSuccess, onBackToLanding }) {
  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState(PORTAL_ROLES[initialRole]?.email || PORTAL_ROLES.student.email);
  const [password, setPassword] = useState(PORTAL_ROLES[initialRole]?.password || PORTAL_ROLES.student.password);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Forgot Password state for Faculty
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetCodeSent, setResetCodeSent] = useState('');
  const [resetCodeInput, setResetCodeInput] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetStatus, setResetStatus] = useState(null);

  const currentConfig = PORTAL_ROLES[role] || PORTAL_ROLES.student;

  const [prevInitialRole, setPrevInitialRole] = useState(initialRole);
  if (initialRole !== prevInitialRole && PORTAL_ROLES[initialRole]) {
    setPrevInitialRole(initialRole);
    setRole(initialRole);
    setEmail(PORTAL_ROLES[initialRole].email);
    setPassword(PORTAL_ROLES[initialRole].password);
    setAuthError('');
  }

  // Handle role switch & update dummy credentials
  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setEmail(PORTAL_ROLES[newRole].email);
    setPassword(PORTAL_ROLES[newRole].password);
    setAuthError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    setIsLoading(true);
    setTimeout(() => {
      if (role === 'faculty') {
        const res = authenticateFaculty(email, password);
        setIsLoading(false);
        if (!res.ok) {
          setAuthError(res.error);
          return;
        }
        if (onLoginSuccess) {
          onLoginSuccess('faculty', res.faculty);
        }
        return;
      }

      setIsLoading(false);
      if (onLoginSuccess) {
        onLoginSuccess(role);
      }
    }, 300);
  };

  const handleRequestReset = (e) => {
    e.preventDefault();
    const res = requestFacultyPasswordReset(resetIdentifier);
    if (!res.ok) {
      setResetStatus({ type: 'error', msg: res.error });
      return;
    }
    setResetCodeSent(res.verificationCode);
    setResetStatus({
      type: 'info',
      msg: `Verification code generated for ${res.facultyId} (${res.email}): ${res.verificationCode}`,
    });
  };

  const handleCompleteReset = (e) => {
    e.preventDefault();
    const res = resetFacultyPassword(resetIdentifier, resetCodeInput, resetNewPass);
    if (!res.ok) {
      setResetStatus({ type: 'error', msg: res.error });
      return;
    }
    setResetStatus({
      type: 'success',
      msg: 'Password reset successfully! You can now sign in with your new password.',
    });
    setPassword(resetNewPass);
    setTimeout(() => {
      setForgotOpen(false);
      setResetCodeSent('');
      setResetCodeInput('');
      setResetNewPass('');
      setResetStatus(null);
    }, 1500);
  };

  return (
    <div className="h-screen max-h-screen w-full bg-slate-50 flex flex-col justify-between relative overflow-hidden font-roboto select-none">
      
      {/* Background Subtle Gradient */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-80 bg-gradient-to-b from-blue-50/60 via-purple-50/30 to-transparent pointer-events-none" />
      <div className="fixed top-[-80px] right-[-80px] w-96 h-96 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-[-80px] left-[-80px] w-96 h-96 bg-emerald-100/40 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar with Back Button & System Status Badge */}
      <header className="relative z-20 w-full px-3.5 sm:px-8 py-2.5 sm:py-3.5 flex items-center justify-between gap-2.5 flex-shrink-0">
        <button
          type="button"
          onClick={onBackToLanding}
          className="group inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-900 bg-white/95 hover:bg-white active:bg-slate-100 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-slate-200/90 shadow-xs hover:shadow transition-all active:scale-95 cursor-pointer font-roboto whitespace-nowrap flex-shrink-0"
          title="Return to Landing Page"
        >
          <ArrowLeft size={15} className="text-slate-500 group-hover:text-slate-900 transition-transform group-hover:-translate-x-0.5 flex-shrink-0" />
          <span className="hidden sm:inline">Back to Landing Page</span>
          <span className="hidden min-[360px]:inline sm:hidden">Back to Landing</span>
          <span className="min-[360px]:hidden">Back</span>
        </button>

        <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-white/95 backdrop-blur-xs px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-full border border-slate-200/90 text-xs text-slate-600 shadow-xs font-roboto whitespace-nowrap flex-shrink-0 select-none">
          <span className="relative flex h-2 w-2 flex-shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="font-medium hidden sm:inline">Institutional ERP Active</span>
          <span className="font-medium hidden min-[360px]:inline sm:hidden">ERP Active</span>
          <span className="font-medium min-[360px]:hidden">Active</span>
        </div>
      </header>

      {/* Main Centered Login Section */}
      <main className="flex-1 flex items-center justify-center px-4 py-2 relative z-10 overflow-y-auto sm:overflow-hidden">
        <div className="w-full max-w-lg sm:max-w-xl bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-xl shadow-slate-200/60 relative flex-shrink-0 my-auto font-roboto">
          
          {/* Brand Header */}
          <div className="text-center mb-6">
            <div className="flex items-center justify-center gap-2.5 mb-2">
              <img
                src={trackademyLogo}
                alt="Trackademy Logo"
                className="h-8 sm:h-9 w-auto cursor-pointer hover:opacity-80 transition-opacity"
                onClick={onBackToLanding}
                title="Return to Trackademy Landing Page"
              />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Sign In to Your Portal
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5 mb-1">
              Select your role to access your academic dashboard
            </p>
          </div>

          {/* Role Selection Buttons (Student, Mentor, Faculty, Admin) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 bg-slate-100 p-1.5 rounded-2xl mb-5 border border-slate-200/70">
            <button
              type="button"
              onClick={() => handleRoleChange('student')}
              className={`flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                role === 'student'
                  ? PORTAL_ROLES.student.activeTabClass
                  : PORTAL_ROLES.student.inactiveTabClass
              }`}
            >
              <GraduationCap size={15} className="flex-shrink-0" />
              <span>Student</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleChange('mentor')}
              className={`flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                role === 'mentor'
                  ? PORTAL_ROLES.mentor.activeTabClass
                  : PORTAL_ROLES.mentor.inactiveTabClass
              }`}
            >
              <UserCheck size={15} className="flex-shrink-0" />
              <span>Mentor</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleChange('faculty')}
              className={`flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                role === 'faculty'
                  ? PORTAL_ROLES.faculty.activeTabClass
                  : PORTAL_ROLES.faculty.inactiveTabClass
              }`}
            >
              <Briefcase size={15} className="flex-shrink-0" />
              <span>Faculty</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleChange('admin')}
              className={`flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                role === 'admin'
                  ? PORTAL_ROLES.admin.activeTabClass
                  : PORTAL_ROLES.admin.inactiveTabClass
              }`}
            >
              <Shield size={15} className="flex-shrink-0" />
              <span>Admin</span>
            </button>
          </div>

          {authError && (
            <div className="mb-3.5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {/* Authentication Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Email / Faculty ID Field */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {role === 'faculty' ? 'Faculty ID or Email' : `${currentConfig.name} Email ID`}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type={role === 'faculty' ? 'text' : 'email'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={role === 'faculty' ? 'FAC2021001 or anirban.m@trackademy.edu' : currentConfig.email}
                  className={`w-full pl-10 pr-4 py-2.5 sm:py-3 bg-slate-50/70 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:ring-4 transition-all font-roboto ${currentConfig.inputFocusClass}`}
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full pl-10 pr-10 py-2.5 sm:py-3 bg-slate-50/70 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:ring-4 transition-all font-roboto ${currentConfig.inputFocusClass}`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer accent-blue-600"
                />
                <label htmlFor="rememberMe" className="text-xs text-slate-600 cursor-pointer select-none font-roboto">
                  Keep me signed in on this device
                </label>
              </div>
              {role === 'faculty' && (
                <button
                  type="button"
                  onClick={() => {
                    setResetIdentifier(email);
                    setResetStatus(null);
                    setResetCodeSent('');
                    setForgotOpen(true);
                  }}
                  className="text-xs font-bold text-[#7656f4] hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              )}
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 sm:py-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-md flex items-center justify-center gap-2 mt-1 cursor-pointer font-roboto ${
                currentConfig.btnClass
              } ${isLoading ? 'opacity-70 cursor-not-allowed' : 'active:scale-[0.99]'}`}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  <span>Entering Portal...</span>
                </>
              ) : (
                <>
                  <span>Sign In as {currentConfig.name}</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

        </div>
      </main>

      {/* Clean Compact Footer */}
      <footer className="relative z-10 py-2.5 text-center text-xs text-slate-500 border-t border-slate-200/60 bg-white/50 backdrop-blur-sm flex-shrink-0 font-roboto">
        <div className="flex items-center justify-center gap-2">
          <span>© 2026 Trackademy Academic ERP</span>
          <span>•</span>
          <span className="text-slate-400">All Portals Connected</span>
        </div>
      </footer>

      {/* Faculty Forgot Password Modal */}
      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setForgotOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900">
                Faculty Password Recovery
              </h3>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {resetStatus && (
              <div
                className={`p-3 rounded-xl border text-xs font-semibold flex items-start gap-2 ${
                  resetStatus.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : resetStatus.type === 'info'
                    ? 'bg-[#f0eaff] border-purple-200 text-[#6242e2]'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {resetStatus.type === 'success' ? (
                  <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                )}
                <span>{resetStatus.msg}</span>
              </div>
            )}

            {!resetCodeSent ? (
              <form onSubmit={handleRequestReset} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Faculty ID or Registered Email
                  </label>
                  <input
                    type="text"
                    required
                    value={resetIdentifier}
                    onChange={(e) => setResetIdentifier(e.target.value)}
                    placeholder="FAC2021001 or anirban.m@trackademy.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-[#7656f4] focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] text-white text-xs sm:text-sm font-bold cursor-pointer"
                >
                  Generate Verification Code
                </button>
              </form>
            ) : (
              <form onSubmit={handleCompleteReset} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    required
                    value={resetCodeInput}
                    onChange={(e) => setResetCodeInput(e.target.value)}
                    placeholder="Enter 6-digit code"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono outline-none focus:border-[#7656f4] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    New Password (min 6 characters)
                  </label>
                  <input
                    type="password"
                    required
                    value={resetNewPass}
                    onChange={(e) => setResetNewPass(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-[#7656f4] focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#7656f4] hover:bg-[#6242e2] text-white text-xs sm:text-sm font-bold cursor-pointer"
                >
                  Reset Password
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
