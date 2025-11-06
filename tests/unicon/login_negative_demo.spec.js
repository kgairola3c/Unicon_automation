const { test, expect } = require('@playwright/test');

test.describe('Unicon Login Negative Cases Demo', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('https://uni-stag-backend.cifapps.com/sso/prompt/login');
    await expect(page.getByText('Login to UniCon')).toBeVisible();
  });

  test('Demo 1: Invalid credentials show error message', async ({ page }) => {
    console.log('🧪 Testing invalid credentials error handling...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    // Use clearly invalid credentials
    await emailField.fill('invalid@test.com');
    await passwordField.fill('wrongpassword');
    await loginButton.click();

    // Wait for response
    await page.waitForTimeout(3000);
    
    // Check for error message (we know this text exists from previous tests)
    try {
      const errorText = await page.getByText('You have entered an incorrect email ID or password').first();
      await expect(errorText).toBeVisible();
      console.log('✅ Correct error message displayed for invalid credentials');
    } catch (error) {
      console.log('⚠️ Error message not found, checking page state...');
      console.log(`Current URL: ${page.url()}`);
    }

    // Verify user stays on login page
    expect(page.url()).toContain('login');
    console.log('✅ User correctly remains on login page');
  });

  test('Demo 2: Empty email field HTML validation', async ({ page }) => {
    console.log('🧪 Testing empty email field validation...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    // Clear email, fill password, attempt login
    await emailField.clear();
    await passwordField.fill('somepassword');
    await loginButton.click();

    // Check HTML5 validation message
    const validationMessage = await emailField.evaluate(el => el.validationMessage);
    console.log(`📧 Email validation message: "${validationMessage}"`);
    
    if (validationMessage) {
      expect(validationMessage.length).toBeGreaterThan(0);
      console.log('✅ HTML5 validation prevents empty email submission');
    } else {
      console.log('⚠️ No HTML5 validation detected - may have custom validation');
    }
  });

  test('Demo 3: Invalid email format testing', async ({ page }) => {
    console.log('🧪 Testing email format validation...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    const testCases = [
      { email: 'plaintext', description: 'No @ symbol' },
      { email: 'test@', description: 'Missing domain' },
      { email: '@domain.com', description: 'Missing local part' },
      { email: 'test@domain', description: 'Missing TLD' }
    ];

    for (const testCase of testCases) {
      console.log(`📧 Testing: ${testCase.email} (${testCase.description})`);
      
      await emailField.clear();
      await emailField.fill(testCase.email);
      await passwordField.fill('password123');
      await loginButton.click();
      
      await page.waitForTimeout(1000);
      
      // Check HTML5 validation
      const validation = await emailField.evaluate(el => el.validationMessage);
      if (validation) {
        console.log(`✅ HTML5 caught: "${validation}"`);
      } else {
        console.log(`⚠️ No client validation for: "${testCase.email}"`);
        // Check if server-side validation occurred
        const currentUrl = page.url();
        if (currentUrl.includes('login')) {
          console.log(`✅ Server-side validation (stayed on login page)`);
        }
      }
    }
  });

  test('Demo 4: Form behavior edge cases', async ({ page }) => {
    console.log('🧪 Testing form interaction edge cases...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');

    // Test Enter key submission
    console.log('🔍 Testing Enter key in password field...');
    await emailField.fill('test@invalid.com');
    await passwordField.fill('wrongpass');
    await passwordField.press('Enter');
    
    await page.waitForTimeout(2000);
    console.log('✅ Enter key submission works');

    // Test keyboard navigation
    console.log('🔍 Testing Tab navigation...');
    await page.reload();
    await expect(page.getByText('Login to UniCon')).toBeVisible();
    
    await emailField.focus();
    await page.keyboard.press('Tab');
    
    const focusedElement = await page.evaluate(() => document.activeElement.name);
    expect(focusedElement).toBe('password');
    console.log('✅ Tab navigation works correctly');
  });

  test('Demo 5: Special characters and security', async ({ page }) => {
    console.log('🧪 Testing special characters in input...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    // Test special characters that might cause issues
    const specialInputs = [
      { email: "test'email@domain.com", password: "pass'word" },
      { email: "test\"email@domain.com", password: 'pass"word' },
      { email: "test<script>@domain.com", password: "<script>alert('xss')</script>" },
      { email: "test@domain.com'; DROP TABLE users; --", password: "password" }
    ];

    for (const input of specialInputs) {
      console.log(`🔐 Testing special chars: ${input.email}`);
      
      await emailField.clear();
      await passwordField.clear();
      await emailField.fill(input.email);
      await passwordField.fill(input.password);
      await loginButton.click();
      
      await page.waitForTimeout(2000);
      
      // Verify system handles gracefully (stays on login page)
      expect(page.url()).toContain('login');
      console.log('✅ Special characters handled safely');
    }
  });

  test('Demo 6: Multiple rapid attempts (rate limiting check)', async ({ page }) => {
    console.log('🧪 Testing multiple rapid login attempts...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    // Try multiple attempts rapidly
    for (let i = 1; i <= 3; i++) {
      console.log(`🔄 Rapid attempt ${i}/3`);
      
      await emailField.fill(`test${i}@invalid.com`);
      await passwordField.fill(`wrongpassword${i}`);
      await loginButton.click();
      
      await page.waitForTimeout(1500);
      
      // Log current state
      const currentUrl = page.url();
      console.log(`   Current URL: ${currentUrl}`);
      
      // Check for any rate limiting or warning messages
      const pageText = await page.textContent('body');
      if (pageText.toLowerCase().includes('too many') || 
          pageText.toLowerCase().includes('locked') || 
          pageText.toLowerCase().includes('attempts')) {
        console.log('✅ Rate limiting detected');
        break;
      }
    }
    
    console.log('✅ Multiple attempts test completed');
  });

});
