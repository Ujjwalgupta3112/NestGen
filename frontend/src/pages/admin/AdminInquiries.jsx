import React, { useState, useEffect } from 'react'; // FIXED: Added missing hooks
import { adminInquiriesStyles as s } from '../../assets/dummyStyles';
import { useAuth } from '../../context/AuthContext';
import API_URL from '../../config';
import axios from 'axios';
// (Removed unused PropertyCard and Link imports to keep your file clean)

// FIXED: Added missing HiOutlineHome import
import { HiOutlineAnnotation, HiOutlineCalendar, HiOutlineHome } from 'react-icons/hi';

const AdminInquiries = () => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();
  const [error, setError] = useState(null);

  // to fetch all inquiries
  useEffect(() => {
    const fetchInquiries = async () => {
      if (!token) return; 
      setLoading(true);
      try {
        console.log('Fetching inquiries...');
        const res = await axios.get(`${API_URL}/api/admin/inquiries`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        console.log('Inquiries fetched:', res.data);
        if(res.data.success) {
          setInquiries(res.data.inquiries);
        }
      } catch (err) {
        console.error('Error fetching inquiries:', err);
        setError(err.response?.data?.message || err.message);
      } finally {
        // FIXED: Moved setLoading to finally
        setLoading(false);
      }
    };
    fetchInquiries();
  }, [token]);

  if (loading) {
    return (
      // FIXED: Used the global string class name instead of s.loader-full-Page
      <div className="loader-full-page">
        <div className="loader"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container p-8 text-center text-[#dc2626]">
        <h3>Error loading inquiries</h3>
        <p>{error}</p>
        <button onClick={() => window.location.reload()} className="btn">
          Retry
        </button>
      </div>
    );
  }

  return (
    <>
      <div className={s.headerContainer}>
        <h1 className={s.headerTitle}>Platform Inquiries</h1>
        <p className={s.headerSubtitle}>Review communication between buyers and sellers.</p>
      </div>

      <div className={s.listContainer}>
        {inquiries.map((inq) => (
          <div key={inq._id} className={s.inquiryCard}>
            
            <div className={s.cardTopSection}>
              <div className={s.propertyInfoWrapper}>
                <div className={s.propertyIconWrapper}>
                  <HiOutlineHome size={24} />
                </div>

                <div className={s.propertyTextWrapper}>
                  <div className={s.propertyTitle}>{inq.property?.title || "Unknown Property"}</div>
                  <div className={s.propertyId}>Property ID: {inq.property?._id}</div>
                </div>
              </div>

              <div className={s.dateWrapper}>
                <HiOutlineCalendar className={s.dateIcon} />{" "}
                {new Date(inq.createdAt).toLocaleDateString()}
              </div>
            </div>

            {/* FIXED: Removed the premature closing </div> tags in the details cards */}
            <div className={s.detailsGrid}>
              <div className={s.detailCard}>
                <div className={s.detailLabel}>Buyer Details</div>
                <div className={s.detailName}>{inq.buyer?.name}</div>
                <div className={s.detailEmail}>{inq.buyer?.email}</div>
              </div>

              <div className={s.detailCard}>
                <div className={s.detailLabel}>Seller Details</div>
                <div className={s.detailName}>{inq.seller?.name}</div>
                <div className={s.detailEmail}>{inq.seller?.email}</div>
              </div>
            </div>

            <div className={s.messageContainer}>
              <div className={s.messageHeader}>
                <HiOutlineAnnotation /> MESSAGE
              </div>
              <p className={s.messageText}>{inq.message}</p>
            </div>

          </div>
        ))}

        {/* FIXED: Cleaned up the completely broken HTML layout for the empty state */}
        {inquiries.length === 0 && (
          <div className={s.emptyState}>
            <div className={s.emptyIconWrapper}>
              <HiOutlineAnnotation size={48} className="mx-auto" />
            </div>
            <h2>No Inquiries Found</h2>
            <p className={s.emptyText}>There are no inquiries on the platform yet.</p>
          </div>
        )}
        
      </div>
    </>
  );
};

export default AdminInquiries;