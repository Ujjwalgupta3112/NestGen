import React, { useEffect, useState, useRef, useMemo } from "react";
import { adminUsersStyles as s } from "../../assets/dummyStyles";
import { useAuth } from "../../context/AuthContext";
import API_URL from "../../config";
import axios from "axios";
import {
  HiOutlineFilter,
  HiOutlineMail,
  HiOutlineIdentification,
  HiOutlineLockClosed,
  HiOutlineLockOpen,
  HiOutlineTrash,
} from "react-icons/hi";

const normalizeUser = (u) => ({
  ...u,
  isBlocked: Boolean(u.isBlocked ?? u.isblocked),
});

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyUserId, setBusyUserId] = useState(null);
  const [roleFilter, setRoleFilter] = useState("all");
  const [openFilter, setOpenFilter] = useState(false);
  const filterRef = useRef(null);
  const { token } = useAuth();

  useEffect(() => {
    if (!token) return;

    const fetchUsers = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_URL}/api/admin/users`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.data?.success) {
          const list = Array.isArray(res.data.users)
            ? res.data.users
            : Array.isArray(res.data)
              ? res.data
              : [];
          setUsers(list.map(normalizeUser));
        }
      } catch (err) {
        console.error("Failed to fetch users:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [token]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setOpenFilter(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredUsers = useMemo(() => {
    if (roleFilter === "all") return users;
    return users.filter((user) => user.role === roleFilter);
  }, [users, roleFilter]);

  const handleBlock = async (id) => {
    if (busyUserId === id) return;

    try {
      setBusyUserId(id);
      const res = await axios.patch(
        `${API_URL}/api/admin/users/${id}/block`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.data?.success) {
        const nextBlocked = Boolean(
          res.data.user?.isBlocked ?? res.data.isBlocked
        );
        setUsers((prev) =>
          prev.map((u) =>
            u._id === id ? { ...u, isBlocked: nextBlocked } : u
          )
        );
      }
    } catch (err) {
      console.error("Block/unblock failed:", err.response?.data || err);
      alert(
        err.response?.data?.message || "Operation failed. Please try again."
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const handleDelete = async (id) => {
    if (busyUserId === id) return;
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      setBusyUserId(id);
      await axios.delete(`${API_URL}/api/admin/users/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      console.error("Delete failed:", err.response?.data || err);
      alert(
        err.response?.data?.message || "Delete operation failed. Please try again."
      );
    } finally {
      setBusyUserId(null);
    }
  };

  if (loading) {
    return (
      <div className="loader-full-page">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <>
      <div className={s.containerHeader}>
        <div>
          <h1 className={s.headerTitle}>User Management</h1>
          <p className={s.headerSubtitle}>
            Monitor platform users and access levels.
          </p>
        </div>
        <div className={s.filterWrapper} ref={filterRef}>
          <button
            type="button"
            className={s.filterButton}
            onClick={() => setOpenFilter((prev) => !prev)}
          >
            <HiOutlineFilter size={18} />
            Filter
          </button>
          {openFilter && (
            <div className={s.filterDropdown}>
              {[
                { key: "all", label: "All Users" },
                { key: "buyer", label: "Buyers" },
                { key: "seller", label: "Sellers" },
                { key: "admin", label: "Admin" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setRoleFilter(opt.key);
                    setOpenFilter(false);
                  }}
                  className={s.filterOption(roleFilter === opt.key)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className={s.cardContainer}>
        <div className={s.cardHeader}>
          <div className={s.cardTitleRow}>
            <h2 className={s.cardTitle}>Platform Users</h2>
            <div className={s.userCount}>
              Showing{" "}
              <span className={s.userCountSpan}>{filteredUsers.length}</span>{" "}
              users
            </div>
          </div>
        </div>

        {/* Mobile stacked cards (no horizontal sliding) */}
        <div className="divide-y divide-[#f1f5f9] md:hidden">
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user) => {
              const isBusy = busyUserId === user._id;
              return (
                <div key={user._id} className="p-4 space-y-3 bg-white">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={s.userAvatar}>
                        {user.name?.charAt(0).toUpperCase() || "U"}
                      </div>
                      <div className="min-w-0">
                        <div className={s.userInfoName}>{user.name}</div>
                        <div className={s.userInfoId}>
                          ID:{user._id.slice(-8).toUpperCase()}
                        </div>
                      </div>
                    </div>
                    <span className={s.roleBadge(user.role)}>{user.role}</span>
                  </div>

                  <div className="space-y-1.5 text-sm text-text-main">
                    <div className="flex items-center gap-2 break-all">
                      <HiOutlineMail className="shrink-0 text-[#94a2b8]" />
                      <span>{user.email}</span>
                    </div>
                    {user.phone && (
                      <div className="flex items-center gap-2">
                        <HiOutlineIdentification className="shrink-0 text-[#94a3b8]" />
                        <span>{user.phone}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    {user.isBlocked ? (
                      <span className={s.statusBadgeBlocked}>
                        <HiOutlineLockClosed size={14} /> Suspended
                      </span>
                    ) : (
                      <span className={s.statusBadgeActive}>
                        <HiOutlineLockOpen size={14} /> Active
                      </span>
                    )}

                    <div className={s.actionsWrapper}>
                      <button
                        type="button"
                        disabled={isBusy}
                        className={s.blockButton(user.isBlocked)}
                        onClick={() => handleBlock(user._id)}
                        title={user.isBlocked ? "Unblock User" : "Block User"}
                      >
                        {user.isBlocked ? (
                          <HiOutlineLockOpen size={18} />
                        ) : (
                          <HiOutlineLockClosed size={18} />
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        className={s.deleteButton}
                        onClick={() => handleDelete(user._id)}
                        title="Delete User"
                      >
                        <HiOutlineTrash size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className={s.emptyState}>No users found for this filter.</div>
          )}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block">
          <div className={s.tableWrapper}>
            <table className={s.table}>
              <thead className={s.thead}>
                <tr className={s.tableRow}>
                  <th className={s.thUserInfo}>User Info</th>
                  <th className={s.thRole}>Role</th>
                  <th className={s.thContact}>Contact Details</th>
                  <th className={s.thStatus}>Account Status</th>
                  <th className={s.thActions}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => {
                    const isBusy = busyUserId === user._id;
                    return (
                      <tr key={user._id} className={s.tableRow}>
                        <td className={s.tdUserInfo}>
                          <div className="flex items-center gap-4">
                            <div className={s.userAvatar}>
                              {user.name?.charAt(0).toUpperCase() || "U"}
                            </div>
                            <div>
                              <div className={s.userInfoName}>{user.name}</div>
                              <div className={s.userInfoId}>
                                ID:{user._id.slice(-8).toUpperCase()}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className={s.tdRole}>
                          <span className={s.roleBadge(user.role)}>
                            {user.role}
                          </span>
                        </td>

                        <td className={s.tdContact}>
                          <div className={s.contactWrapper}>
                            <div className={s.contactEmail}>
                              <HiOutlineMail color="#94a2b8" />
                              {user.email}
                            </div>
                            {user.phone && (
                              <div className={s.contactPhone}>
                                <HiOutlineIdentification color="#94a3b8" />{" "}
                                {user.phone}
                              </div>
                            )}
                          </div>
                        </td>

                        <td className={s.tdStatus}>
                          {user.isBlocked ? (
                            <span className={s.statusBadgeBlocked}>
                              <HiOutlineLockClosed size={14} /> Suspended
                            </span>
                          ) : (
                            <span className={s.statusBadgeActive}>
                              <HiOutlineLockOpen size={14} /> Active
                            </span>
                          )}
                        </td>

                        <td className={s.tdActions}>
                          <div className={s.actionsWrapper}>
                            <button
                              type="button"
                              disabled={isBusy}
                              className={s.blockButton(user.isBlocked)}
                              onClick={() => handleBlock(user._id)}
                              title={
                                user.isBlocked ? "Unblock User" : "Block User"
                              }
                            >
                              {user.isBlocked ? (
                                <HiOutlineLockOpen size={18} />
                              ) : (
                                <HiOutlineLockClosed size={18} />
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              className={s.deleteButton}
                              onClick={() => handleDelete(user._id)}
                              title="Delete User"
                            >
                              <HiOutlineTrash size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5" className={s.emptyState}>
                      No users found for this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminUsers;