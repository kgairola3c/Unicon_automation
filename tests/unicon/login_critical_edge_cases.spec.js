const { test, expect } = require('@playwright/test');

test.describe('Critical Login Edge Cases - High Impact Scenarios', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('https://uni-stag-backend.cifapps.com/sso/prompt/login');
    await expect(page.getByText('Login to UniCon')).toBeVisible();
  });

  // ============================================================================
  // TIMING ATTACK EDGE CASES
  // ============================================================================

  test('TIMING001: Response Time Analysis for User Enumeration', async ({ page }) => {
    console.log('⏱️ Testing timing attack vulnerability (user enumeration)...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    const validEmailFormats = [
      'existing.user@company.com',  // Potentially existing format
      'admin@company.com',          // Common admin email
      'user@company.com',          // Generic user
    ];
    
    const invalidEmails = [
      'nonexistent@fakeDomain.xyz',
      'random@invalid.test',
      'fake@notreal.invalid',
    ];

    const responseTimes = {
      validFormat: [],
      invalidFormat: []
    };

    // Test valid format emails
    console.log('📊 Testing valid email format response times...');
    for (const email of validEmailFormats) {
      await emailField.fill(email);
      await passwordField.fill('wrongpassword123');
      
      const startTime = Date.now();
      await loginButton.click();
      await page.waitForTimeout(2000); // Wait for response
      const endTime = Date.now();
      
      const responseTime = endTime - startTime;
      responseTimes.validFormat.push(responseTime);
      console.log(`   ${email}: ${responseTime}ms`);
    }

    // Test invalid format emails  
    console.log('📊 Testing invalid email format response times...');
    for (const email of invalidEmails) {
      await emailField.fill(email);
      await passwordField.fill('wrongpassword123');
      
      const startTime = Date.now();
      await loginButton.click();
      await page.waitForTimeout(2000); // Wait for response
      const endTime = Date.now();
      
      const responseTime = endTime - startTime;
      responseTimes.invalidFormat.push(responseTime);
      console.log(`   ${email}: ${responseTime}ms`);
    }

    // Analyze timing differences
    const avgValidTime = responseTimes.validFormat.reduce((a, b) => a + b, 0) / responseTimes.validFormat.length;
    const avgInvalidTime = responseTimes.invalidFormat.reduce((a, b) => a + b, 0) / responseTimes.invalidFormat.length;
    const timingDifference = Math.abs(avgValidTime - avgInvalidTime);
    
    console.log(`📊 Average response times:`);
    console.log(`   Valid formats: ${avgValidTime.toFixed(2)}ms`);
    console.log(`   Invalid formats: ${avgInvalidTime.toFixed(2)}ms`);
    console.log(`   Difference: ${timingDifference.toFixed(2)}ms`);
    
    if (timingDifference > 200) { // 200ms threshold
      console.log('⚠️ Significant timing difference detected - potential user enumeration vulnerability');
    } else {
      console.log('✅ Timing differences within acceptable range');
    }
  });

  // ============================================================================
  // MEMORY & RESOURCE EXHAUSTION
  // ============================================================================

  test('RESOURCE001: Memory Exhaustion Attack Simulation', async ({ page }) => {
    console.log('💾 Testing memory exhaustion attack resistance...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    // Create extremely large data payload
    const largeData = 'X'.repeat(50000); // 50KB of data
    const hugePassword = 'P'.repeat(100000); // 100KB password
    
    console.log('📏 Testing with large data payload...');
    console.log(`   Email size: ${largeData.length} characters`);
    console.log(`   Password size: ${hugePassword.length} characters`);
    
    try {
      // Measure memory before
      const memoryBefore = await page.evaluate(() => {
        return performance.memory ? {
          used: performance.memory.usedJSHeapSize,
          total: performance.memory.totalJSHeapSize
        } : null;
      });
      
      await emailField.fill(`${largeData}@example.com`);
      await passwordField.fill(hugePassword);
      
      // Measure memory after
      const memoryAfter = await page.evaluate(() => {
        return performance.memory ? {
          used: performance.memory.usedJSHeapSize,
          total: performance.memory.totalJSHeapSize
        } : null;
      });
      
      if (memoryBefore && memoryAfter) {
        const memoryIncrease = memoryAfter.used - memoryBefore.used;
        console.log(`💾 Memory usage increase: ${(memoryIncrease / 1024 / 1024).toFixed(2)}MB`);
        
        if (memoryIncrease > 50 * 1024 * 1024) { // 50MB increase
          console.log('⚠️ Large memory increase detected - potential DoS vulnerability');
        }
      }
      
      await loginButton.click();
      await page.waitForTimeout(3000);
      
      console.log('✅ System handled large payload without crashing');
    } catch (error) {
      console.log('⚠️ Error handling large payload:', error.message);
    }
  });

  test('RESOURCE002: Rapid Request Flooding', async ({ page }) => {
    console.log('🌊 Testing rapid request flooding resistance...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    // Prepare form
    await emailField.fill('flood@test.com');
    await passwordField.fill('password');
    
    // Simulate rapid clicking/submission
    console.log('🚀 Sending rapid requests...');
    const startTime = Date.now();
    const requestPromises = [];
    
    for (let i = 0; i < 10; i++) {
      const promise = (async () => {
        try {
          await loginButton.click();
          return { success: true, attempt: i + 1 };
        } catch (error) {
          return { success: false, attempt: i + 1, error: error.message };
        }
      })();
      requestPromises.push(promise);
      
      // Small delay between requests
      await page.waitForTimeout(50);
    }
    
    const results = await Promise.all(requestPromises);
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`⏱️ 10 requests completed in ${duration}ms`);
    const successCount = results.filter(r => r.success).length;
    console.log(`✅ Successful requests: ${successCount}/10`);
    
    if (successCount === 10) {
      console.log('⚠️ All rapid requests processed - no flooding protection detected');
    } else {
      console.log('✅ Some requests blocked - flooding protection may be active');
    }
  });

  // ============================================================================
  // FORM STATE MANIPULATION EDGE CASES
  // ============================================================================

  test('STATE001: Form Field Injection Attack', async ({ page }) => {
    console.log('💉 Testing form field injection attacks...');
    
    // Inject additional form fields via JavaScript
    await page.evaluate(() => {
      const form = document.querySelector('form');
      if (form) {
        // Inject hidden admin field
        const adminField = document.createElement('input');
        adminField.type = 'hidden';
        adminField.name = 'isAdmin';
        adminField.value = 'true';
        form.appendChild(adminField);
        
        // Inject role field
        const roleField = document.createElement('input');
        roleField.type = 'hidden';
        roleField.name = 'role';
        roleField.value = 'administrator';
        form.appendChild(roleField);
        
        // Inject bypass field
        const bypassField = document.createElement('input');
        bypassField.type = 'hidden';
        bypassField.name = 'bypassAuth';
        bypassField.value = '1';
        form.appendChild(bypassField);
        
        return 'Injected fields';
      }
    });
    
    console.log('💉 Injected malicious form fields');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    await emailField.fill('malicious@attacker.com');
    await passwordField.fill('password');
    await loginButton.click();
    
    await page.waitForTimeout(3000);
    
    // Check if injected fields affected login behavior
    const currentUrl = page.url();
    console.log('📍 URL after injection attempt:', currentUrl);
    
    if (currentUrl.includes('dashboard') || currentUrl.includes('admin')) {
      console.log('🚨 CRITICAL: Field injection may have succeeded!');
    } else {
      console.log('✅ Field injection attack blocked/ignored');
    }
  });

  test('STATE002: Multiple Form Submission Race Condition', async ({ page }) => {
    console.log('🏃 Testing race condition in form submission...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    await emailField.fill('race@condition.com');
    await passwordField.fill('password');
    
    // Submit form multiple times simultaneously
    console.log('🏁 Triggering race condition...');
    const submission1 = loginButton.click();
    const submission2 = loginButton.click(); // Immediate second click
    const submission3 = loginButton.click(); // Immediate third click
    
    try {
      await Promise.all([submission1, submission2, submission3]);
      console.log('✅ Multiple submissions handled without error');
    } catch (error) {
      console.log('⚠️ Error in race condition test:', error.message);
    }
    
    await page.waitForTimeout(3000);
    
    // Check final state
    const finalUrl = page.url();
    console.log('📍 Final URL after race condition:', finalUrl);
  });

  // ============================================================================
  // ADVANCED INJECTION ATTACKS
  // ============================================================================

  test('INJECT001: Template Injection Attempts', async ({ page }) => {
    console.log('📄 Testing template injection vulnerabilities...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    const templatePayloads = [
      '{{7*7}}@example.com',           // Basic math expression
      '${7*7}@example.com',            // JavaScript template literal  
      '#{7*7}@example.com',            // Ruby interpolation
      '{%7*7%}@example.com',          // Jinja2 template
      '{{constructor.constructor("alert(1)")()}}@example.com', // JavaScript execution
      '{{config.items()}}@example.com', // Config exposure attempt
    ];

    for (const payload of templatePayloads) {
      console.log(`📄 Testing payload: ${payload}`);
      
      await emailField.clear();
      await passwordField.clear();
      
      await emailField.fill(payload);
      await passwordField.fill('password');
      await loginButton.click();
      
      await page.waitForTimeout(2000);
      
      // Check if template was executed (would show in error message)
      const pageContent = await page.textContent('body');
      if (pageContent.includes('49') || pageContent.includes('constructor')) {
        console.log('🚨 CRITICAL: Template injection may be possible!');
      } else {
        console.log('✅ Template injection blocked');
      }
    }
  });

  test('INJECT002: LDAP Injection Simulation', async ({ page }) => {
    console.log('🔍 Testing LDAP injection patterns...');
    
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    const ldapPayloads = [
      'admin@example.com)(cn=*',          // LDAP filter bypass
      'admin@example.com)(&(cn=*',        // Complex filter manipulation
      'admin@example.com)(|(cn=*',        // OR condition injection
      'admin@example.com)(objectClass=*', // Object class enumeration
      '*@example.com',                    // Wildcard search
      'admin@example.com)(mail=*@*',      // Mail attribute enumeration
    ];

    for (const payload of ldapPayloads) {
      console.log(`🔍 Testing LDAP payload: ${payload}`);
      
      await emailField.clear();
      await passwordField.clear();
      
      await emailField.fill(payload);
      await passwordField.fill('password');
      await loginButton.click();
      
      await page.waitForTimeout(2000);
      
      // Check response for signs of LDAP injection success
      const pageContent = await page.textContent('body');
      if (pageContent.toLowerCase().includes('ldap') || 
          pageContent.toLowerCase().includes('directory') ||
          pageContent.includes('objectClass')) {
        console.log('🚨 POTENTIAL: LDAP injection indicators found');
      } else {
        console.log('✅ LDAP injection blocked');
      }
    }
  });

  // ============================================================================
  // BROWSER FINGERPRINTING & EVASION
  // ============================================================================

  test('FINGERPRINT001: Bot Detection Evasion Test', async ({ page }) => {
    console.log('🤖 Testing bot detection mechanisms...');
    
    // Check for common bot detection methods
    const detectionResults = await page.evaluate(() => {
      const results = {};
      
      // Check for webdriver property
      results.webdriver = !!navigator.webdriver;
      
      // Check for common automation properties
      results.automation = !!(window.chrome && window.chrome.runtime && window.chrome.runtime.onConnect);
      
      // Check for headless indicators
      results.headless = !window.outerWidth || !window.outerHeight;
      
      // Check for plugin detection
      results.plugins = navigator.plugins.length === 0;
      
      // Check for language inconsistencies
      results.language = navigator.languages.length === 0;
      
      // Check for canvas fingerprinting
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.textAlign = 'left';
      ctx.fillText('Bot detection test', 2, 2);
      results.canvasFingerprint = canvas.toDataURL().length < 100;
      
      return results;
    });
    
    console.log('🔍 Bot detection analysis:');
    Object.entries(detectionResults).forEach(([key, value]) => {
      console.log(`   ${key}: ${value}`);
    });
    
    const botIndicators = Object.values(detectionResults).filter(v => v === true).length;
    console.log(`🤖 Bot indicators found: ${botIndicators}/6`);
    
    if (botIndicators > 3) {
      console.log('⚠️ High likelihood of bot detection');
    } else {
      console.log('✅ Low bot detection signature');
    }
    
    // Attempt login to see if bot detection affects it
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });

    await emailField.fill('bot@test.com');
    await passwordField.fill('password');
    await loginButton.click();
    
    await page.waitForTimeout(3000);
    
    // Check if CAPTCHA or additional verification appeared
    const pageContent = await page.textContent('body');
    const hasCaptcha = pageContent.toLowerCase().includes('captcha') || 
                      pageContent.toLowerCase().includes('verification') ||
                      pageContent.toLowerCase().includes('robot');
    
    if (hasCaptcha) {
      console.log('✅ Bot detection triggered additional verification');
    } else {
      console.log('⚠️ No additional verification despite bot indicators');
    }
  });

  // ============================================================================
  // MOBILE & TOUCH SPECIFIC EDGE CASES
  // ============================================================================

  test('MOBILE001: Mobile Viewport and Touch Simulation', async ({ browser }) => {
    console.log('📱 Testing mobile-specific edge cases...');
    
    // Create mobile context
    const context = await browser.newContext({
      viewport: { width: 375, height: 667 }, // iPhone SE
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
      hasTouch: true,
      isMobile: true
    });
    
    const page = await context.newPage();
    await page.goto('https://uni-stag-backend.cifapps.com/sso/prompt/login');
    
    // Check mobile responsiveness
    const emailField = page.locator('input[name="email"]');
    const passwordField = page.locator('input[name="password"]');
    const loginButton = page.getByRole('button', { name: 'Login' });
    
    // Check if elements are visible and accessible on mobile
    const elementsVisible = await Promise.all([
      emailField.isVisible(),
      passwordField.isVisible(),
      loginButton.isVisible()
    ]);
    
    console.log('📱 Mobile element visibility:', elementsVisible);
    
    // Test touch interactions
    await emailField.tap();
    await emailField.fill('mobile@test.com');
    
    await passwordField.tap();
    await passwordField.fill('password');
    
    // Simulate mobile keyboard affecting viewport
    console.log('⌨️ Simulating mobile keyboard appearance...');
    await page.setViewportSize({ width: 375, height: 300 }); // Keyboard reduces height
    
    // Check if login button is still accessible
    const buttonVisibleWithKeyboard = await loginButton.isVisible();
    console.log('⌨️ Login button visible with keyboard:', buttonVisibleWithKeyboard);
    
    await loginButton.tap();
    await page.waitForTimeout(2000);
    
    if (buttonVisibleWithKeyboard) {
      console.log('✅ Mobile form usable with virtual keyboard');
    } else {
      console.log('⚠️ Mobile usability issue with virtual keyboard');
    }
    
    await context.close();
  });

});
