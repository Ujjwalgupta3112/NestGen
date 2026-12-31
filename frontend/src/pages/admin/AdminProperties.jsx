import React, { useState, useEffect } from 'react';
import { adminPropertiesStyles as s } from '../../assets/dummyStyles';
import { useAuth } from '../../context/AuthContext';
import API_URL from '../../config';
import axios from 'axios';
import PropertyCard from '../../components/common/PropertyCard';
import { Link } from 'react-router-dom';
import { HiOutlineExternalLink, HiOutlineTrash } from 'react-icons/hi';

const AdminProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  // to fetch all properties from the backend
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/admin/properties`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const props = Array.isArray(res.data) ? res.data : res.data.properties || [];
        setProperties(props);
      } catch (err) {
        console.error('Error fetching properties:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProperties();
  }, [token]);

  // to delete a property
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this property?")) return;
    try {
      await axios.delete(`${API_URL}/api/admin/properties/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setProperties(properties.filter((p) => p._id !== id));
    } catch (err) {
      alert("Delete operation failed. Please try again.");
    }
  };

  if (loading) {
    return (
      // FIXED: Now using your exact requested global CSS class name!
      <div className="loader-full-page">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <>
      <div className={s.headerContainer}>
        <h1 className={s.pageTitle}>Property Moderation</h1>
        <p className={s.pageSubtitle}>Review and manage all property listings across the platform.</p>
      </div>
      
      <div> 
        {properties.length === 0 ? (
          <div className={s.emptyStateCard}>
            No properties pending moderation.
          </div>
        ) : (
          <div className={s.propertiesGrid}>
            {properties.map((p) => (
              <PropertyCard
                key={p._id}
                property={p}
                renderActions={() => (
                  <div className={s.actionWrapper}>
                    <div className={s.sellerInfo}>
                      <div className={s.sellerName}>Seller: {p.seller?.name || "unknown"}</div>
                      <div className={s.sellerEmail}>{p.seller?.email}</div>
                    </div>

                    <div className={s.buttonGroup}>
                      <Link to={`/property/${p._id}`} className={s.viewLink}>
                        <HiOutlineExternalLink size={16} /> 
                      </Link>
                      <button className={s.deleteButton} onClick={() => handleDelete(p._id)}>
                        <HiOutlineTrash size={16} />
                      </button>
                    </div>
                  </div>
                )}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default AdminProperties;