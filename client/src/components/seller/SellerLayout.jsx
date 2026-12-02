
import { useState } from "react";
import SellerHeader from "./SellerHeader";
import SellerSidebar from "./SellerSidebar";

const SellerLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex min-h-screen">

        <SellerSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="min-w-0 flex-1">

          <SellerHeader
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

export default SellerLayout;
