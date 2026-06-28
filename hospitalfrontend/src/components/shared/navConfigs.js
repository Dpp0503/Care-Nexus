/**
 * Navigation configs for each portal
 * Each navItem: { label, path, icon }
 * Import the Lucide icons you need in each portal navbar wrapper
 */

import {
  LayoutDashboard,
  CalendarDays,
  Receipt,
  ShieldCheck,
  Building2,
  UserCircle,
  ClipboardList,
  Stethoscope,
  DollarSign,
  Users,
  UserCog,
  Briefcase,
  BadgeDollarSign,
} from "lucide-react";

export const patientNavItems = [
  { label: "Dashboard",     path: "/home/patient",           icon: LayoutDashboard },
  { label: "Appointments",  path: "/patient/appointments",   icon: CalendarDays    },
  { label: "Bills",         path: "/patient/my-bills",       icon: Receipt         },
  { label: "Insurance",     path: "/patient/insurance",      icon: ShieldCheck     },
  { label: "Departments",   path: "/departments",            icon: Building2       },
  { label: "My Profile",    path: "/update-patient-profile", icon: UserCircle      },
  { label: "Request Role",  path: "/patient/request-role",   icon: ClipboardList   },
];

export const doctorNavItems = [
  { label: "Dashboard",    path: "/home/doctor",           icon: LayoutDashboard },
  { label: "Appointments", path: "/doctor/appointments",   icon: CalendarDays    },
  { label: "Departments",  path: "/doctor/departments",    icon: Building2       },
  { label: "My Profile",   path: "/update-doctor-profile", icon: Stethoscope     },
  { label: "Salary",       path: "/doctor/salary",         icon: DollarSign      },
];

export const adminNavItems = [
  { label: "Command Center",    path: "/home/admin",               icon: LayoutDashboard  },
  { label: "Patients",          path: "/admin/patient-list",       icon: Users            },
  { label: "Doctors",           path: "/admin/doctor-list",        icon: Stethoscope      },
  { label: "Departments",       path: "/departments",              icon: Building2        },
  { label: "Role Requests",     path: "/admin/role-requests",      icon: UserCog          },
  { label: "Insurances",        path: "/admin/insurance-requests", icon: ShieldCheck      },
  { label: "Salaries",          path: "/admin/salaries",           icon: BadgeDollarSign  },
];
