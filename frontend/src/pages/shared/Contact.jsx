import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { contactStyles as s } from "../../assets/dummyStyles";
import Navbar from "../../components/common/Navbar";
import axios from "axios";
import API_URL from "../../config";
import {
  HiOutlineAnnotation,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineCheckCircle,
  HiOutlineUser,
} from "react-icons/hi";

const Contact = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    message: "",
    role: user?.role || "buyer",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await axios.post(`${API_URL}/api/contact`, formData);
      if (res.data.success) {
        setSuccess(true);
        setFormData({
          ...formData,
          message: "",
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send message.");
    } finally {
      setLoading(false);
    }
  };

  const isSeller = user?.role === "seller";

  return (
    <div
      className={
        isSeller
          ? "min-h-screen bg-[#f8fafc] pt-0"
          : "min-h-screen bg-[#f8fafc] pt-32 max-lg:pt-28"
      }
    >
      {!isSeller && <Navbar />}

      <div className={s.mainContainer}>
        <div className={s.header}>
          <h1 className={s.heading}>Get In Touch</h1>
          <p className={s.subheading}>
            Have questions or feedback? We'd love to hear from you. Our team is
            here to help you with anything you need.
          </p>
        </div>

        <div className={s.grid}>
          <div className={s.contactInfoContainer}>
            <div className={s.contactInfoCard}>
              <div className={`${s.contactItem} ${s.contactItemMarginBottom}`}>
                <div className={s.contactIconWrapper}>
                  <HiOutlineMail size={24} />
                </div>
                <div>
                  <div className={s.contactTitle}>Email Us</div>
                  <a
                    href="https://mail.google.com/mail/?view=cm&fs=1&to=support@nestgen.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${s.contactDetail} hover:text-primary transition-colors`}
                  >
                    support@nestgen.com
                  </a>
                </div>
              </div>

              <div className={s.contactItem}>
                <div className={s.contactIconWrapperAlt}>
                  <HiOutlinePhone size={24} />
                </div>
                <div>
                  <div className={s.contactTitle}>Call Us</div>
                  <a
                    href="tel:+911234567890"
                    className={`${s.contactDetail} hover:text-primary transition-colors`}
                  >
                    +91 12345 67890
                  </a>
                </div>
              </div>
            </div>

            <div className={s.quickSupportCard}>
              <h3 className={s.quickSupportTitle}>Quick Support</h3>
              <p className={s.quickSupportText}>
                Available 24/7 for our premium members. Your satisfaction is our
                priority.
              </p>
            </div>
          </div>

          <div className={s.formCard}>
            {success ? (
              <div className={s.successContainer}>
                <HiOutlineCheckCircle size={64} className={s.successIcon} />
                <h2 className={s.successTitle}>Message Sent!</h2>
                <p className={s.successMessage}>
                  Thank you for reaching out. We have received your message and
                  will get back to you shortly.
                </p>

                <button
                  className={s.successButton}
                  onClick={() => setSuccess(false)}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className={s.form}>
                {/* Row 1: Name & Email side-by-side */}
                <div className={s.formTwoColGrid}>
                  <div className={s.inputGroup}>
                    <label className={s.label}>
                      <HiOutlineUser size={16} className="inline mr-1" />
                      Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className={s.input}
                      placeholder="John Doe"
                      required
                    />
                  </div>

                  <div className={s.inputGroup}>
                    <label className={s.label}>
                      <HiOutlineMail size={16} className="inline mr-1" />
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={s.input}
                      placeholder="john.doe@example.com"
                      required
                    />
                  </div>
                </div>

                {/* Row 2: Full-width Phone */}
                <div className={s.inputGroup}>
                  <label className={s.label}>
                    <HiOutlinePhone size={16} className="inline mr-1" />
                    Phone
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={s.input}
                    placeholder="123-456-7890"
                    required
                  />
                </div>

                {/* Row 3: Full-width Message */}
                <div className={s.inputGroup}>
                  <label className={s.label}>
                    <HiOutlineAnnotation size={16} className="inline mr-1" />
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    className={`${s.input} ${s.textarea}`}
                    placeholder="Tell us how we can help..."
                    required
                    rows="5"
                  ></textarea>
                </div>

                {error && <div className={s.errorMessage}>{error}</div>}

                <button
                  type="submit"
                  className={s.submitButton}
                  disabled={loading}
                >
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;