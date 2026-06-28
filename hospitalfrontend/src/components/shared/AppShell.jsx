import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { PageHeader } from "./PageHeader";
import { cn } from "../../lib/utils";

/**
 * AppShell — wraps every authenticated page
 *
 * @param {Array}           navItems    - sidebar nav links
 * @param {string}          brand       - sidebar brand name
 * @param {Array}           breadcrumb  - [{label, path?}]
 * @param {React.ReactNode} actions     - header right-side actions
 * @param {React.ReactNode} footer      - sidebar footer (e.g. delete account)
 * @param {React.ReactNode} children    - page content
 * @param {string}          className   - extra classes on .cn-page
 */
export function AppShell({
  navItems,
  brand,
  breadcrumb,
  actions,
  footer,
  children,
  className,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="cn-shell">
      <Sidebar
        navItems={navItems}
        brand={brand}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        footer={footer}
      />

      <div className="cn-main">
        <PageHeader
          breadcrumb={breadcrumb}
          onMenuClick={() => setSidebarOpen(true)}
          actions={actions}
        />

        <main className={cn("cn-page", className)}>
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppShell;
