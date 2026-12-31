import React, { useState } from 'react';
import { profileStyles as s } from '../../assets/dummyStyles';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/common/Navbar';
import axios from 'axios';
import API_URL from '../../config'; // Adjust path if needed
import { 
  HiOutlineUser, 
  HiX, 
  HiCheck, 
  HiOutlinePhone, 
  HiOutlineLocationMarker, 
  HiOutlineMail 
} from "react-icons/hi";

const Profile = () => {
  const { user, setUser, token } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [removeProfilePic, setRemoveProfilePic] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    // FIXED: Added the missing closing parenthesis ')'
    if (name === "phone") {
      const numericValue = value.replace(/\D/g, "").slice(0, 10);
      setFormData({ ...formData, [name]: numericValue });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setRemoveProfilePic(false);
    }
  };

  // to update your profile
  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("phone", formData.phone);
      data.append("address", formData.address);
      
      if (imageFile) {
        data.append("profilePic", imageFile);
      }
      if (removeProfilePic) {
        data.append("removeProfilePic", true);
      }

      const res = await axios.put(`${API_URL}/api/user/profile`, data, {
        headers: { Authorization: `Bearer ${token}` },
        "content-type": "multipart/form-data"
      });
      
      if (res.data.success) {
        const updatedUser = res.data.user;
        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setIsEditing(false);
        setImagePreview(null);
        setImageFile(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s.containerWrapper(user?.role)}>
      {user?.role !== "seller" && <Navbar />}
      
      <div className={s.mainContainer(user?.role)}>
        <header className={s.header}>
          <h1 className={s.pageTitle}>Personal Profile</h1>
          <p className={s.pageSubtitle}>
            Manage your personal information and account settings
          </p>
        </header>

        <div className={s.card}>
          <div className={s.profileHeader}>
            <div className={s.avatarSection}>
              <div className={s.avatarWrapper}>
                {imagePreview ? (
                  <img src={imagePreview} alt="preview" className={s.avatarImage} />
                ) : !removeProfilePic && user?.profilePic ? (
                  <img src={user?.profilePic} alt="pic" className={s.avatarImage} />
                ) : (
                  <span className={s.avatarPlaceholder}>
                    {user?.name?.[0]?.toUpperCase()}
                  </span>
                )}
              </div>

              {isEditing && (
                <>
                  <label className={s.uploadButton}>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                      style={{ display: 'none' }} // Ensure it's visually hidden if tailwind 'hidden' class isn't loading
                    />
                    <HiOutlineUser size={20} />
                  </label>
                  
                  {/* FIXED: Mismatched parentheses in this condition */}
                  {(imagePreview || (!removeProfilePic && user?.profilePic)) && (
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview(null);
                        setImageFile(null);
                        setRemoveProfilePic(true);
                      }}
                      className={s.removeButton} 
                      title="Remove Profile Picture"
                    >
                      <HiX size={28} />
                    </button>
                  )}
                </>
              )}
            </div>
            
            <div>
              <h2 className={s.userName}>{user?.name}</h2>
              <span className={s.roleBadge}>{user?.role?.toUpperCase()}</span>
            </div>
          </div>

          {error && <div className={s.errorMessage}>{error}</div>}

          {isEditing ? (
            <form onSubmit={handleUpdate} className={s.editForm}>
              <div>
                <label className={s.label}>Full Name</label>
                <input 
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={s.input}
                  required
                />
              </div>
              
              <div>
                <label className={s.label}>Phone Number</label>
                <input 
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange} /* FIXED: Changed from handleImageChange */
                  className={s.input}
                  maxLength="10"
                  pattern='\d*'
                  placeholder='Enter your 10 digits phone number'
                />
              </div>
              
              <div>
                <label className={s.label}>Address</label>
                {/* FIXED: Added missing closing bracket > on the opening textarea tag */}
                <textarea 
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className={s.textarea}
                  placeholder="Enter your full address"
                />
              </div>  
                      
              <div className={s.formActions}>
                <button type="submit" disabled={loading} className={s.saveButton}>
                  <HiCheck size={20} />
                  {loading ? "Saving..." : "Save Changes"}
                </button>
                
                {/* FIXED: Formatted button correctly to prevent crashing */}
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setImagePreview(null);
                    setImageFile(null);
                    setRemoveProfilePic(false); // Changed to false on cancel
                  }}
                  className={s.cancelButton}
                >
                  <HiX size={20} /> Cancel
                </button>
              </div>
            </form>
          ) : (
            
            /* FIXED: Completely flattened and cleaned up the copy-paste nightmare below */
            <div className={s.infoSection}>
              
              {/* Email Block */}
              <div className={s.infoItem}>
                <div className={s.infoIcon}>
                  <HiOutlineMail size={24} />
                </div>
                <div>
                  <div className={s.infoLabel}>Email Address</div>
                  <div className={s.infoValue}>{user?.email}</div>
                </div>
              </div>

              {/* Phone Block */}
              <div className={s.infoItem}>
                <div className={s.infoIcon}>
                  <HiOutlinePhone size={24} />
                </div>
                <div>
                  <div className={s.infoLabel}>Phone Number</div>
                  <div className={s.infoValue}>{user?.phone || "Not Provided"}</div>
                </div>
              </div>

              {/* Address Block */}
              <div className={s.infoItem}>
                <div className={s.infoIcon}>
                  <HiOutlineLocationMarker size={24} />
                </div>
                <div>
                  <div className={s.infoLabel}>Location / Address</div>
                  <div className={s.infoValue}>{user?.address || "Not Provided"}</div>
                </div>
              </div>

              <div className={s.editButtonWrapper}>
                <button
                  onClick={() => setIsEditing(true)}
                  className={s.editProfileButton}
                >
                  Edit Profile Details
                </button>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;