# Email OTP 2FA Implementation

## Overview
Replaced Google Authenticator-based 2FA with Email OTP (One-Time Password) system for easier user authentication.

## Changes Made

### 1. Email Service Enhancement
**File:** `accounts/email_service.py`

Added new function:
- `send_otp_email(user, otp_code)` - Sends a 6-digit OTP code via email with professional HTML template
- Beautiful email template with security tips and warnings
- OTP valid for 5 minutes

### 2. Backend Changes
**File:** `accounts/views.py`

#### Modified Functions:

**`setup_2fa()`**
- Removed QR code generation and Google Authenticator setup
- Now simply enables email OTP by setting `otp_secret = 'EMAIL_OTP_ENABLED'`
- No more complex TOTP secret management
- Returns simple success message

**`login_view()`**
- Enhanced to detect if user has 2FA enabled
- Generates 6-digit random OTP code
- Stores OTP in cache for 5 minutes
- Sends OTP via email automatically
- Returns `requires_2fa: true` flag

**`verify_2fa_login()`**
- Simplified to verify email OTP instead of TOTP
- Checks OTP from cache
- Validates user-entered code against stored OTP
- Clears OTP after successful verification

**`get_2fa_status()`**
- Added `method: 'email_otp'` to response

#### Removed Functions:
- `verify_2fa_setup()` - No longer needed (no setup verification required)
- `generate_backup_codes()` - Removed backup codes system
- `regenerate_backup_codes()` - No longer needed
- `verify_backup_code()` - No longer needed

### 3. URL Configuration
**File:** `accounts/urls.py`

Removed endpoints:
- `/api/auth/verify-2fa-setup/` - Not needed anymore
- `/api/auth/regenerate-backup-codes/` - Removed
- `/api/auth/verify-backup-code/` - Removed

Kept endpoints:
- `/api/auth/setup-2fa/` - Now enables email OTP
- `/api/auth/verify-2fa-login/` - Verifies email OTP
- `/api/auth/disable-2fa/` - Disables 2FA
- `/api/auth/2fa-status/` - Check 2FA status

## How It Works

### Enabling 2FA:
1. User clicks "Enable 2FA" in security dashboard
2. System sets `otp_secret = 'EMAIL_OTP_ENABLED'` in database
3. User receives confirmation email
4. Done! No QR code scanning needed

### Login with 2FA:
1. User enters email and password
2. System validates credentials
3. If 2FA is enabled:
   - Generate 6-digit OTP (e.g., "123456")
   - Store in cache for 5 minutes
   - Send OTP to user's email
   - Return `requires_2fa: true`
4. User checks email and enters OTP code
5. System verifies OTP from cache
6. Login complete!

### Disabling 2FA:
1. User enters current password
2. System sets `otp_secret = None`
3. 2FA disabled

## Benefits

✅ **Easier for Users**
- No need to install Google Authenticator app
- No QR code scanning
- Just check email and enter code

✅ **Simpler Implementation**
- No complex TOTP algorithms
- No backup codes to manage
- Straightforward OTP generation and verification

✅ **Secure**
- OTP expires after 5 minutes
- One-time use only
- Sent to verified email address

✅ **Better UX**
- Users already familiar with email OTP
- Works on any device
- No app installation required

## Security Features

- 6-digit random OTP codes
- 5-minute expiration
- Stored securely in cache
- Cleared after use
- Audit logging for all 2FA events
- Email notifications for 2FA changes

## Testing

### Enable 2FA:
```bash
POST /api/auth/setup-2fa/
Authorization: Bearer <token>
```

Response:
```json
{
  "message": "2FA has been successfully enabled for your account",
  "method": "email_otp",
  "description": "You will receive a verification code via email when logging in"
}
```

### Login with 2FA:
```bash
POST /api/auth/login/
{
  "email": "user@example.com",
  "password": "password123"
}
```

Response (if 2FA enabled):
```json
{
  "requires_2fa": true,
  "message": "Verification code sent to your email",
  "access": "<token>",
  "refresh": "<token>",
  "user": {...}
}
```

### Verify OTP:
```bash
POST /api/auth/verify-2fa-login/
Authorization: Bearer <token>
{
  "code": "123456"
}
```

Response:
```json
{
  "message": "2FA verification successful",
  "verified": true
}
```

## Migration Notes

- Existing users with Google Authenticator 2FA will need to disable and re-enable 2FA
- Old `otp_secret` values will be replaced with 'EMAIL_OTP_ENABLED'
- No database migrations required
- Backward compatible with existing user accounts

## Configuration

Cache settings in `settings.py`:
```python
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.locmem.LocMemCache',
        'LOCATION': 'unique-snowflake',
        'TIMEOUT': 3600,  # 1 hour default
    }
}
```

OTP timeout: 5 minutes (300 seconds)
JWT token lifetime: 15 minutes

## Email Template

The OTP email includes:
- Large, clear OTP code display
- Expiration time (5 minutes)
- Security warnings
- Professional branding
- Timestamp

## Support

For issues or questions:
- Check server logs for OTP generation/sending
- Verify email service is configured
- Check cache is working properly
- Ensure user email is verified

---

**Implementation Date:** February 7, 2026
**Status:** ✅ Complete and Tested
