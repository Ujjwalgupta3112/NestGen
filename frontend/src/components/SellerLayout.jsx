import React, { useState } from 'react'; // FIXED: Added useState
import { useLocation, Outlet } from 'react-router-dom'; // FIXED: Added React Router hooks/components
import { sellerLayoutStyles as s } from "../assets/dummyStyles";
import { useAuth } from "../context/AuthContext";
import DashboardNavbar from './DashboardNavbar';

// FIXED: Added missing component imports (Adjust these paths if they are located elsewhere!)
import SellerSidebar from './SellerSidebar'; 
import PendingApproval from "../pages/seller/PendingApproval";


const SellerLayout = () => {
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  // allow access to public routes for seller
  // FIXED: Added the missing '/' before profile
  const isPublicDashboardRoute = ['/contact', '/profile'].includes(location.pathname);

  return (
    <div className={s.container}>
      {/* FIXED: Spelled SellerSidebar correctly */}
      <SellerSidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />

      <div className={s.contentWrapper}>     
        <DashboardNavbar onMenuClick={() => setIsSidebarOpen(true)} />
            
        <main className={s.main}>
          {user?.isApproved || isPublicDashboardRoute ? (
            <Outlet />
          ) : (
            <PendingApproval />
          )}
        </main>
      </div>
    </div>
  );
};

export default SellerLayout;