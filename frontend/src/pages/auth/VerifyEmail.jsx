import React from 'react'
import { verifyEmailStyles as s } from '../../assets/dummyStyles'
import Navbar from '../../components/common/Navbar'
import API_URL from '../../config'
import axios from 'axios'
import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

const VerifyEmail = () => {
    const [code, setCode] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const navigate = useNavigate()
    const location = useLocation()
    
    // Fixed: Changed " " to an empty string "" to prevent logical errors with !emailFromState
    const emailFromState = location.state?.email || ""; 
    const [email, setEmail] = useState(emailFromState)
    
    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')
        setIsLoading(true)

        try {
            // Fixed: Added the missing 'await' keyword here
            const res = await axios.post(`${API_URL}/api/auth/verify-email`, {email, code});
            
            if (res.data.success) {
                setSuccess("Email verified successfully! Redirecting to login...")
                setTimeout(() => navigate('/login'), 2000)
            }
        } catch (err) {
            setError(err.response?.data?.message || "Verification failed. Please try again.")
        } finally {
            setIsLoading(false);
        }
    }; // FIXED: Added this closing brace to properly close the handleSubmit function!
        
  return (
    <div className={s.pageContainer}>
      <Navbar />
      <div className={s.containerCenter}>
        <div className={s.card}>
            <h2 className={s.title}>Verify your Email</h2>
            <p className={s.subtitle}>
                Enter the 6-digit code sent to your email
            </p>

            {error && <div className={s.errorAlert}>{error}</div>}
            {success && <div className={s.successAlert}>{success}</div>}

            <form onSubmit={handleSubmit} className={s.form}>
                {!emailFromState && (
                    <div>
                        <label className={s.label}>Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder='name@company.com'
                            required
                            className={s.input}
                        />
                    </div>
                )}
                <div>
                    <label className={s.label}>Verification Code</label>
                    <input
                        type="text"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder='123123'
                        maxLength="6"
                        required
                        className={s.codeInput}
                    />
                </div>

                <button type="submit" className={s.submitButton} disabled={isLoading}>
                    {isLoading ? 'Verifying...' : 'Verify Email'}
                </button>
            </form>
        </div>
      </div>
    </div>
  )
}

export default VerifyEmail;