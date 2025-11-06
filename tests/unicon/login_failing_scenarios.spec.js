const { test, expect } = require('@playwright/test');

test.describe('Login Failing Scenarios - Demonstrating System Weaknesses', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('https://uni-stag-backend.cifapps.com/sso/prompt/login');
    await expect(page.getByText('Login to UniCon')).toBeVisible();
  });

  test('FAILING TEST: Expect client-side email validation (will fail)', async ({ page }) => {
    console.log('❌ This test EXPECTS to fail - demonstrating missing client-side validation');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    // Fill invalid email format
    await emailField.fill('invalid-email-format');
    await passwordField.fill('somepassword');
    await loginButton.click();

    // This SHOULD fail because there's no client-side validation
    const validationMessage = await emailField.evaluate(el => el.validationMessage);
    
    try {
      // This expectation WILL FAIL because no HTML5 validation exists
      expect(validationMessage).toBeTruthy();
      console.log('✅ Unexpectedly found validation!');
    } catch (error) {
      console.log('❌ EXPECTED FAILURE: No client-side email validation found');
      console.log(`   Validation message: "${validationMessage}"`);
      throw new Error('DEMONSTRATION: Client-side validation is missing - this is expected to fail');
    }
  });

  test('FAILING TEST: Expect rate limiting after rapid attempts (will fail)', async ({ page }) => {
    console.log('❌ This test EXPECTS to fail - demonstrating missing rate limiting');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    // Make 5 rapid failed attempts
    for (let i = 1; i <= 5; i++) {
      await emailField.fill(`test${i}@invalid.com`);
      await passwordField.fill(`wrong${i}`);
      await loginButton.click();
      await page.waitForTimeout(500); // Very rapid attempts
    }

    // Check for rate limiting message
    const pageContent = await page.textContent('body');
    const rateLimitingDetected = pageContent.toLowerCase().includes('too many') || 
                               pageContent.toLowerCase().includes('rate limit') ||
                               pageContent.toLowerCase().includes('locked');
    
    try {
      // This expectation WILL FAIL because no rate limiting is implemented
      expect(rateLimitingDetected).toBe(true);
      console.log('✅ Unexpectedly found rate limiting!');
    } catch (error) {
      console.log('❌ EXPECTED FAILURE: No rate limiting detected after 5 rapid attempts');
      throw new Error('DEMONSTRATION: Rate limiting is missing - this is expected to fail');
    }
  });

  test('FAILING TEST: Expect loading state during form submission (will fail)', async ({ page }) => {
    console.log('❌ This test EXPECTS to fail - demonstrating missing loading states');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    await emailField.fill('test@invalid.com');
    await passwordField.fill('wrongpassword');
    
    // Click login and immediately check for loading state
    await loginButton.click();
    
    // Check if button becomes disabled or shows loading state
    const isDisabled = await loginButton.isDisabled();
    const buttonText = await loginButton.textContent();
    const hasLoadingIndicator = buttonText.includes('Loading') || 
                               buttonText.includes('...') ||
                               isDisabled;
    
    try {
      // This expectation WILL FAIL because no loading state is shown
      expect(hasLoadingIndicator).toBe(true);
      console.log('✅ Unexpectedly found loading state!');
    } catch (error) {
      console.log('❌ EXPECTED FAILURE: No loading state detected during form submission');
      console.log(`   Button disabled: ${isDisabled}`);
      console.log(`   Button text: "${buttonText}"`);
      throw new Error('DEMONSTRATION: Loading state feedback is missing - this is expected to fail');
    }
  });

  test('FAILING TEST: Expect password visibility toggle (will fail)', async ({ page }) => {
    console.log('❌ This test EXPECTS to fail - demonstrating missing password visibility toggle');
    
    // Look for password visibility toggle button
    const toggleButtons = await page.locator('button:has-text("Show"), button:has-text("Hide"), [aria-label*="password visibility"], [class*="eye"], [class*="show-password"]').all();
    
    try {
      // This expectation WILL FAIL because no password toggle exists
      expect(toggleButtons.length).toBeGreaterThan(0);
      console.log('✅ Unexpectedly found password toggle!');
    } catch (error) {
      console.log('❌ EXPECTED FAILURE: No password visibility toggle found');
      console.log(`   Toggle buttons found: ${toggleButtons.length}`);
      throw new Error('DEMONSTRATION: Password visibility toggle is missing - this is expected to fail');
    }
  });

  test('FAILING TEST: Expect CAPTCHA after multiple failures (will fail)', async ({ page }) => {
    console.log('❌ This test EXPECTS to fail - demonstrating missing CAPTCHA protection');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    // Simulate multiple failed attempts that should trigger CAPTCHA
    for (let i = 1; i <= 7; i++) {
      await emailField.fill(`attacker${i}@malicious.com`);
      await passwordField.fill(`bruteforce${i}`);
      await loginButton.click();
      await page.waitForTimeout(1000);
    }

    // Look for CAPTCHA elements
    const captchaElements = await page.locator('[class*="captcha"], [id*="captcha"], iframe[src*="captcha"], [class*="recaptcha"]').all();
    
    try {
      // This expectation WILL FAIL because no CAPTCHA is implemented
      expect(captchaElements.length).toBeGreaterThan(0);
      console.log('✅ Unexpectedly found CAPTCHA!');
    } catch (error) {
      console.log('❌ EXPECTED FAILURE: No CAPTCHA protection detected after 7 failed attempts');
      console.log(`   CAPTCHA elements found: ${captchaElements.length}`);
      throw new Error('DEMONSTRATION: CAPTCHA protection is missing - this is expected to fail');
    }
  });

  test('FAILING TEST: Expect proper error handling for network issues (simulated)', async ({ page, context }) => {
    console.log('❌ This test EXPECTS to fail - demonstrating limited network error handling');
    
    // Simulate network failure
    await context.route('**/login*', async route => {
      await route.abort('failed');
    });

    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    await emailField.fill('test@example.com');
    await passwordField.fill('password123');
    await loginButton.click();
    
    await page.waitForTimeout(3000);

    // Check for user-friendly network error message
    const errorElements = await page.locator(':text("network"), :text("connection"), :text("offline"), :text("try again")').all();
    
    try {
      // This expectation WILL FAIL because network error handling may be limited
      expect(errorElements.length).toBeGreaterThan(0);
      console.log('✅ Unexpectedly found network error handling!');
    } catch (error) {
      console.log('❌ EXPECTED FAILURE: No user-friendly network error message detected');
      console.log(`   Network error elements found: ${errorElements.length}`);
      throw new Error('DEMONSTRATION: Network error handling is limited - this is expected to fail');
    }
  });

  test('FAILING TEST: Expect accessibility features (will fail)', async ({ page }) => {
    console.log('❌ This test EXPECTS to fail - demonstrating missing accessibility features');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');

    // Check for proper ARIA labels and associations
    const emailAriaLabel = await emailField.getAttribute('aria-label');
    const passwordAriaLabel = await passwordField.getAttribute('aria-label');
    const emailLabelledBy = await emailField.getAttribute('aria-labelledby');
    const passwordLabelledBy = await passwordField.getAttribute('aria-labelledby');

    const hasProperAccessibility = !!(emailAriaLabel || emailLabelledBy) && 
                                  !!(passwordAriaLabel || passwordLabelledBy);
    
    try {
      // This expectation WILL FAIL if accessibility features are missing
      expect(hasProperAccessibility).toBe(true);
      console.log('✅ Unexpectedly found proper accessibility features!');
    } catch (error) {
      console.log('❌ EXPECTED FAILURE: Missing proper accessibility features');
      console.log(`   Email aria-label: "${emailAriaLabel}"`);
      console.log(`   Password aria-label: "${passwordAriaLabel}"`);
      console.log(`   Email aria-labelledby: "${emailLabelledBy}"`);
      console.log(`   Password aria-labelledby: "${passwordLabelledBy}"`);
      throw new Error('DEMONSTRATION: Accessibility features are missing - this is expected to fail');
    }
  });

});
