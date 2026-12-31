import React from 'react';
import { NavLink } from 'react-router-dom'; // FIXED: Added missing NavLink import
import { sellerSidebarStyles as s } from '../assets/dummyStyles';
import { useAuth } from '../context/AuthContext'; // FIXED: Capitalized AuthContext
import Logo from './common/Logo';

// FIXED: Imported all the missing icons!
import {
  HiOutlineViewGrid,
  HiOutlineClipboardList,
  HiOutlineChartBar,
  HiOutlineUser,
  HiOutlineSupport,
  HiOutlineLogout
} from 'react-icons/hi';

// FIXED: Added { isOpen, onClose } props so the component knows when to open/close
const SellerSidebar = ({ isOpen, onClose }) => {
  const { logout, user } = useAuth(); // Note: 'user' is ready here if you want to display their name later!

  const navItems = [
    { name: "Dashboard", icon: HiOutlineViewGrid, path: "/dashboard" },
    {
      name: "My Listings",
      icon: HiOutlineClipboardList,
      path: "/my-properties",
    },
    { name: "Leads", icon: HiOutlineChartBar, path: "/inquiries" },
    { name: "Messages", icon: HiOutlineViewGrid, path: "/chat-messages" }, // You used ViewGrid twice, just an FYI!
    { name: "Profile", icon: HiOutlineUser, path: "/profile" },
    { name: "Support", icon: HiOutlineSupport, path: "/contact" },
  ];

  return (
    <>
      <div 
        className={`${s.backdrop} ${isOpen ? s.backdropVisible : s.backdropHidden}`} 
        onClick={onClose}
      ></div>
      
      <aside className={`${s.sidebar} ${isOpen ? s.sidebarOpen : s.sidebarClosed}`}>
        <div className={s.logoContainer}>
          <Logo fontSize="1.25rem" iconSize={20} />
        </div>
        
        <nav className={s.nav}>
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `${s.navLink} ${isActive ? s.navLinkActive : s.navLinkInactive}`
              }
            >
              <item.icon size={20} />
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className={s.logoutContainer}>
          <button 
            onClick={() => {
              logout(); 
              onClose();
            }} 
            className={s.logoutButton}
          >
            <HiOutlineLogout size={20} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default SellerSidebar;