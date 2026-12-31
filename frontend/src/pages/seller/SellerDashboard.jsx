import React, { useState, useEffect } from 'react'; // FIXED: Added missing hooks
import { sellerDashboardStyles as s } from "../../assets/dummyStyles";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axios from 'axios'; // FIXED: Added missing import
import API_URL from '../../config'; // FIXED: Added missing import
import PropertyCard from '../../components/common/PropertyCard'; // FIXED: Added missing import

// FIXED: Imported all the missing icons you were using!
import { 
  HiOutlineEye, 
  HiOutlineUserGroup, 
  HiOutlineLibrary, 
  HiOutlineCheckCircle, 
  HiOutlineDownload, 
  HiPlus, 
  HiOutlineSearch, 
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineBell 
} from "react-icons/hi";

const SellerDashboard = () => {
  const { logout, token } = useAuth();
  const [stats, setStats] = useState({
    totalViews: 0,
    totalInquiries: 0,
    activeListings: 0,
    soldProperties: 0,
    totalProperties: 0,
  });

  const [properties, setProperties] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        // FIXED: Promise.all returns an array [], not an object {}
        const [statsRes, propsRes, inqRes] = await Promise.all([
          axios.get(`${API_URL}/api/property/seller/dashboard`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          axios.get(`${API_URL}/api/property/my`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          axios.get(`${API_URL}/api/inquiry/seller`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        setStats(statsRes.data.stats || statsRes.data);
        const props = Array.isArray(propsRes.data) ? propsRes.data : propsRes.data.properties || [];
        setProperties(props);
        setInquiries(Array.isArray(inqRes.data.inquiries) ? inqRes.data.inquiries.slice(0, 3) : Array.isArray(inqRes.data) ? inqRes.data.slice(0, 3) : []);
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        // FIXED: Moved setLoading to finally so it always runs
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  // to delete a property
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this property?")) return;
    try {
      await axios.delete(`${API_URL}/api/property/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setProperties(properties.filter((p) => p._id !== id));
    } catch (err) {
      alert("Failed to delete property.");
    }
  };

  // to update status
  const handleStatusUpdate = async (id, currentStatus) => {
    const newStatus = currentStatus === "sold" ? "sale" : "sold";
    try {
      await axios.patch(`${API_URL}/api/property/${id}/status`, { status: newStatus }, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setProperties(properties.map((p) => (p._id === id ? { ...p, status: newStatus } : p)));
    } catch (err) {
      alert("Failed to update property status.");
    }
  };

  // to export the data
  const handleExport = () => {
    const headers = ["Title", "Location", "Type", "Price", "Status", "Views"];
    const csvRows = properties.map((p) => [
      p.title,
      `"${p.area}, ${p.city}"`, // Added quotes so commas in address don't break CSV columns
      p.propertyType,
      p.price,
      p.status,
      p.views || 0,
    ]);

    const csvContent = [headers, ...csvRows].map((e) => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "property_listings.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="loader-full-page">
        <div className="loader"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Views",
      value: stats.totalViews?.toLocaleString() || "0",
      icon: HiOutlineEye,
      color: "#0d6e59",
    },
    {
      title: "Active Leads",
      value: stats.totalInquiries?.toLocaleString() || "0",
      icon: HiOutlineUserGroup,
      color: "#0d6e59",
    },
    {
      title: "Live Listings",
      value: stats.activeListings?.toLocaleString() || "0",
      icon: HiOutlineLibrary,
      color: "#0d6e59",
    },
    {
      title: "Properties Sold",
      value: stats.soldProperties?.toLocaleString() || "0",
      icon: HiOutlineCheckCircle,
      color: "#0d6e59",
    },
  ];

  const filteredProperties = Array.isArray(properties)
    ? properties
        .filter(
          (p) =>
            p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.area.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    : [];

  return (
    <>
      <header className={s.header}>
        <div className={s.headerLeft}>
          <h1 className={s.headerTitle}>Seller Dashboard</h1>
          <p className={s.headerSubtitle}>Manage your property portfolio and track performance.</p>
        </div>

        <div className={s.headerActions}>
          <button className={s.exportButton} onClick={handleExport}>
            <HiOutlineDownload size={20} /> Export
          </button>
          <Link to="/add-property" className={s.addButton}>
            <HiPlus size={20} /> Add New
          </Link>
        </div>
      </header>

      {/* FIXED: Changed raw text comment to proper React comment */}
      {/* Stats grid */}
      <div className={s.statsGrid}>
        {statCards.map((card, i) => (
          <div style={{ "--card-color": card.color }} key={i} className={s.statCard}>
            <div className={s.statIconWrapper}>
              <card.icon size={20} />
            </div>
            <div className={s.statTitle}>{card.title}</div>
            <div className={s.statValue}>{card.value}</div>
          </div>
        ))}
      </div>

      <div className={s.listingsSection}>
        <div className={s.listingsHeader}>
          <h2 className={s.listingsTitle}>Property Listings</h2>
          <div className={s.searchWrapper}>
            <HiOutlineSearch className={s.searchIcon} />
            <input
              type="text"
              placeholder="Search Listings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={s.searchInput}
            />
          </div>
        </div>

        {filteredProperties.length === 0 ? (
          <div className={s.emptyListings}>
            No properties found matching "{searchTerm}".
          </div>
        ) : (
          <>
            <div className={s.propertiesGrid}>
              {filteredProperties.slice(0, 3).map((p) => (
                <PropertyCard key={p._id} property={p} renderActions={() => (
                  <div className={s.propertyActions}>
                    {/* FIXED: Completely re-assembled the broken button code below */}
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStatusUpdate(p._id, p.status);
                      }}
                      className={s.statusButton(p.status)}
                      title={p.status === "sold" ? "Mark as Available" : "Mark as Sold"}
                    >
                      <HiOutlineCheckCircle size={14} /> {" "}
                      {p.status === "sold" ? "Available" : "Sold"}
                    </button>
                    
                    <Link to={`/edit-property/${p._id}`} className={s.editButton}>
                      <HiOutlinePencil size={14} /> Edit
                    </Link>

                    <button onClick={() => handleDelete(p._id)} className={s.deleteButton}>
                      <HiOutlineTrash size={14} /> Delete
                    </button>
                  </div>
                )} />
              ))}
            </div>

            {filteredProperties.length > 3 && (
              <div className={s.showMoreWrapper}>
                <Link to="/my-properties" className={s.showMoreButton}>
                  Show More Listings{" "}
                  <HiOutlinePencil size={18} style={{ transform: "rotate(90deg)" }} />
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      <div className={s.widgetsGrid}>
        <div className={s.inquiriesWidget}>
          <h2 className={s.widgetTitle}>Recent Lead Inquiries</h2>
          <p className={s.widgetSubtitle}>New messages from potential buyers.</p>
          <div className={s.inquiriesList}>
            {inquiries.map((inq, i) => (
              <div key={inq._id} className={s.inquiryItem}>
                <div className={s.inquiryLeft}>
                  <div className={s.inquiryIcon}>
                    <HiOutlineBell size={18} color="var(--primary)" />
                  </div>

                  <div>
                    <div className={s.inquiryName}>
                      {inq.buyer?.name || "Potential Buyer"}
                    </div>
                    <div className={s.inquiryProperty}>
                      {inq.property?.title?.length > 30
                        ? inq.property?.title?.slice(0, 30) + "..."
                        : inq.property?.title}
                    </div>
                  </div>
                </div>

                <div className={s.inquiryRight}>
                  <div className={s.inquiryDate}>
                    {new Date(inq.createdAt).toLocaleDateString()}
                  </div>
                  <span className={s.inquiryStatus(inq.status)}>
                    {inq.status === "read" ? "Read" : "New"}
                  </span>
                </div>
              </div>
            ))}

            {inquiries.length === 0 && (
              <div className={s.noInquiries}>No recent inquiries.</div>
            )}
          </div>
        </div>

        <div className={s.tipsWidget}>
          <h2 className={s.widgetTitle}>Quick Tips</h2>

          <div className={s.tipsList}>
            <div className={s.tipCardHighViews}>
              <h4 className={s.tipTitleHighViews}>
                <HiOutlineEye size={16} /> High Views!
              </h4>
              <p className={s.tipTextHighViews}>
                Your listings are trending. Try adding video tours to increase interest.
              </p>
            </div>

            <div className={s.tipCardMarket}>
              <h4 className={s.tipTitleMarket}>Market Insights</h4>
              <p className={s.tipTextMarket}>
                Properties in your area are selling fast. Your prices are competitive.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SellerDashboard;