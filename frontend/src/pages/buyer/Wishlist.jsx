import React, { useState, useEffect, useCallback } from 'react';
import { wishlistStyles as s } from "../../assets/dummyStyles";
import { useAuth } from "../../context/AuthContext";
import Navbar from '../../components/common/Navbar';
import PropertyCard from '../../components/common/PropertyCard';
import axios from 'axios';
import API_URL from '../../config';
import { Link } from 'react-router-dom';
import { HiHeart, HiTrash } from 'react-icons/hi';

const Wishlist = () => {
  const { token } = useAuth();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchWishlist = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await axios.get(`${API_URL}/api/wishlist`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setWishlistItems(Array.isArray(res.data) ? res.data : []);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching wishlist:", err);
      setError('Failed to load wishlist');
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const removeFromWishlist = async (propertyId) => {
    if (!propertyId) {
      alert("Invalid Property ID");
      return;
    }
    try {
      await axios.delete(`${API_URL}/api/wishlist/${propertyId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setWishlistItems((prev) =>
        prev.filter(
          (item) =>
            item.property &&
            (item.property._id || item.property.id) !== propertyId
        )
      );
    } catch (err) {
      console.error("Error removing from wishlist:", err);
      const errorMsg = err.response?.data?.message || 'Failed to remove from wishlist';
      alert(errorMsg);
    }
  };

  if (loading) {
    return (
      <div className={s.loaderFullPage}>
        <div className={s.loader}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={s.pageContainer}>
        <Navbar />
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', color: 'red', fontSize: '1.2rem' }}>
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className={s.pageContainer}>
      <Navbar />
      
      <main className={s.mainContainer}>
        <div className={s.headingWrapper}>
          <h1 className={s.heading}>Your Wishlist</h1>
          <p className={s.subheading}>Properties you've saved for later.</p>
        </div>

        {wishlistItems.length === 0 ? (
          <div className={s.emptyCard}>
            <div className={s.emptyIconWrapper}>
              <HiHeart size={40} />
            </div>

            <h2 className={s.emptyTitle}>Your wishlist is empty</h2>
            <p className={s.emptyText}>Start exploring properties and save your favorites!</p>

            <Link to="/properties" className={s.browseButton}>Browse Properties</Link>
          </div>
        ) : (
          <div className={s.gridContainer}>
            {wishlistItems.filter(item => item.property).map((item) => {
              const propId = item.property._id || item.property.id;
              return (
                <PropertyCard
                  key={item._id || propId}
                  property={item.property}
                  isWishlisted={true}
                  onToggleWishlist={removeFromWishlist}
                  renderActions={() => (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        removeFromWishlist(propId);
                      }}
                      className={s.removeButton}
                    >
                      <HiTrash size={18} /> Remove From Wishlist
                    </button>
                  )}
                />
              );
            })}
          </div>
        )}  
      </main>
    </div>
  );
};

export default Wishlist;