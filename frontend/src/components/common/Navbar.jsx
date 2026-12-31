import React, { useState } from "react";
import { navbarStyles as s } from "../../assets/dummyStyles";
import Logo from "./Logo";
import { useAuth } from "../../context/AuthContext";
import { Link, useLocation } from "react-router-dom";
import { HiMenu, HiX } from "react-icons/hi";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  // Toggle mobile menu
  const toggleMenu = () => {
    setIsOpen((prev) => !prev);
  };

  // Navigation Links
  const navLinks = (
    <>
      {/* Universal Home Link for Guests and Buyers (hidden when already on "/") */}
      {!isHome && (!user || user.role === "buyer") && (
        <Link
          to="/"
          className={s.navLink}
          onClick={() => setIsOpen(false)}
        >
          Home
        </Link>
      )}

      {/* Public */}
      {(!user || user.role !== "buyer") && (
        <Link
          to="/properties"
          className={s.navLink}
          onClick={() => setIsOpen(false)}
        >
          Browse Properties
        </Link>
      )}

      {/* Buyer */}
      {user && user.role === "buyer" && (
        <>
          <Link
            to="/properties"
            className={s.navLink}
            onClick={() => setIsOpen(false)}
          >
            Properties
          </Link>

          <Link
            to="/wishlist"
            className={s.navLink}
            onClick={() => setIsOpen(false)}
          >
            Wishlist
          </Link>

          <Link
            to="/chat-messages"
            className={s.navLink}
            onClick={() => setIsOpen(false)}
          >
            Messages
          </Link>

          <Link
            to="/contact"
            className={s.navLink}
            onClick={() => setIsOpen(false)}
          >
            Contact Us
          </Link>
        </>
      )}

      {/* Guest */}
      {!user && (
        <>
          <Link
            to="/login"
            className={s.navLink}
            onClick={() => setIsOpen(false)}
          >
            Login
          </Link>

          <Link
            to="/register"
            className={s.navLink}
            onClick={() => setIsOpen(false)}
          >
            Register
          </Link>
        </>
      )}

      {/* Seller */}
      {user && user.role === "seller" && (
        <Link
          to="/dashboard"
          className={s.navLink}
          onClick={() => setIsOpen(false)}
        >
          Dashboard
        </Link>
      )}

      {/* Admin */}
      {user && user.role === "admin" && (
        <Link
          to="/admin-dashboard"
          className={s.navLink}
          onClick={() => setIsOpen(false)}
        >
          Admin Panel
        </Link>
      )}
    </>
  );

  return (
    <>
      <nav className={s.nav}>
        <div className={s.container}>
          <div className={s.grid}>
            <div className="justify-self-start">
              <Logo />
            </div>

            <div className={s.desktopMenu}>{navLinks}</div>

            {/* Right Side */}
            <div className={s.rightSection}>
              {user ? (
                <div className={s.userSection}>
                  <Link to="/profile" className="flex items-center">
                    <img
                      src={
                        user.profilePic ||
                        `https://ui-avatars.com/api/?name=${user.name}&background=0d6e59&color=fff`
                      }
                      alt="Profile"
                      className={s.avatar}
                    />
                  </Link>

                  <button onClick={logout} className={s.logoutButton}>
                    Logout
                  </button>
                </div>
              ) : null}

              {/* Mobile Toggle */}
              <div className={s.mobileToggle} onClick={toggleMenu}>
                {isOpen ? <HiX size={28} /> : <HiMenu size={28} />}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Backdrop */}
      <div
        className={s.backdrop(isOpen)}
        onClick={() => setIsOpen(false)}
      ></div>

      {/* Mobile Drawer */}
      <div className={s.drawer(isOpen)}>
        <div className={s.drawerHeader}>
          <Logo onClick={() => setIsOpen(false)} />

          <HiX
            size={28}
            onClick={() => setIsOpen(false)}
            className={s.drawerCloseIcon}
          />
        </div>

        <div className={s.drawerNavLinks}>{navLinks}</div>

        {user && (
          <div className={s.drawerUserSection}>
            <div className={s.drawerUserInfo}>
              <img
                src={
                  user.profilePic ||
                  `https://ui-avatars.com/api/?name=${user.name}&background=0d6e59&color=fff`
                }
                alt="Profile"
                className={s.drawerAvatar}
              />

              <div>
                <div className={s.drawerUserName}>{user.name}</div>

                <div className={s.drawerUserEmail}>{user.email}</div>
              </div>
            </div>

            <button onClick={logout} className={s.drawerLogoutButton}>
              Logout
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default Navbar;