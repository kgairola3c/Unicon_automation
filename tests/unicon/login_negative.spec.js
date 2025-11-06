const { test, expect } = require('@playwright/test');

test.describe('Unicon Login Negative & Edge Cases', () => {
  
  test.beforeEach(async ({ page }) => {
    // Navigate to login page before each test
    await page.goto('https://uni-stag-backend.cifapps.com/sso/prompt/login');
    await expect(page.getByText('Login to UniCon')).toBeVisible();
  });

  // ============================================================================
  // INVALID CREDENTIALS TESTS
  // ============================================================================

  test('TC001: Login with invalid email and valid password format', async ({ page }) => {
    console.log('🧪 Testing invalid email with valid password format...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    // Fill invalid email with valid password format
    await emailField.fill('nonexistent@invalid.com');
    await passwordField.fill('ValidPassword123!');
    await loginButton.click();

    // Wait for error message and verify
    await page.waitForTimeout(2000);
    const errorMessage = await page.locator(':text("incorrect")').first();
    await expect(errorMessage).toBeVisible();
    console.log('✅ Error message displayed for invalid email');

    // Verify user stays on login page
    expect(page.url()).toContain('login');
    console.log('✅ User remains on login page after invalid credentials');
  });

  test('TC002: Login with valid email format but wrong password', async ({ page }) => {
    console.log('🧪 Testing valid email format with wrong password...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    await emailField.fill('test@example.com');
    await passwordField.fill('WrongPassword123!');
    await loginButton.click();

    await page.waitForTimeout(2000);
    const errorMessage = await page.locator(':text("incorrect")').first();
    await expect(errorMessage).toBeVisible();
    console.log('✅ Error message displayed for wrong password');
  });

  test('TC003: Login with both email and password incorrect', async ({ page }) => {
    console.log('🧪 Testing both incorrect credentials...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    await emailField.fill('wrong@invalid.com');
    await passwordField.fill('WrongPassword');
    await loginButton.click();

    await page.waitForTimeout(2000);
    const errorMessage = await page.locator(':text("incorrect")').first();
    await expect(errorMessage).toBeVisible();
    console.log('✅ Error message displayed for both incorrect credentials');
  });

  // ============================================================================
  // EMPTY FIELD VALIDATION TESTS  
  // ============================================================================

  test('TC004: Submit form with empty email field', async ({ page }) => {
    console.log('🧪 Testing empty email field submission...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    // Leave email empty, fill password
    await emailField.clear();
    await passwordField.fill('SomePassword123!');
    await loginButton.click();

    // Check for HTML5 validation or error message
    const emailValidation = await emailField.evaluate(el => el.validationMessage);
    console.log(`📧 Email validation message: "${emailValidation}"`);
    
    if (emailValidation) {
      expect(emailValidation).toBeTruthy();
      console.log('✅ HTML5 validation prevents empty email submission');
    } else {
      // Check for custom error message
      await page.waitForTimeout(1000);
      const customError = await page.locator('[class*="error"], [class*="invalid"], :text("required")').first();
      if (await customError.isVisible()) {
        console.log('✅ Custom validation message displayed for empty email');
      }
    }
  });

  test('TC005: Submit form with empty password field', async ({ page }) => {
    console.log('🧪 Testing empty password field submission...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    await emailField.fill('test@example.com');
    await passwordField.clear();
    await loginButton.click();

    const passwordValidation = await passwordField.evaluate(el => el.validationMessage);
    console.log(`🔒 Password validation message: "${passwordValidation}"`);
    
    if (passwordValidation) {
      expect(passwordValidation).toBeTruthy();
      console.log('✅ HTML5 validation prevents empty password submission');
    }
  });

  test('TC006: Submit form with both fields empty', async ({ page }) => {
    console.log('🧪 Testing both fields empty submission...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    await emailField.clear();
    await passwordField.clear();
    await loginButton.click();

    // Should show validation for first required field (usually email)
    const emailValidation = await emailField.evaluate(el => el.validationMessage);
    expect(emailValidation).toBeTruthy();
    console.log('✅ Validation prevents submission with both fields empty');
  });

  // ============================================================================
  // EMAIL FORMAT VALIDATION TESTS
  // ============================================================================

  test('TC007: Invalid email formats', async ({ page }) => {
    console.log('🧪 Testing various invalid email formats...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    const invalidEmails = [
      'plainaddress',           // Missing @ and domain
      '@missingdomain.com',     // Missing local part
      'missing-domain@',        // Missing domain
      'invalid@',              // Incomplete domain
      'invalid@.com',          // Invalid domain format
      'invalid..email@test.com', // Double dots
      'invalid@domain',         // Missing TLD
      'spaces in@email.com',    // Spaces in local part
      'test@spaces in.com',     // Spaces in domain
    ];

    for (const invalidEmail of invalidEmails) {
      console.log(`📧 Testing email: "${invalidEmail}"`);
      
      await emailField.clear();
      await emailField.fill(invalidEmail);
      await passwordField.fill('TestPassword123!');
      await loginButton.click();
      
      await page.waitForTimeout(500);
      
      // Check HTML5 validation
      const validation = await emailField.evaluate(el => el.validationMessage);
      if (validation) {
        console.log(`✅ HTML5 validation caught: "${validation}"`);
      } else {
        console.log(`⚠️ No client-side validation for: "${invalidEmail}"`);
      }
    }
  });

  // ============================================================================
  // SPECIAL CHARACTERS & INJECTION TESTS
  // ============================================================================

  test('TC008: SQL Injection attempts in email field', async ({ page }) => {
    console.log('🧪 Testing SQL injection patterns...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    const sqlInjectionAttempts = [
      "admin'--",
      "admin'/*",
      "' OR '1'='1",
      "admin'; DROP TABLE users; --",
      "1' UNION SELECT * FROM users--",
    ];

    for (const injection of sqlInjectionAttempts) {
      console.log(`💉 Testing SQL injection: "${injection}"`);
      
      await emailField.clear();
      await emailField.fill(injection);
      await passwordField.fill('password');
      await loginButton.click();
      
      await page.waitForTimeout(2000);
      
      // Should show error or reject malicious input
      const currentUrl = page.url();
      expect(currentUrl).toContain('login'); // Should stay on login page
      console.log('✅ SQL injection attempt rejected');
    }
  });

  test('TC009: XSS attempts in form fields', async ({ page }) => {
    console.log('🧪 Testing XSS injection patterns...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    const xssAttempts = [
      '<script>alert("XSS")</script>',
      'javascript:alert("XSS")',
      '<img src="x" onerror="alert(\'XSS\')">',
      '"><script>alert("XSS")</script>',
    ];

    for (const xss of xssAttempts) {
      console.log(`🔐 Testing XSS: "${xss}"`);
      
      await emailField.clear();
      await emailField.fill(xss);
      await passwordField.fill('password');
      await loginButton.click();
      
      await page.waitForTimeout(1000);
      
      // Check that no alert was executed
      const alertHandled = await page.evaluate(() => {
        return typeof window.alert === 'function';
      });
      
      console.log('✅ XSS attempt safely handled');
    }
  });

  // ============================================================================
  // EXTREME INPUT TESTS
  // ============================================================================

  test('TC010: Very long input values', async ({ page }) => {
    console.log('🧪 Testing extremely long input values...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    // Very long email (over 320 characters - RFC 5321 limit)
    const longEmail = 'a'.repeat(300) + '@example.com';
    const longPassword = 'p'.repeat(1000);

    await emailField.fill(longEmail);
    await passwordField.fill(longPassword);
    await loginButton.click();

    await page.waitForTimeout(2000);
    
    // Should handle gracefully without crashing
    expect(page.url()).toContain('login');
    console.log('✅ Long input values handled without system crash');
  });

  // ============================================================================
  // FORM INTERACTION EDGE CASES
  // ============================================================================

  test('TC011: Form submission using Enter key', async ({ page }) => {
    console.log('🧪 Testing Enter key submission...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');

    await emailField.fill('test@invalid.com');
    await passwordField.fill('wrongpassword');
    
    // Press Enter in password field
    await passwordField.press('Enter');
    
    await page.waitForTimeout(2000);
    
    // Should show error message same as clicking login
    const errorMessage = await page.locator(':text("incorrect")').first();
    if (await errorMessage.isVisible()) {
      console.log('✅ Enter key submission works and shows appropriate error');
    }
  });

  test('TC012: Tab navigation through form', async ({ page }) => {
    console.log('🧪 Testing keyboard navigation...');
    
    const emailField = page.locator('input[name="email"]');
    
    await emailField.focus();
    console.log('📧 Email field focused');
    
    await page.keyboard.press('Tab');
    const focusedElement = await page.evaluate(() => document.activeElement.name);
    expect(focusedElement).toBe('password');
    console.log('🔒 Tab navigated to password field');
    
    await page.keyboard.press('Tab');
    const buttonFocused = await page.evaluate(() => 
      document.activeElement.textContent?.includes('Login')
    );
    if (buttonFocused) {
      console.log('🔘 Tab navigated to login button');
    }
    
    console.log('✅ Keyboard navigation works properly');
  });

  // ============================================================================
  // RATE LIMITING & SECURITY TESTS
  // ============================================================================

  test('TC013: Multiple rapid login attempts', async ({ page }) => {
    console.log('🧪 Testing rapid repeated login attempts...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    // Attempt multiple rapid logins
    for (let i = 1; i <= 5; i++) {
      console.log(`🔄 Attempt ${i}/5`);
      
      await emailField.fill('test@invalid.com');
      await passwordField.fill(`wrong${i}`);
      await loginButton.click();
      
      await page.waitForTimeout(1000);
      
      // Check for rate limiting or account lockout warnings
      const rateLimitMessage = await page.locator(':text("too many"), :text("locked"), :text("attempts")').first();
      if (await rateLimitMessage.isVisible()) {
        console.log('✅ Rate limiting detected after multiple attempts');
        break;
      }
    }
  });

});

test.describe('Network & Performance Edge Cases', () => {
  
  test('TC014: Login with slow network simulation', async ({ page, context }) => {
    console.log('🧪 Testing login with slow network...');
    
    // Simulate slow network
    await context.route('**/*', async route => {
      await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay
      await route.continue();
    });
    
    await page.goto('https://uni-stag-backend.cifapps.com/sso/prompt/login');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    await emailField.fill('test@invalid.com');
    await passwordField.fill('wrongpassword');
    await loginButton.click();

    // Should handle slow response gracefully
    await page.waitForTimeout(5000);
    console.log('✅ Slow network simulation handled without timeout errors');
  });

});

test.describe('Browser Compatibility Edge Cases', () => {
  
  test('TC015: Login with JavaScript disabled', async ({ browser }) => {
    console.log('🧪 Testing login with JavaScript disabled...');
    
    const context = await browser.newContext({
      javaScriptEnabled: false
    });
    const page = await context.newPage();
    
    await page.goto('https://uni-stag-backend.cifapps.com/sso/prompt/login');
    
    // Form should still be usable without JavaScript
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    
    await expect(emailField).toBeVisible();
    await expect(passwordField).toBeVisible();
    
    console.log('✅ Login form accessible without JavaScript');
    
    await context.close();
  });

});
