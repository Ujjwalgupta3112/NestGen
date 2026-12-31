import React, { useState, useEffect } from 'react';
import { sellerRequestsStyles as s } from '../../assets/dummyStyles';
import { useAuth } from '../../context/AuthContext'; // FIXED: Capitalized AuthContext
import API_URL from '../../config';
import axios from 'axios';

// FIXED: Imported all the missing icons!
import { 
  HiOutlineCheckCircle, 
  HiOutlineClock, 
  HiOutlineMail, 
  HiOutlinePhone 
} from 'react-icons/hi';

const SellerRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/admin/pending-sellers`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.data.success) {
          setRequests(res.data.pendingSellers);
        }
      } catch (err) {   
        console.error("Failed to load seller requests:", err);
      } finally {
        // FIXED: Moved setLoading to finally so the spinner always disappears
        setLoading(false);
      }
    };
    fetchRequests();
  }, [token]);

  // to approve a seller request
  const handleApprove = async (id) => {
    try {
      const res = await axios.patch(`${API_URL}/api/admin/approve-seller/${id}`, {}, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.data.success) {
        setRequests(requests.filter((req) => req._id !== id));
        alert("Seller approved successfully!");
      }
    } catch (err) {
      alert("Failed to approve seller.");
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
    <div className={s.container}>
      <div className={s.headerContainer}>
        <h1 className={s.pageTitle}>Seller Verification</h1>
        <p className={s.pageSubtitle}>Review and approve new seller registration requests.</p>
      </div>

      <div className={s.card}>
        <div className={s.cardInner}>
          <h2 className={s.sectionTitle}>Pending Requests ({requests.length})</h2>
          
          {requests.length === 0 ? (
            <div className={s.emptyState}>
              <HiOutlineCheckCircle size={48} className={s.emptyStateIcon} />
              {/* FIXED: Changed capital <P> to lowercase <p> */}
              <p>
                No pending seller requests at the moment.
              </p>
            </div>
          ) : (
            <div className={s.requestsGrid}>
              {requests.map((request) => (
                <div key={request._id} className={s.requestCard}>
                  
                  <div className={s.requestHeader}>
                    <div className={s.avatar}>
                      {request.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className={s.requestName}>{request.name}</div>
                      <div className={s.requestDate}>
                        {/* FIXED: Typo "Joines" changed to "Joined" */}
                        <HiOutlineClock /> Joined {" "} 
                        {new Date(request.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <div className={s.contactInfo}>
                    <div className={s.contactItem}>
                      <HiOutlineMail size={18} className="text-primary" /> {" "}
                      {request.email}
                    </div>
                    {request.phone && (
                      <div className={s.contactItem}>
                        <HiOutlinePhone size={18} className="text-primary" /> {" "}
                        {request.phone}
                      </div>
                    )}
                  </div>

                  <button
                    className={s.approveButton}
                    onClick={() => handleApprove(request._id)}
                  >
                    <HiOutlineCheckCircle size={20} /> Approve Seller
                  </button>
                  
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellerRequests;