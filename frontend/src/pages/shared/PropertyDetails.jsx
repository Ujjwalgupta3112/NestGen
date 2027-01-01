import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { propertyDetailsStyles as s } from "../../assets/dummyStyles";
import Navbar from "../../components/common/Navbar";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import API_URL from "../../config";
import PropertyCard from "../../components/common/PropertyCard";

import {
  HiBadgeCheck,
  HiChevronLeft,
  HiChevronRight,
  HiLocationMarker,
  HiChatAlt,
  HiX,
  HiHeart,
  HiOutlineHeart,
  HiOutlineHome,
  HiOutlineUserGroup,
  HiCollection,
  HiOutlineViewGrid,
  HiCalendar,
} from "react-icons/hi";

// Safe class formatter
const c = (cls) => {
  if (!cls) return "";
  if (typeof cls === "string") return cls;
  if (typeof cls === "function") return cls();
  if (Array.isArray(cls)) return cls.join(" ");
  return "";
};

const PropertyDetails = () => {
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [similarProperties, setSimilarProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [wishlistedIds, setWishlistedIds] = useState([]);

  const [inquiry, setInquiry] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const [inquiryStatus, setInquiryStatus] = useState({
    loading: false,
    success: false,
    error: null,
  });

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);

        const res = await axios.get(`${API_URL}/api/property/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        setProperty(res.data.property);
        setSimilarProperties(res.data.similarProperties || []);

        if (user && user.role === "buyer" && token) {
          const wishRes = await axios.get(`${API_URL}/api/wishlist`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setWishlistedIds(
            wishRes.data
              .filter((item) => item.property)
              .map((item) =>
                String(item.property._id || item.property.id || item.property)
              )
          );
        } else {
          setWishlistedIds([]);
        }

        setLoading(false);
      } catch (e) {
        console.error("Backend Error:", e);
        setError("Failed to load property details.");
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id, user, token]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxIndex]);

  const isInWishlist = wishlistedIds.includes(String(id));

  const handleWishlistToggle = async (targetId = id) => {
    if (!user) return navigate("/login");
    const strId = String(targetId);
    const alreadyWishlisted = wishlistedIds.includes(strId);

    try {
      if (alreadyWishlisted) {
        await axios.delete(`${API_URL}/api/wishlist/${strId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setWishlistedIds((prev) => prev.filter((itemId) => itemId !== strId));
      } else {
        await axios.post(
          `${API_URL}/api/wishlist/${strId}`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setWishlistedIds((prev) => [...prev, strId]);
      }
    } catch (e) {
      console.error("Failed to update wishlist", e);
    }
  };

  const handleInquirySubmit = async (event) => {
    event.preventDefault();
    if (!user) return navigate("/login");
    if (user.role !== "buyer") return alert("Only buyers can send inquiries.");

    setInquiryStatus({ loading: true, success: false, error: null });
    try {
      await axios.post(
        `${API_URL}/api/inquiry`,
        {
          propertyId: id,
          message: inquiry.message,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setInquiryStatus({ loading: false, success: true, error: null });
      setInquiry({ ...inquiry, message: "" });
    } catch (e) {
      setInquiryStatus({
        loading: false,
        success: false,
        error: "Failed to send inquiry.",
      });
    }
  };

  const handleChatStart = async () => {
    if (!user) return navigate("/login");
    if (user.role !== "buyer") return alert("Only buyers can start a chat.");
    try {
      const res = await axios.post(
        `${API_URL}/api/chat/start`,
        {
          propertyId: id,
          sellerId: property.seller?._id || property.seller,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const chat = res.data;
      await axios.post(
        `${API_URL}/api/chat/send`,
        {
          chatId: chat._id,
          text: `(Context: Interested in property ${property.title})`,
          image: safeImages[0],
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      navigate("/chat-messages", { state: { chat } });
    } catch (e) {
      console.error("Failed to start chat", e);
      alert("Failed to start chat.");
    }
  };

  if (loading)
    return (
      <div className="loader-full-page">
        <div className="loader"></div>
      </div>
    );

  if (error || !property)
    return (
      <div
        className="container"
        style={{
          padding: "4rem",
          textAlign: "center",
        }}
      >
        {error || "Property not found"}
      </div>
    );

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(property.price);

  const safeImages =
    property.images && property.images.length > 0
      ? property.images
      : ["https://via.placeholder.com/800x600?text=No+Image+Available"];

  const openLightbox = (index) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);
  const nextImage = () =>
    setLightboxIndex((prev) => (prev + 1) % safeImages.length);
  const prevImage = () =>
    setLightboxIndex(
      (prev) => (prev - 1 + safeImages.length) % safeImages.length
    );

  const lightboxModal =
    lightboxIndex !== null
      ? createPortal(
          <div className={c(s.lightboxOverlay)} onClick={closeLightbox}>
            <button onClick={closeLightbox} className={c(s.lightboxCloseBtn)}>
              <HiX size={24} className={c(s.lightboxCloseIcon)} />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className={c(s.lightboxContent)}
            >
              <img
                src={safeImages[lightboxIndex]}
                alt="Enlarged property"
                className={c(s.lightboxImage)}
              />

              {safeImages.length > 1 && (
                <>
                  <button onClick={prevImage} className={c(s.lightboxPrevBtn)}>
                    <HiChevronLeft size={30} />
                  </button>
                  <button onClick={nextImage} className={c(s.lightboxNextBtn)}>
                    <HiChevronRight size={30} />
                  </button>
                </>
              )}

              <div className={c(s.lightboxCounter)}>
                {lightboxIndex + 1} / {safeImages.length}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className={c(s.pageContainer)}>
      <Navbar />

      <main className={c(s.mainContainer)}>
        {/* Breadcrumbs */}
        <nav className={c(s.breadcrumbs)}>
          <Link to="/" className={c(s.breadcrumbLink)}>
            Home
          </Link>
          <HiChevronRight />
          <Link to="/properties" className={c(s.breadcrumbLink)}>
            Listings
          </Link>
          <HiChevronRight />
          <span className={c(s.breadcrumbCurrent)}>{property.title}</span>
        </nav>

        {/* Gallery (1 main + 7 side tiles = 8 slots; 8th tile shows +more) */}
        <div className={c(s.galleryContainer)}>
          <div
            className={c(s.galleryGrid)}
            style={{
              display: "grid",
              gap: "16px",
              marginTop: "24px",
              marginBottom: "32px",
              gridTemplateColumns:
                safeImages.length > 1 ? "repeat(4, 1fr)" : "1fr",
              gridTemplateRows:
                safeImages.length > 4
                  ? "repeat(2, 180px)"
                  : safeImages.length > 1
                  ? "220px"
                  : "400px",
            }}
          >
            <div
              className={c(s.galleryMainItem)}
              onClick={() => openLightbox(0)}
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: "#f1f5f9",
                border: "1px solid #e2e8f0",
                borderRadius: "16px",
                overflow: "hidden",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img
                src={safeImages[0]}
                alt={property.title}
                className={c(s.galleryImage)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            </div>

            {safeImages.slice(1, 8).map((img, idx) => (
              <div
                key={idx}
                className={c(s.gallerySideItem)}
                onClick={() => openLightbox(idx + 1)}
                style={{
                  width: "100%",
                  height: "100%",
                  backgroundColor: "#f1f5f9",
                  border: "1px solid #e2e8f0",
                  borderRadius: "12px",
                  overflow: "hidden",
                  cursor: "pointer",
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <img
                  src={img}
                  alt={`Property image ${idx + 2}`}
                  className={c(s.galleryImage)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
                {idx === 6 && safeImages.length > 8 && (
                  <div className={c(s.galleryMoreOverlay)}>
                    + {safeImages.length - 7} more
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Mobile Slider */}
        <div className={c(s.mobileSliderContainer)}>
          <div className={c(s.mobileSliderTrack)}>
            {safeImages.map((img, idx) => (
              <div
                key={idx}
                className={c(s.mobileSlide)}
                onClick={() => openLightbox(idx)}
              >
                <img
                  src={img}
                  alt={`Slide ${idx}`}
                  className={c(s.mobileSlideImage)}
                />
                <div className={c(s.mobileSlideCounter)}>
                  {idx + 1} / {safeImages.length}
                </div>
              </div>
            ))}
          </div>
        </div>

        {lightboxModal}

        {/* Main Content Layout */}
        <div className={c(s.detailsLayout)}>
          {/* Left Column */}
          <div className={c(s.infoColumn)}>
            <div className={c(s.infoHeader)}>
              <div className={c(s.infoWrapper)}>
                <div className={c(s.badgeWrapper)}>
                  <span className={c(s.premiumBadge)}>Premium Listing</span>
                </div>
                <h1 className={c(s.propertyTitle)}>{property.title}</h1>
                <p className={c(s.propertyLocation)}>
                  <HiLocationMarker className={c(s.locationIcon)} />
                  <span className={c(s.locationText)}>
                    {property.area}, {property.city}, India
                  </span>
                </p>
              </div>

              <div className={c(s.actionButtons)}>
                {(!user || user.role === "buyer") && (
                  <button
                    onClick={() => handleWishlistToggle(id)}
                    className={c(s.wishlistButton)}
                  >
                    {isInWishlist ? (
                      <HiHeart size={26} fill="#ef4444" color="#ef4444" />
                    ) : (
                      <HiOutlineHeart size={26} />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div
              className={c(s.statsGrid)}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))",
                gap: "12px",
                margin: "24px 0",
              }}
            >
              {[
                {
                  label: "Bedrooms",
                  value: property.bhk || 0,
                  icon: HiOutlineHome,
                },
                {
                  label: "Bathrooms",
                  value:
                    property.bathrooms ||
                    Math.max(1, (parseInt(property.bhk) || 1) - 1),
                  icon: HiOutlineUserGroup,
                },
                {
                  label: "Furnishing",
                  value: property.furnishing || "N/A",
                  icon: HiCollection,
                },
                {
                  label: "Living Area",
                  value: `${property.areaSize} sqft`,
                  icon: HiOutlineViewGrid,
                },
                {
                  label: "Type",
                  value: property.propertyType,
                  icon: HiCalendar,
                },
              ].map((stat, i) => (
                <div
                  key={i}
                  className={c(s.statsCard)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "16px 8px",
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    textAlign: "center",
                  }}
                >
                  {stat.icon && (
                    <stat.icon
                      size={24}
                      className={c(s.statIcon)}
                      style={{
                        color: "var(--primary, #0d6e59)",
                        marginBottom: "8px",
                      }}
                    />
                  )}
                  <div
                    className={c(s.statValue)}
                    style={{
                      fontSize: "1.1rem",
                      fontWeight: "700",
                      color: "#0f172a",
                      marginBottom: "4px",
                    }}
                  >
                    {stat.value}
                  </div>
                  <div
                    className={c(s.statLabel)}
                    style={{
                      fontSize: "0.75rem",
                      fontWeight: "600",
                      color: "#94a3b8",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            <div className={c(s.descriptionSection)}>
              <h3 className={c(s.sectionTitle)}>Description</h3>
              <p className={c(s.descriptionText)}>
                {property.description ||
                  "No description available for this property."}
              </p>
            </div>

            <div className={c(s.amenitiesSection)}>
              <h3 className={c(s.sectionTitle)}>Amenities</h3>
              <div className={c(s.amenitiesGrid)}>
                {(property.amenities?.length
                  ? property.amenities
                  : ["Parking", "Security", "Water Supply", "Power Backup"]
                ).map((amn, i) => (
                  <div key={i} className={c(s.amenityItem)}>
                    <HiBadgeCheck size={18} className={c(s.amenityIcon)} />
                    <span className={c(s.amenityText)}>{amn}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column / Sidebar */}
          <div className={c(s.sidebarColumn)}>
            {/* Price Card */}
            <div
              className={c(s.priceCard)}
              style={{ background: "var(--primary)" }}
            >
              <div className={c(s.priceCardLabel)}>
                {property.status?.toLowerCase() === "rent"
                  ? "Rental Details"
                  : "Listing price"}
              </div>

              <div className={c(s.priceCardValue)}>
                {property.status?.toLowerCase() === "rent"
                  ? `₹${Number(property.price).toLocaleString("en-IN")}`
                  : formattedPrice}
                {property.status?.toLowerCase() === "rent" && (
                  <span className={c(s.priceCardPeriod)}> /month</span>
                )}
              </div>

              {property.status?.toLowerCase() === "rent" && (
                <div className={c(s.rentDetails)}>
                  <div className={c(s.rentDetailRow)}>
                    <span className={c(s.rentDetailLabel)}>Security Deposit</span>
                    <span className={c(s.rentDetailValue)}>
                      ₹
                      {Number(property.securityDeposit || 0).toLocaleString(
                        "en-IN"
                      )}
                    </span>
                  </div>
                  <div className={c(s.rentDetailRow)}>
                    <span className={c(s.rentDetailLabel)}>Maintenance</span>
                    <span className={c(s.rentDetailValue)}>
                      ₹{Number(property.maintenance || 0).toLocaleString("en-IN")}{" "}
                      /mo
                    </span>
                  </div>
                </div>
              )}

              <div className={c(s.priceCardAvailability)}>
                Available for{" "}
                {property.status?.toLowerCase() === "rent" ? "Rent" : "Sale"}
              </div>
            </div>

            {/* Seller and Contact Card */}
            <div className={c(s.sellerCard)}>
              <div className={c(s.sellerInfo)}>
                <div className={c(s.sellerAvatar)}>
                  <img
                    src={
                      property.seller?.profilePic ||
                      `https://ui-avatars.com/api/?name=${
                        property.seller?.name || "Seller"
                      }&background=0d6e59&color=fff`
                    }
                    alt="Agent"
                    className={c(s.sellerAvatarImage)}
                  />
                </div>
                <div className={c(s.sellerDetails)}>
                  <div className={c(s.sellerNameLink)}>
                    <h4 className={c(s.sellerName)}>
                      {property.seller?.name || "Seller"}
                    </h4>
                  </div>
                  <div className={c(s.sellerVerifiedBadge)}>
                    <HiBadgeCheck className={c(s.verifiedIcon)} /> Verified Seller
                  </div>
                </div>
              </div>

              <div className={c(s.chatButtonWrapper)}>
                <button className={c(s.chatButton)} onClick={handleChatStart}>
                  <HiChatAlt /> Chat
                </button>
              </div>

              {/* Inquiry Form */}
              <h4 className={c(s.inquiryFormTitle)}>Inquire</h4>
              <form onSubmit={handleInquirySubmit}>
                {user?.role === "buyer" ? (
                  <>
                    <textarea
                      placeholder="Your Message..."
                      value={inquiry.message}
                      onChange={(e) =>
                        setInquiry({ ...inquiry, message: e.target.value })
                      }
                      className={c(s.inquiryTextarea)}
                      required
                    />
                    <button
                      type="submit"
                      className={c(s.inquirySubmitButton)}
                      disabled={inquiryStatus.loading}
                    >
                      {inquiryStatus.loading ? "Sending..." : "Send Inquiry"}
                    </button>
                    {inquiryStatus.success && (
                      <p className={c(s.inquirySuccessMessage)}>Inquiry sent!</p>
                    )}
                  </>
                ) : (
                  <div className={c(s.inquiryDisabledMessage)}>
                    <p className={c(s.inquiryDisabledText)}>
                      {user
                        ? "Only buyers can send inquiries."
                        : "Please login as a buyer to send inquiries."}
                    </p>
                    {!user && (
                      <Link to="/login" className={c(s.inquiryLoginButton)}>
                        Login
                      </Link>
                    )}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Additional Details Below Main Content */}
        <div className={c(s.additionalDetails)}>
          <h3 className={c(s.detailsTitle)}>Property Details</h3>
          <div className={c(s.detailsGrid)}>
            {[
              {
                label: "Property ID",
                value: property._id.slice(-8).toUpperCase(),
              },
              {
                label: "Added On",
                value: new Date(property.createdAt).toLocaleDateString(),
              },
              { label: "Property Type", value: property.propertyType },
              { label: "Status", value: `For ${property.status}` },
            ].map((detail, i) => (
              <div key={i} className={c(s.detailRow)}>
                <div className={c(s.detailLabel)}>{detail.label}</div>
                <div className={c(s.detailValue)}>{detail.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Similar Properties Section */}
        <section className={c(s.similarSection)}>
          <div className={c(s.similarHeader)}>
            <div>
              <h2 className={c(s.similarTitle)}>Similar Properties</h2>
              <p className={c(s.similarSubtitle)}>
                Listings you might like in {property.city}
              </p>
            </div>

            <Link to="/properties" className={c(s.similarAllLink)}>
              All Listings <HiChevronRight />
            </Link>
          </div>

          <div className={c(s.similarGrid)}>
            {similarProperties.length > 0 ? (
              similarProperties.slice(0, 3).map((p) => (
                <PropertyCard
                  key={p._id}
                  property={p}
                  isWishlisted={wishlistedIds.includes(String(p._id))}
                  onToggleWishlist={handleWishlistToggle}
                />
              ))
            ) : (
              <div className={c(s.similarEmptyState)}>
                No similar properties found in this location.
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default PropertyDetails;