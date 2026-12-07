
import { useState } from "react";
import ProviderSidebar from "./ProviderSidebar";
import ProviderHeader from "./ProviderHeader";

const ProviderLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex min-h-screen">

        <ProviderSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="min-w-0 flex-1">

          <ProviderHeader
            onMenuClick={() => setSidebarOpen(true)}
          />

          <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
            {children}
          </main>

        </div>
      </div>
    </div>
  );
};

export default ProviderLayout;
