import React, { useEffect, useState } from "react";
import { landingPageStyles as s } from "../../assets/dummyStyles";
import Navbar from "../../components/common/Navbar";
import {
  HiOfficeBuilding,
  HiHome,
  HiLightningBolt,
  HiCurrencyDollar,
  HiVideoCamera,
  HiShieldCheck,
  HiLocationMarker,
  HiSearch,
  HiMail,
  HiPhone,
  HiX,
} from "react-icons/hi";
import { useAuth } from "../../context/AuthContext";
import { useNavigate, useLocation, Link } from "react-router-dom";
import axios from "axios";
import API_URL from "../../config";
import banner from "../../assets/bannerimage.png";
import PropertyCard from "../../components/common/PropertyCard";
import { FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn } from "react-icons/fa";

const SOCIAL_LINKS = [
  { name: "Facebook", Icon: FaFacebookF, url: "https://www.facebook.com" },
  { name: "Twitter", Icon: FaTwitter, url: "https://twitter.com" },
  { name: "Instagram", Icon: FaInstagram, url: "https://www.instagram.com" },
  { name: "LinkedIn", Icon: FaLinkedinIn, url: "https://www.linkedin.com" },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const { user, token } = useAuth();
  const [properties, setProperties] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [propertyType, setPropertyType] = useState("Select Type");
  const [propertyCounts, setPropertyCounts] = useState({
    flat: 0,
    villa: 0,
    penthouse: 0,
    commercial: 0,
  });
  const [wishlistedIds, setWishlistedIds] = useState([]);

  // Footer Modal & Newsletter State
  const [activeModal, setActiveModal] = useState(null); // "privacy" | "terms" | "cookies" | null
  const [analyticsCookies, setAnalyticsCookies] = useState(() => {
    return localStorage.getItem("nestgen_analytics_cookies") !== "false";
  });
  const [cookieSaved, setCookieSaved] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState("");

  const fetchWishlist = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/wishlist`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWishlistedIds(
        res.data
          .filter((item) => item.property)
          .map((item) =>
            String(item.property._id || item.property.id || item.property)
          )
      );
    } catch (err) {
      console.error("Failed to fetch wishlist", err);
    }
  };

  const handleToggleWishlist = async (propertyId) => {
    try {
      const strPropertyId = String(propertyId);
      const isWishlisted = wishlistedIds.includes(strPropertyId);

      if (isWishlisted) {
        await axios.delete(`${API_URL}/api/wishlist/${strPropertyId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setWishlistedIds((prev) => prev.filter((id) => id !== strPropertyId));
      } else {
        await axios.post(
          `${API_URL}/api/wishlist/${strPropertyId}`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setWishlistedIds((prev) => [...prev, strPropertyId]);
      }
    } catch (err) {
      console.error(
        "Failed to toggle wishlist:",
        err.response?.data || err.message
      );
    }
  };

  const fetchCounts = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/property/counts`);
      if (res.data.success) {
        setPropertyCounts(res.data.counts);
      }
    } catch (err) {
      console.error("Failed to fetch property counts", err);
    }
  };

  const fetchProperties = async (search = "") => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/api/property?search=${search}`);
      setProperties(res.data.properties || res.data || []);
      setError(null);
    } catch (err) {
      setError("Failed to load properties. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
    fetchCounts();
    if (user) {
      fetchWishlist();
    }
  }, [user]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm) params.append("city", searchTerm);
    if (propertyType !== "Select Type") params.append("type", propertyType);
    navigate(`/properties?${params.toString()}`);
  };

  const handleSaveCookies = () => {
    localStorage.setItem("nestgen_analytics_cookies", String(analyticsCookies));
    setCookieSaved(true);
    setTimeout(() => {
      setCookieSaved(false);
      setActiveModal(null);
    }, 1000);
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterStatus("Subscribed! Thank you for joining NestGen.");
    setNewsletterEmail("");
    setTimeout(() => setNewsletterStatus(""), 3500);
  };

  const categories = [
    {
      name: "Modern Flats",
      count: propertyCounts.flat || 0,
      icon: <HiOfficeBuilding size={32} />,
      type: "flat",
    },
    {
      name: "Luxury Villas",
      count: propertyCounts.villa || 0,
      icon: <HiHome size={32} />,
      type: "villa",
    },
    {
      name: "Penthouse",
      count: propertyCounts.penthouse || 0,
      icon: <HiOfficeBuilding size={32} />,
      type: "penthouse",
    },
    {
      name: "Commercial",
      count: propertyCounts.commercial || 0,
      icon: <HiOfficeBuilding size={32} />,
      type: "commercial",
    },
  ];

  const features = [
    {
      title: "Verified Trust",
      desc: "Every listing is strictly audited for ownership, condition, and legality.",
      icon: <HiShieldCheck size={24} />,
    },
    {
      title: "Smart Search",
      desc: "Our AI-driven algorithms help you find the best matches based on preferences.",
      icon: <HiLightningBolt size={24} />,
    },
    {
      title: "Best Value",
      desc: "Direct-from-owner listings and zero-commission options to ensure competitive prices.",
      icon: <HiCurrencyDollar size={24} />,
    },
    {
      title: "Virtual Tours",
      desc: "High-definition 3D tours allow you to experience the property from home.",
      icon: <HiVideoCamera size={24} />,
    },
  ];

  return (
    <div className={s.bgMain}>
      <Navbar />

      {/* Hero Section */}
      <section className="fade-in w-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-10 pt-28 sm:pt-32 pb-12 lg:pb-16 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10 lg:gap-9">
        {/* LEFT COLUMN */}
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left lg:flex-[0_0_47%] min-w-0">
          <span className="badge bg-primary-light text-primary-dark mb-4 inline-flex items-center shrink-0">
            TRUSTED BY 20,000+ HOMEOWNERS
          </span>

          <h1 className="text-[clamp(2rem,5vw,4.25rem)] font-bold leading-[1.08] mb-4 text-[#111827]">
            Find your <span className={s.textGradient}>Perfect</span> Next Chapter.
          </h1>

          <p className="text-base sm:text-[1.125rem] text-[#6b7280] mb-6 max-w-[540px] leading-relaxed">
            Experience the most advanced real estate search platform. Discover
            verified listings, connect with top agents, and find a place you'll
            love.
          </p>

          {/* SEARCH FORM */}
          <form
            onSubmit={handleSearch}
            className="w-full max-w-[560px] lg:max-w-full bg-white rounded-3xl md:rounded-full shadow-[0_15px_45px_rgba(15,23,42,0.08)] border border-white/50 p-3 md:p-2 md:pl-5 flex flex-col md:flex-row md:items-center gap-3 md:gap-2 mt-2"
          >
            {/* LOCATION */}
            <div className="flex items-center gap-3 flex-1 min-w-0 pb-3 md:pb-0 md:pr-3 border-b md:border-b-0 md:border-r border-[#e5e7eb]">
              <HiLocationMarker size={24} className="text-primary shrink-0" />
              <div className="flex flex-col w-full min-w-0 text-left">
                <label className="text-[0.7rem] font-extrabold text-[#6b7280] uppercase tracking-[0.05em] mb-0.5">
                  LOCATION
                </label>
                <input
                  type="text"
                  placeholder="Where are you looking?"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="border-none bg-transparent outline-none w-full text-[0.95rem] font-semibold text-[#111827]"
                />
              </div>
            </div>

            {/* PROPERTY TYPE */}
            <div className="flex items-center gap-3 flex-1 min-w-0 pb-2 md:pb-0 md:pl-2">
              <HiHome size={24} className="text-primary shrink-0" />
              <div className="flex flex-col w-full min-w-0 text-left">
                <label className="text-[0.7rem] font-extrabold text-[#6b7280] uppercase tracking-[0.05em] mb-0.5">
                  PROPERTY TYPE
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="border-none bg-transparent outline-none w-full text-[0.95rem] font-semibold text-[#111827] cursor-pointer"
                >
                  <option value="Select Type">Select Type</option>
                  <option value="flat">Flat/Apartment</option>
                  <option value="villa">Villa/House</option>
                  <option value="penthouse">Penthouse</option>
                  <option value="commercial">Commercial</option>
                </select>
              </div>
            </div>

            {/* SEARCH BUTTON */}
            <button
              type="submit"
              className="btn btn-primary w-full md:w-auto h-[52px] px-7 rounded-2xl md:rounded-full text-base font-semibold whitespace-nowrap shrink-0"
            >
              <HiSearch size={20} />
              Search
            </button>
          </form>

          {/* STATS */}
          <div className="w-full max-w-[560px] flex flex-wrap justify-center lg:justify-start gap-6 sm:gap-10 mt-8">
            <div className="text-center lg:text-left">
              <h3 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold text-[#111827]">
                12k+
              </h3>
              <p className="uppercase text-[0.7rem] text-[#6b7280] font-extrabold tracking-[0.05em]">
                Ready Properties
              </p>
            </div>

            <div className="sm:border-l sm:border-[#e5e7eb] sm:pl-10 text-center lg:text-left">
              <h3 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold text-[#111827]">
                500+
              </h3>
              <p className="uppercase text-[0.7rem] text-[#6b7280] font-extrabold tracking-[0.05em]">
                Agent Network
              </p>
            </div>

            <div className="sm:border-l sm:border-[#e5e7eb] sm:pl-10 text-center lg:text-left">
              <h3 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold text-[#111827]">
                4.9/5
              </h3>
              <p className="uppercase text-[0.7rem] text-[#6b7280] font-extrabold tracking-[0.05em]">
                User Rating
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN — HERO IMAGE */}
        <div className="w-full lg:flex-[0_0_50%] min-w-0 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-[700px] rounded-[24px] sm:rounded-[28px] overflow-hidden shadow-[0_40px_80px_-20px_rgba(0,0,0,0.22)]">
            <img
              src={banner}
              alt="Luxury property"
              className="w-full h-[260px] sm:h-[360px] lg:h-[440px] object-cover block"
            />

            {/* VERIFIED BADGE */}
            <div className="glass absolute left-3 right-3 bottom-3 sm:left-6 sm:right-auto sm:bottom-6 sm:max-w-[360px] p-3 sm:px-4 sm:py-3.5 rounded-2xl flex items-center gap-3">
              <div className="bg-primary-light p-2.5 rounded-xl shrink-0">
                <HiShieldCheck size={20} className="text-primary" />
              </div>

              <div className="min-w-0 flex-1 text-left">
                <h4 className="text-[0.875rem] sm:text-[0.9375rem] font-bold text-[#111827] leading-tight">
                  Verified Listing
                </h4>
                <p className="text-[0.7rem] sm:text-[0.75rem] text-[#6b7280] leading-snug">
                  Inspected by our professional team
                </p>
              </div>

              <span className="badge bg-primary/10 text-primary text-[0.6rem] sm:text-[0.625rem] whitespace-nowrap shrink-0">
                Pre-Approved
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Category Section */}
      <section className={s.categorySection}>
        <div className={s.container}>
          <div className={s.categoryHeader}>
            <div className={s.categoryHeaderText}>
              <h2 className={s.categoryTitle}>Browse by Category</h2>
              <p className={s.categoryDesc}>
                Explore curated collections of properties tailored to your specific
                lifestyle and needs.
              </p>
            </div>
          </div>

          <div className={s.categoryGrid}>
            {categories.map((cat, idx) => (
              <div
                key={idx}
                className={s.categoryCard}
                onClick={() => navigate(`/properties?type=${cat.type}`)}
              >
                <div className={s.categoryIconWrapper}>{cat.icon}</div>
                <h3 className={s.categoryName}>{cat.name}</h3>
                <p className={s.categoryCount}>
                  {cat.count.toLocaleString()} Properties
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={s.featuredSection}>
        <div className={s.featuresContainer}>
          <div className={s.featuresList}>
            {features.map((f, idx) => (
              <div
                key={idx}
                className={s.featureCard}
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div className={s.featureIconWrapper}>{f.icon}</div>
                <h3 className={s.featureTitle}>{f.title}</h3>
                <p className={s.featureDesc}>{f.desc}</p>
              </div>
            ))}
          </div>

          <div className={s.featuresContent}>
            <h2 className={s.featuresHeading}>
              Why NestGen <br />
              is the <span className={s.textGradient}>Preferred Choice.</span>
            </h2>

            <p className={s.featuresSubtext}>
              We've reinvented the property search experience from the ground up.
              By focusing on transparency, technological precision, and
              user-centric design, we help you find not just a house, but a home.
            </p>

            <ul className={s.featuresListItems}>
              {[
                "Direct connection with certified agents",
                "Real-time market valuation data",
                "Secure document management system",
                "24/7 Premium customer support",
              ].map((item, idx) => (
                <li key={idx} className={s.listItem}>
                  {item}
                </li>
              ))}
            </ul>

            <a href="#process" className={s.learnMoreLink}>
              Learn more about our process
            </a>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="process" className={s.processSection}>
        <div className={s.container}>
          <div className={s.processHeader}>
            <span className={s.processBadge}>How It Works</span>

            <h2 className={s.processTitle}>
              Our seamless <span className={s.textGradient}>Process.</span>
            </h2>

            <p className={s.processSubtitle}>
              We've simplified the journey of finding your dream home into three
              clear, stress-free steps.
            </p>
          </div>

          <div className={s.processGrid}>
            {[
              {
                step: "01",
                title: "Smart Search",
                desc: "Leverage our AI-driven Smart Search algorithms to find the best property matches tailored to your specific preferences.",
                icon: <HiLightningBolt size={32} />,
              },
              {
                step: "02",
                title: "Virtual Tours",
                desc: "Experience your future home from anywhere with our high-definition 3D virtual tours and immersive walkthroughs.",
                icon: <HiVideoCamera size={32} />,
              },
              {
                step: "03",
                title: "Verified Trust",
                desc: "Every listing is strictly audited for ownership and condition, ensuring your peace of mind and a secure transaction.",
                icon: <HiShieldCheck size={32} />,
              },
            ].map((p, idx) => (
              <div key={idx} className={s.processCard}>
                <div className={s.stepNumber}>{p.step}</div>
                <div className={s.processIconWrapper}>{p.icon}</div>
                <h3 className={s.processCardTitle}>{p.title}</h3>
                <p className={s.processCardDesc}>{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Collection */}
      <section className={s.featuredSection}>
        <div className={s.container}>
          <div className={s.featuredHeader}>
            <span className={s.featuredBadge}>Handpicked For You</span>
            <h2 className={s.featuredTitle}>Featured Collections</h2>
            <p className={s.featuredSubtitle}>
              Discover high-value properties curated by our experts for their
              exceptional design, location, and investment potential.
            </p>
          </div>

          {loading ? (
            <div className={s.loadingContainer}>
              <div className={s.loader}></div>
            </div>
          ) : error ? (
            <div className={s.errorContainer}>
              <p>{error}</p>
            </div>
          ) : (
            <div className={s.propertiesGrid}>
              {properties
                .filter((p) => p)
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 6)
                .map((property) => (
                  <PropertyCard
                    key={property._id}
                    property={property}
                    isWishlisted={wishlistedIds.includes(String(property._id))}
                    onToggleWishlist={handleToggleWishlist}
                  />
                ))}
            </div>
          )}

          <div className={s.discoverButtonContainer}>
            <button
              onClick={() => navigate("/properties")}
              className={s.discoverButton}
            >
              Discover More Properties
            </button>
          </div>
        </div>
      </section>

      {/* Footer Section */}
      <footer className={s.footer}>
        <div className={s.container}>
          <div className={s.footerMainGrid}>
            <div className={s.footerBrand}>
              <div className={s.brandLogo}>
                <div className={s.brandIcon}>NG</div>
                NestGen
              </div>
              <p className={s.brandDesc}>
                The most trusted platform for buying, selling, and renting premium
                real estate globally. We make property hunting seamless.
              </p>

              <div className={s.socialIcons}>
                {SOCIAL_LINKS.map(({ name, Icon, url }) => (
                  <a
                    key={name}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name}
                    className={s.socialIcon}
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div>
              <h4 className={s.footerHeading}>Company</h4>
              <ul className={s.footerLinks}>
                {!isHome && (
                  <li>
                    <Link to="/" className={s.footerLink}>
                      Home
                    </Link>
                  </li>
                )}
                <li>
                  <Link to="/properties" className={s.footerLink}>
                    Property
                  </Link>
                </li>
                <li>
                  <Link to="/wishlist" className={s.footerLink}>
                    Wishlist
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className={s.footerLink}>
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Contact Info */}
            <div>
              <h4 className={s.footerHeading}>Support</h4>
              <ul className={s.footerLinks}>
                <li className={s.contactInfo}>
                  <HiMail className="text-primary text-xl shrink-0" />
                  <a
                    href="https://mail.google.com/mail/?view=cm&fs=1&to=support@nestgen.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-primary transition-colors"
                  >
                    support@nestgen.com
                  </a>
                </li>
                <li className={s.contactInfo}>
                  <HiPhone className="text-primary text-xl shrink-0" />
                  <a
                    href="tel:+911234567890"
                    className="hover:text-primary transition-colors"
                  >
                    +91 12345 67890
                  </a>
                </li>
                <li className={s.contactInfoStart}>
                  <HiLocationMarker className={`text-primary ${s.contactIcon}`} />
                  Jaipur, Rajasthan, India
                </li>
              </ul>
            </div>

            {/* Column 4: Newsletter */}
            <div>
              <h4 className={s.footerHeading}>Newsletter</h4>
              <p className={s.newsletterDesc}>
                Subscribe to get the latest listings and market insights directly
                in your inbox.
              </p>
              <form
                onSubmit={handleNewsletterSubmit}
                className={s.newsletterInputWrapper}
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email"
                  className={s.newsletterInput}
                />
                <button type="submit" className={s.newsletterButton}>
                  Join
                </button>
              </form>
              {newsletterStatus && (
                <p className="text-xs text-primary font-medium mt-2">
                  {newsletterStatus}
                </p>
              )}
            </div>
          </div>

          {/* Bottom Bar */}
          <div className={s.bottomBar}>
            <div className={s.bottomBarFlex}>
              <p>
                &copy; {new Date().getFullYear()} NestGen. All rights reserved.
              </p>
              <div className={s.footerLegalLinks}>
                <button
                  type="button"
                  onClick={() => setActiveModal("privacy")}
                  className={s.footerLink}
                >
                  Privacy Policy
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal("terms")}
                  className={s.footerLink}
                >
                  Terms of Service
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal("cookies")}
                  className={s.footerLink}
                >
                  Cookies Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Legal & Cookies Modal */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition-colors"
            >
              <HiX size={22} />
            </button>

            {activeModal === "privacy" && (
              <div>
                <h3 className="text-xl font-bold text-[#111827] mb-3">
                  Privacy Policy
                </h3>
                <div className="space-y-3 text-sm text-[#4b5563] leading-relaxed">
                  <p>
                    NestGen respects your privacy. This policy explains what
                    information we collect when you use the platform.
                  </p>
                  <p>
                    <strong>Information We Collect:</strong> Basic account
                    details (name, email, phone) provided during registration,
                    wishlist activity, and contact form messages.
                  </p>
                  <p>
                    <strong>How We Use Data:</strong> To display saved
                    properties, connect buyers with sellers, and respond to
                    support inquiries.
                  </p>
                  <p>
                    <strong>Demo Notice:</strong> NestGen is a portfolio/demo
                    web application. Please do not submit sensitive personal or
                    financial information.
                  </p>
                </div>
              </div>
            )}

            {activeModal === "terms" && (
              <div>
                <h3 className="text-xl font-bold text-[#111827] mb-3">
                  Terms of Service
                </h3>
                <div className="space-y-3 text-sm text-[#4b5563] leading-relaxed">
                  <p>
                    By accessing NestGen, you agree to use the platform solely
                    for browsing, listing, and testing real estate workflows.
                  </p>
                  <p>
                    <strong>Listings Disclaimer:</strong> Property listings,
                    prices, and images displayed on this demo platform are
                    sample data for demonstration purposes.
                  </p>
                  <p>
                    <strong>Account Responsibility:</strong> Users are
                    responsible for maintaining the confidentiality of their
                    login credentials and for any content they submit.
                  </p>
                </div>
              </div>
            )}

            {activeModal === "cookies" && (
              <div>
                <h3 className="text-xl font-bold text-[#111827] mb-3">
                  Cookies Settings
                </h3>
                <p className="text-sm text-[#4b5563] mb-5">
                  Manage your cookie preferences for NestGen.
                </p>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200">
                    <div>
                      <p className="text-sm font-semibold text-[#111827]">
                        Essential Cookies
                      </p>
                      <p className="text-xs text-[#6b7280]">
                        Required for login and core site features.
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-primary">
                      Always On
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200">
                    <div>
                      <p className="text-sm font-semibold text-[#111827]">
                        Analytics Cookies
                      </p>
                      <p className="text-xs text-[#6b7280]">
                        Helps us understand how visitors interact with NestGen.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={analyticsCookies}
                        onChange={(e) => setAnalyticsCookies(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 bg-gray-300 rounded-full peer peer-checked:bg-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5"></div>
                    </label>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-6">
                  <span className="text-xs font-medium text-primary">
                    {cookieSaved ? "Preferences saved!" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveCookies}
                    className="btn btn-primary px-5 py-2 rounded-full text-sm font-semibold"
                  >
                    Save Preferences
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;