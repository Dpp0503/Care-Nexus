import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, ChevronRight, Search, Bell, User, Loader2 } from "lucide-react";
import { cn } from "../../lib/utils";
import { useSelector } from "react-redux";
import { patientSearchDoctors } from "../../axios/Patient/patientSearchDoctors";
import { patientSearchDepartments } from "../../axios/Patient/patientSearchDepartments";
import { doctorSearchDepartments } from "../../axios/Doctor/doctorSearchDepartments";
import { doctorSearchAppointments } from "../../axios/Doctor/doctorSearchAppointments";
import { adminSearchUsers } from "../../axios/Admin/adminSearchUsers";
import { adminSearchDepartments } from "../../axios/Admin/adminSearchDepartments";

/**
 * PageHeader — top bar used on every page inside the app shell
 *
 * @param {Array}    breadcrumb  - [{ label, path? }]  (last item = current page, no path)
 * @param {Function} onMenuClick - mobile hamburger handler
 * @param {React.ReactNode} actions - Right-side action buttons (optional)
 */
export function PageHeader({ breadcrumb = [], onMenuClick, actions }) {
  const navigate = useNavigate();
  const { roles } = useSelector((state) => state.auth || { roles: [] });

  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (!searchQuery.trim()) {
        setResults([]);
        setShowDropdown(false);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      setShowDropdown(true);

      try {
        // Use exact ROLE_ prefix or raw name depending on your Redux state
        const roleString = roles.join(",");
        if (roleString.includes("PATIENT")) {
          const [docsRes, deptsRes] = await Promise.all([
             patientSearchDoctors(searchQuery),
             patientSearchDepartments(searchQuery)
          ]);
          
          const docs = docsRes.data.map(d => ({ ...d, searchType: 'DOCTOR' }));
          const depts = deptsRes.data.map(d => ({ ...d, searchType: 'DEPARTMENT' }));
          setResults([...docs, ...depts]);
          return;
        } else if (roleString.includes("DOCTOR")) {
          const [deptsRes, apptsRes] = await Promise.all([
             doctorSearchDepartments(searchQuery),
             doctorSearchAppointments(searchQuery)
          ]);
          
          const depts = deptsRes.data.map(d => ({ ...d, searchType: 'DEPARTMENT' }));
          const appts = apptsRes.data.map(d => ({ ...d, searchType: 'APPOINTMENT' }));
          
          setResults([...depts, ...appts]);
          return;
        } else if (roleString.includes("ADMIN")) {
          const [usersRes, deptsRes] = await Promise.all([
             adminSearchUsers(searchQuery),
             adminSearchDepartments(searchQuery)
          ]);

          const users = usersRes.data.map(u => ({ ...u, searchType: 'USER' }));
          const depts = deptsRes.data.map(d => ({ ...d, searchType: 'DEPARTMENT' }));

          setResults([...users, ...depts]);
        }
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setIsSearching(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, roles]);

  const handleResultClick = (item) => {
    setShowDropdown(false);
    const roleString = roles.join(",");

    if (roleString.includes("PATIENT")) {
      // Patients search for Doctors and Departments
      if (item.searchType === "DEPARTMENT") {
        navigate(`/department/details/${item.id}`);
      } else {
        navigate(`/book-appointment/${item.id}`);
      }
      setSearchQuery(""); // Clear search after navigation
    } else if (roleString.includes("DOCTOR")) {
      // Doctors search for Departments and Appointments
      if (item.searchType === "DEPARTMENT") {
        navigate(`/department/details/${item.id}`);
        setSearchQuery("");
      } else if (item.searchType === "APPOINTMENT") {
        navigate(`/doctor/update-appointment/${item.id}`, { state: { appointment: item } });
        setSearchQuery("");
      }
    } else if (roleString.includes("ADMIN")) {
      // Admins search for Users and Departments
      if (item.searchType === "DEPARTMENT") {
        navigate(`/department/details/${item.id}`);
        setSearchQuery("");
      } else {
        // user click: fill search bar with correct property name 'userName'
        setSearchQuery(item.userName);

        // Auto-route them to the user lists based on role string (e.g. "[PATIENT]")
        if (item.role && item.role.includes('PATIENT')) {
          navigate("/admin/patient-list");
        } else if (item.role && item.role.includes('DOCTOR')) {
          navigate("/admin/doctor-list");
        }
      }
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-sm border-b border-slate-100">
      <div className="flex flex-wrap items-center justify-between px-4 md:px-8 py-3 md:py-0 md:h-16 gap-y-3">
        {/* Left: hamburger (mobile) + breadcrumb */}
        <div className="flex items-center gap-3 min-w-0 flex-1 md:flex-none">
          <button
            className="md:hidden flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors flex-shrink-0"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm min-w-0">
            {breadcrumb.map((item, i) => {
              const isLast = i === breadcrumb.length - 1;
              return (
                <span key={i} className="flex items-center gap-1 min-w-0">
                  {i > 0 && (
                    <ChevronRight className="h-3.5 w-3.5 text-slate-300 flex-shrink-0" />
                  )}
                  {isLast ? (
                    <span className="font-semibold text-slate-800 truncate" aria-current="page">
                      {item.label}
                    </span>
                  ) : (
                    <button
                      onClick={() => item.path && navigate(item.path)}
                      className={cn(
                        "text-slate-500 truncate transition-colors",
                        item.path && "hover:text-slate-700 cursor-pointer"
                      )}
                    >
                      {item.label}
                    </button>
                  )}
                </span>
              );
            })}
          </nav>
        </div>

        {/* Center: Search Space */}
        <div className="w-full md:w-auto md:flex-1 flex justify-center order-last md:order-none md:max-w-md mx-0 md:mx-4" ref={dropdownRef}>
          <div className="w-full relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              {isSearching ? (
                 <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
              ) : (
                 <Search className="h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              )}
            </div>
            <input 
              type="text" 
              placeholder="Search space... " 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => { if(searchQuery) setShowDropdown(true); }}
              className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-full leading-5 bg-slate-50/50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 sm:text-sm transition-all duration-200"
            />
            
            {/* Search Dropdown */}
            {showDropdown && (
              <div className="absolute top-full mt-2 w-full bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden z-50 max-h-80 overflow-y-auto">
                {results.length === 0 && !isSearching && (
                  <div className="p-4 text-center text-sm text-slate-500">No results found.</div>
                )}
                {results.map((item, idx) => (
                  <div 
                    key={idx} 
                    className="p-3 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors"
                    onClick={() => handleResultClick(item)}
                  >
                    <div className="flex justify-between items-center">
                      <p className="text-sm font-medium text-slate-800">
                        {item.name || item.firstName || item.userName || (item.searchType === 'APPOINTMENT' ? `Appointment #${item.id}` : '')} {item.lastName || ""}
                      </p>
                      {item.searchType && (
                        <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                          {item.searchType}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      {item.specialization || item.phoneNumber || item.role || item.description?.substring(0, 50) || (item.searchType === 'APPOINTMENT' ? `Reason: ${item.reason || 'N/A'}` : '')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: action slot + utilities */}
        <div className="flex items-center gap-3 flex-shrink-0 ml-auto flex-1 md:flex-none justify-end">
          {actions && (
            <div className="flex items-center gap-2 border-r border-slate-200 pr-4 mr-1">
              {actions}
            </div>
          )}
          
          <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
            <span className="sr-only">View notifications</span>
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
          </button>
          
          <div className="relative flex-shrink-0 ml-1">
            <button className="flex items-center justify-center h-8 w-8 rounded-full bg-gradient-to-tr from-blue-100 to-blue-50 text-blue-700 hover:shadow-md transition-all border border-blue-200">
              <User className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default PageHeader;
