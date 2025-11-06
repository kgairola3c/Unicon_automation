# 🔍 Login Negative & Edge Case Test Scenarios

## 📋 Test Categories

### 1. **Invalid Credentials** 
- ❌ Wrong email, correct password format
- ❌ Correct email format, wrong password  
- ❌ Both email and password incorrect
- ❌ Non-existent user email
- ❌ Deleted/deactivated user account
- ❌ Email exists but password never set
- ❌ Account locked due to multiple failures

### 2. **Input Validation Edge Cases**
- ❌ Empty email field
- ❌ Empty password field  
- ❌ Both fields empty
- ❌ Invalid email formats (missing @, .com, etc.)
- ❌ Email with spaces
- ❌ Very long email (>320 characters)
- ❌ Very long password (>1000 characters)
- ❌ Password with only spaces
- ❌ Special characters in email/password
- ❌ Unicode characters
- ❌ Email with SQL injection attempts
- ❌ Password with XSS attempts

### 3. **Security & Rate Limiting**
- ❌ Rapid repeated login attempts
- ❌ Account lockout scenarios
- ❌ Password brute force attempts
- ❌ Session fixation attempts
- ❌ CSRF token validation
- ❌ Multiple concurrent login attempts

### 4. **UI/UX Edge Cases**
- ❌ Form submission without clicking login
- ❌ Using Enter key vs clicking button
- ❌ Copy/paste in password field
- ❌ Browser autofill conflicts
- ❌ Tab navigation through form
- ❌ JavaScript disabled
- ❌ CSS disabled
- ❌ Network interruption during login

### 5. **Browser & Device Scenarios**
- ❌ Different screen resolutions
- ❌ Mobile viewport
- ❌ Older browser versions
- ❌ Browser with blocked cookies
- ❌ Private/incognito mode issues

### 6. **Network & Performance**
- ❌ Slow network connection
- ❌ Network timeout during submission
- ❌ Server error responses (500, 503)
- ❌ API unavailable scenarios
- ❌ DNS resolution failures

### 7. **Session Management**
- ❌ Already logged in user trying to login again
- ❌ Expired session handling
- ❌ Invalid session tokens
- ❌ Cross-tab login conflicts

## 🎯 Priority Test Implementation Plan

### **HIGH Priority** (Critical for security/functionality)
1. Invalid credential combinations
2. Empty field validations
3. Email format validation
4. Error message accuracy
5. Account lockout protection

### **MEDIUM Priority** (Important for UX)
1. Form interaction edge cases
2. Browser compatibility
3. Network error handling
4. Session edge cases

### **LOW Priority** (Nice to have)
1. Performance under load
2. Accessibility edge cases
3. Advanced security scenarios

## 📊 Expected Error Behaviors

### **Known Error Messages:**
- "You have entered an incorrect email ID or password. Please check again and retry."
- Email verification prompts
- Account locked notifications

### **Expected Validations:**
- Client-side email format validation
- Server-side credential verification
- Rate limiting after multiple failures
- Proper error message display
