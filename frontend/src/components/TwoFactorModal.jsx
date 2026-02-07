import { useState, useEffect } from 'react';
import { X, Shield, Mail, Check } from 'lucide-react';
import axios from 'axios';

const TwoFactorModal = ({ isOpen, onClose, onSuccess, is2FAEnabled }) => {
  const [step, setStep] = useState(1); // 1: Setup, 2: Disable
  const [disablePassword, setDisablePassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (is2FAEnabled) {
        setStep(2); // Go to disable step
      } else {
        setStep(1); // Go to setup step
      }
    }
  }, [isOpen, is2FAEnabled]);

  const setup2FA = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.post('/api/auth/setup-2fa/');
      onSuccess(response.data.message || '2FA has been successfully enabled!');
      onClose();
      resetModal();
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to setup 2FA');
    } finally {
      setLoading(false);
    }
  };

  const disable2FA = async () => {
    setLoading(true);
    setError('');
    try {
      await axios.post('/api/auth/disable-2fa/', {
        current_password: disablePassword
      });
      onSuccess('2FA has been disabled for your account');
      onClose();
      resetModal();
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to disable 2FA');
    } finally {
      setLoading(false);
    }
  };

  const resetModal = () => {
    setStep(1);
    setDisablePassword('');
    setError('');
  };

  const handleClose = () => {
    onClose();
    resetModal();
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '32px',
        width: '100%',
        maxWidth: '600px',
        margin: '20px',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', color: 'var(--text-dark)' }}>
            <Shield size={24} style={{ marginRight: '12px', color: 'var(--custom-blue)' }} />
            {is2FAEnabled ? 'Disable Two-Factor Authentication' : 'Enable Two-Factor Authentication'}
          </h2>
          <button
            onClick={handleClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={20} color="var(--medium-gray)" />
          </button>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: '20px' }}>
            {error}
          </div>
        )}

        {/* Step 1: Setup Email OTP 2FA */}
        {step === 1 && !is2FAEnabled && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <Mail size={48} style={{ color: 'var(--custom-blue)', marginBottom: '16px' }} />
              <h3 style={{ margin: '0 0 12px 0', color: 'var(--text-dark)' }}>Email-Based Verification</h3>
              <p style={{ color: 'var(--medium-gray)', margin: 0 }}>
                When you log in, we'll send a 6-digit verification code to your email address
              </p>
            </div>

            <div style={{ 
              backgroundColor: 'var(--background-light)', 
              padding: '20px', 
              borderRadius: '8px', 
              marginBottom: '24px' 
            }}>
              <h4 style={{ margin: '0 0 12px 0', display: 'flex', alignItems: 'center' }}>
                <Check size={18} style={{ marginRight: '8px', color: 'var(--success-green)' }} />
                How it works:
              </h4>
              <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--medium-gray)' }}>
                <li style={{ marginBottom: '8px' }}>Enter your email and password to log in</li>
                <li style={{ marginBottom: '8px' }}>Receive a 6-digit code via email</li>
                <li style={{ marginBottom: '8px' }}>Enter the code to complete login</li>
                <li>Code expires after 5 minutes</li>
              </ul>
            </div>

            <div style={{ 
              backgroundColor: 'var(--success-light)', 
              padding: '16px', 
              borderRadius: '8px', 
              marginBottom: '24px',
              border: '1px solid var(--success-green)'
            }}>
              <p style={{ margin: 0, color: 'var(--success-green)', fontSize: '14px' }}>
                <strong>✓ Benefits:</strong> No app installation required, works on any device, simple and secure
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={handleClose}
                className="btn btn-secondary"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={setup2FA}
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Enabling...' : 'Enable Email 2FA'}
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Disable 2FA */}
        {step === 2 && is2FAEnabled && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <Shield size={48} style={{ color: 'var(--error-red)', marginBottom: '16px' }} />
              <h3 style={{ margin: '0 0 12px 0', color: 'var(--text-dark)' }}>Disable Two-Factor Authentication</h3>
              <p style={{ color: 'var(--medium-gray)', margin: 0 }}>
                Enter your password to disable 2FA. This will reduce your account security.
              </p>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--text-dark)' }}>
                Current Password
              </label>
              <input
                type="password"
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
                placeholder="Enter your current password"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '2px solid var(--border-light)',
                  borderRadius: '8px',
                  fontSize: '16px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ 
              backgroundColor: 'var(--error-light)', 
              padding: '16px', 
              borderRadius: '8px', 
              marginBottom: '24px',
              border: '1px solid var(--error-red)'
            }}>
              <p style={{ margin: 0, color: 'var(--error-red)', fontSize: '14px' }}>
                <strong>Warning:</strong> Disabling 2FA will make your account less secure. 
                You will only need your password to log in.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={handleClose}
                className="btn btn-secondary"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={disable2FA}
                className="btn btn-danger"
                disabled={loading || !disablePassword}
              >
                {loading ? 'Disabling...' : 'Disable 2FA'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TwoFactorModal;