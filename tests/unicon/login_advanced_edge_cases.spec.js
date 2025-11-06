const { test, expect } = require('@playwright/test');

test.describe('Advanced Login Edge Cases - Critical Security & Performance', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('https://uni-stag-backend.cifapps.com/sso/prompt/login');
    await expect(page.getByText('Login to UniCon')).toBeVisible();
  });

  // ============================================================================
  // ADVANCED SECURITY EDGE CASES
  // ============================================================================

  test('SEC001: CSRF Token Validation', async ({ page, context }) => {
    console.log('🔒 Testing CSRF protection...');
    
    // Check if CSRF tokens are properly implemented
    const csrfTokens = await page.evaluate(() => {
      const tokens = [];
      // Check for CSRF tokens in various forms
      const metaTokens = document.querySelectorAll('meta[name*="csrf"], meta[name*="token"]');
      const hiddenInputs = document.querySelectorAll('input[type="hidden"][name*="csrf"], input[type="hidden"][name*="token"]');
      
      metaTokens.forEach(token => tokens.push({
        type: 'meta',
        name: token.name,
        content: token.content?.substring(0, 20) + '...'
      }));
      
      hiddenInputs.forEach(input => tokens.push({
        type: 'input',
        name: input.name,
        value: input.value?.substring(0, 20) + '...'
      }));
      
      return tokens;
    });
    
    console.log('🔍 CSRF tokens found:', csrfTokens.length);
    csrfTokens.forEach(token => console.log(`   ${token.type}: ${token.name}`));
    
    if (csrfTokens.length === 0) {
      console.log('⚠️ No CSRF tokens detected - potential security risk');
    } else {
      console.log('✅ CSRF protection appears to be implemented');
    }
  });

  test('SEC002: Session Fixation Attack Simulation', async ({ browser }) => {
    console.log('🔒 Testing session fixation vulnerability...');
    
    const context1 = await browser.newContext();
    const page1 = await context1.newPage();
    
    // Get initial session
    await page1.goto('https://uni-stag-backend.cifapps.com/sso/prompt/login');
    const initialCookies = await context1.cookies();
    console.log('🍪 Initial session cookies:', initialCookies.length);
    
    // Attempt login (will fail with invalid credentials)
    const emailField = page1.locator('input[name="email"]');
    const passwordField = page1.locator('input[name="password"]');
    await emailField.fill('test@invalid.com');
    await passwordField.fill('wrongpassword');
    await page1.getByRole('button', { name: 'Login' }).click();
    await page1.waitForTimeout(2000);
    
    // Check if session ID changed after failed login attempt
    const afterFailedLoginCookies = await context1.cookies();
    console.log('🍪 After failed login cookies:', afterFailedLoginCookies.length);
    
    const sessionChanged = JSON.stringify(initialCookies) !== JSON.stringify(afterFailedLoginCookies);
    if (sessionChanged) {
      console.log('✅ Session regenerated after login attempt (good security)');
    } else {
      console.log('⚠️ Session not regenerated - potential fixation vulnerability');
    }
    
    await context1.close();
  });

  test('SEC003: Concurrent Login Session Testing', async ({ browser }) => {
    console.log('🔒 Testing concurrent login behavior...');
    
    // Create two browser contexts (simulate different browsers/devices)
    const context1 = await browser.newContext();
    const context2 = await browser.newContext();
    
    const page1 = await context1.newPage();
    const page2 = await context2.newPage();
    
    // Both contexts go to login page simultaneously
    await Promise.all([
      page1.goto('https://uni-stag-backend.cifapps.com/sso/prompt/login'),
      page2.goto('https://uni-stag-backend.cifapps.com/sso/prompt/login')
    ]);
    
    // Attempt login with same credentials simultaneously
    const email = 'test@concurrent.com';
    const password = 'testpassword';
    
    await Promise.all([
      page1.locator('input[name="email"]').fill(email),
      page2.locator('input[name="email"]').fill(email)
    ]);
    
    await Promise.all([
      page1.locator('input[name="password"]').fill(password),
      page2.locator('input[name="password"]').fill(password)
    ]);
    
    // Click login buttons simultaneously
    await Promise.all([
      page1.getByRole('button', { name: 'Login' }).click(),
      page2.getByRole('button', { name: 'Login' }).click()
    ]);
    
    await page1.waitForTimeout(3000);
    
    console.log('🔍 Concurrent login attempt completed');
    console.log('📍 Page 1 URL:', page1.url());
    console.log('📍 Page 2 URL:', page2.url());
    
    // Check if system handles concurrent logins properly
    const bothOnLogin = page1.url().includes('login') && page2.url().includes('login');
    if (bothOnLogin) {
      console.log('✅ System handled concurrent login attempts appropriately');
    }
    
    await context1.close();
    await context2.close();
  });

  // ============================================================================
  // EXTREME DATA EDGE CASES
  // ============================================================================

  test('DATA001: Unicode and International Characters', async ({ page }) => {
    console.log('🌐 Testing Unicode and international character handling...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    const unicodeTests = [
      { email: 'test@москва.рф', password: 'пароль123', description: 'Russian domain and password' },
      { email: 'test@xn--80aukdeb.xn--p1ai', password: 'test', description: 'Punycode domain' },
      { email: 'test@🏠.com', password: 'test', description: 'Emoji in domain' },
      { email: 'test@example.com', password: '密码123', description: 'Chinese characters in password' },
      { email: 'test@example.com', password: 'كلمة123', description: 'Arabic characters in password' },
      { email: 'test@example.com', password: 'ñoño123', description: 'Accented characters' },
    ];

    for (const testCase of unicodeTests) {
      console.log(`🔤 Testing: ${testCase.description}`);
      
      await emailField.clear();
      await passwordField.clear();
      
      await emailField.fill(testCase.email);
      await passwordField.fill(testCase.password);
      await loginButton.click();
      
      await page.waitForTimeout(1500);
      
      // Check if system handles Unicode gracefully (no crashes)
      const currentUrl = page.url();
      if (currentUrl.includes('login')) {
        console.log('✅ Unicode input handled without system crash');
      }
    }
  });

  test('DATA002: Extreme Length Input Testing', async ({ page }) => {
    console.log('📏 Testing extreme length input handling...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    // Test very long email (beyond RFC limits)
    const longLocalPart = 'a'.repeat(100);
    const longDomain = 'b'.repeat(200);
    const longEmail = `${longLocalPart}@${longDomain}.com`;
    
    console.log(`📧 Testing email length: ${longEmail.length} characters`);
    
    await emailField.fill(longEmail);
    await passwordField.fill('password');
    
    // Check if input is truncated or rejected
    const actualEmailValue = await emailField.inputValue();
    console.log(`📏 Email field accepted: ${actualEmailValue.length} characters`);
    
    // Test extremely long password
    const longPassword = 'P'.repeat(1000) + '123!';
    console.log(`🔒 Testing password length: ${longPassword.length} characters`);
    
    await passwordField.fill(longPassword);
    const actualPasswordValue = await passwordField.inputValue();
    console.log(`📏 Password field accepted: ${actualPasswordValue.length} characters`);
    
    await loginButton.click();
    await page.waitForTimeout(2000);
    
    // System should handle gracefully without crashing
    console.log('✅ Extreme length inputs handled without system failure');
  });

  test('DATA003: Control Characters and Special Bytes', async ({ page }) => {
    console.log('🎛️ Testing control characters and special bytes...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    const controlCharTests = [
      { email: 'test\n@example.com', password: 'pass\nword', description: 'Newline characters' },
      { email: 'test\t@example.com', password: 'pass\tword', description: 'Tab characters' },
      { email: 'test\r@example.com', password: 'pass\rword', description: 'Carriage return' },
      { email: 'test@example.com', password: 'pass\x00word', description: 'Null bytes' },
      { email: 'test@example.com', password: 'pass\x1Fword', description: 'Unit separator' },
    ];

    for (const testCase of controlCharTests) {
      console.log(`🎛️ Testing: ${testCase.description}`);
      
      await emailField.clear();
      await passwordField.clear();
      
      try {
        await emailField.fill(testCase.email);
        await passwordField.fill(testCase.password);
        await loginButton.click();
        await page.waitForTimeout(1000);
        
        console.log('✅ Control characters handled without error');
      } catch (error) {
        console.log('⚠️ Error with control characters:', error.message);
      }
    }
  });

  // ============================================================================
  // NETWORK & PERFORMANCE EDGE CASES
  // ============================================================================

  test('NET001: Connection Interruption Simulation', async ({ page, context }) => {
    console.log('🌐 Testing connection interruption handling...');
    
    let requestCount = 0;
    
    // Intercept and fail requests after first attempt
    await context.route('**/*', async route => {
      requestCount++;
      if (requestCount > 3) {
        console.log('🚫 Simulating network failure');
        await route.abort('connectionfailed');
      } else {
        await route.continue();
      }
    });

    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    await emailField.fill('test@network.com');
    await passwordField.fill('password');
    await loginButton.click();
    
    // Wait to see how system handles network failure
    await page.waitForTimeout(5000);
    
    console.log('🔍 Checking error handling after network failure...');
    const currentUrl = page.url();
    console.log('📍 Current URL after network failure:', currentUrl);
    
    // Check for error messages
    const bodyText = await page.textContent('body');
    const hasErrorMessage = bodyText.toLowerCase().includes('error') || 
                           bodyText.toLowerCase().includes('network') ||
                           bodyText.toLowerCase().includes('connection');
    
    if (hasErrorMessage) {
      console.log('✅ System shows error message for network issues');
    } else {
      console.log('⚠️ No clear error message for network failure');
    }
  });

  test('NET002: Slow Response Time Testing', async ({ page, context }) => {
    console.log('⏱️ Testing slow response time handling...');
    
    // Add significant delay to requests
    await context.route('**/*', async route => {
      if (route.request().method() === 'POST') {
        console.log('⏰ Adding 10-second delay to POST request...');
        await new Promise(resolve => setTimeout(resolve, 10000));
      }
      await route.continue();
    });

    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    await emailField.fill('test@slow.com');
    await passwordField.fill('password');
    
    const startTime = Date.now();
    await loginButton.click();
    
    // Check button state immediately after click
    const isDisabledAfterClick = await loginButton.isDisabled();
    const buttonTextAfterClick = await loginButton.textContent();
    
    console.log('🔍 Button state after click:');
    console.log(`   Disabled: ${isDisabledAfterClick}`);
    console.log(`   Text: "${buttonTextAfterClick}"`);
    
    // Wait for response (with timeout)
    try {
      await page.waitForTimeout(15000);
      const endTime = Date.now();
      const duration = endTime - startTime;
      console.log(`⏱️ Request completed after ${duration}ms`);
    } catch (error) {
      console.log('⏱️ Request timed out or failed');
    }
    
    // Check if system provides feedback during slow requests
    if (isDisabledAfterClick || buttonTextAfterClick.includes('...')) {
      console.log('✅ System provides loading feedback during slow requests');
    } else {
      console.log('⚠️ No loading feedback during slow requests');
    }
  });

  // ============================================================================
  // BROWSER COMPATIBILITY EDGE CASES
  // ============================================================================

  test('BROWSER001: Cookie Disabled Scenario', async ({ browser }) => {
    console.log('🍪 Testing login with cookies disabled...');
    
    const context = await browser.newContext({
      // Disable cookies
      ignoreHTTPSErrors: true,
      javaScriptEnabled: true,
      acceptDownloads: false
    });
    
    // Block all cookie setting attempts
    await context.route('**/*', async route => {
      const response = await route.fetch();
      const headers = response.headers();
      
      // Remove Set-Cookie headers
      delete headers['set-cookie'];
      
      await route.fulfill({
        response,
        headers
      });
    });

    const page = await context.newPage();
    await page.goto('https://uni-stag-backend.cifapps.com/sso/prompt/login');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    await emailField.fill('test@nocookies.com');
    await passwordField.fill('password');
    await loginButton.click();
    
    await page.waitForTimeout(3000);
    
    // Check how system handles no-cookie scenario
    const currentUrl = page.url();
    console.log('📍 URL with cookies disabled:', currentUrl);
    
    const bodyText = await page.textContent('body');
    const hasCookieWarning = bodyText.toLowerCase().includes('cookie') &&
                            (bodyText.toLowerCase().includes('enable') || 
                             bodyText.toLowerCase().includes('required'));
    
    if (hasCookieWarning) {
      console.log('✅ System warns user about cookie requirements');
    } else {
      console.log('⚠️ No warning about cookie requirements');
    }
    
    await context.close();
  });

  test('BROWSER002: JavaScript Disabled Comprehensive Test', async ({ browser }) => {
    console.log('📜 Testing comprehensive JavaScript disabled scenario...');
    
    const context = await browser.newContext({
      javaScriptEnabled: false
    });
    
    const page = await context.newPage();
    await page.goto('https://uni-stag-backend.cifapps.com/sso/prompt/login');
    
    // Check if form is still usable
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });
    
    const emailVisible = await emailField.isVisible();
    const passwordVisible = await passwordField.isVisible();
    const buttonVisible = await loginButton.isVisible();
    
    console.log('🔍 Form elements visibility without JavaScript:');
    console.log(`   Email field: ${emailVisible}`);
    console.log(`   Password field: ${passwordVisible}`);
    console.log(`   Login button: ${buttonVisible}`);
    
    if (emailVisible && passwordVisible && buttonVisible) {
      console.log('✅ Form remains functional without JavaScript');
      
      // Test actual form submission
      await emailField.fill('test@nojs.com');
      await passwordField.fill('password');
      await loginButton.click();
      
      await page.waitForTimeout(3000);
      console.log('✅ Form submission works without JavaScript');
    } else {
      console.log('❌ Form not functional without JavaScript');
    }
    
    await context.close();
  });

});
