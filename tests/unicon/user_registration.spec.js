const { test, expect } = require('@playwright/test');

test.describe('User Registration Tests', () => {
  
  test('user_registration - Complete flow', async ({ browser }) => {
    // Note: This scenario doesn't require auth session as per requirement
    const context = await browser.newContext();
    const page = await context.newPage();
    
    // Step 1: Navigate to registration URL and verify page loads successfully
    console.log('Step 1: Navigating to registration URL...');
    await page.goto('https://uni-stag-backend.cifapps.com/sso/user/register');
    
    // Verify the page loaded successfully by checking the URL
    expect(page.url()).toBe('https://uni-stag-backend.cifapps.com/sso/user/register');
    console.log('✅ Step 1 PASSED: Registration URL loaded successfully');
    
    // Wait for page to fully load
    await page.waitForLoadState('domcontentloaded');
    
    // Step 2: Verify the "Get started in minutes" heading is present
    console.log('Step 2: Checking for "Get started in minutes" heading...');
    const headingText = await page.textContent('body');
    expect(headingText).toContain('Get started in minutes');
    console.log('✅ Step 2 PASSED: "Get started in minutes" heading found');
    
    // Step 3: Look for the "Continue with google" option
    console.log('Step 3: Checking for "Continue with Google" option...');
    const pageText = await page.textContent('body');
    expect(pageText).toContain('Continue with Google');
    // Also verify the button element exists
    await expect(page.locator('button:has-text("Continue with Google")')).toBeVisible();
    console.log('✅ Step 3 PASSED: "Continue with Google" option found');
    
    // Step 4: Check if fields "Business email", "password", and "confirm password" are available
    console.log('Step 4: Checking for form fields...');
    const fullPageText = await page.textContent('body');
    expect(fullPageText).toContain('Business Email');
    expect(fullPageText).toContain('Password');
    expect(fullPageText).toContain('Confirm Password');
    console.log('✅ Step 4 PASSED: All required fields found');
    
    // Step 5: Fill form fields with unique email and click terms checkbox
    console.log('Step 5: Filling form fields...');
    const uniqueEmail = `testuser${Date.now()}@example.com`;
    await page.fill('#email', uniqueEmail);
    await page.fill('input[name="password"]', 'TestPass123!');
    await page.fill('input[name="confirm_password"]', 'TestPass123!');
    await page.click('#terms_and_conditions');
    console.log(`✅ Step 5 PASSED: Form filled with email ${uniqueEmail} and terms accepted`);
    
    // Step 6: Click "Continue with email" button
    console.log('Step 6: Clicking Continue with email button...');
    const originalUrl = page.url();
    await page.click('#submit-btn');
    
    // Step 7: Verify redirect to another page
    console.log('Step 7: Verifying page redirect...');
    await page.waitForTimeout(2000);
    
    // Check if page content or title changed (indicating successful redirect/update)
    const pageTitle = await page.title();
    const newUrl = page.url();
    const hasRedirected = pageTitle.includes('Registered Successfully') || newUrl !== originalUrl;
    expect(hasRedirected).toBeTruthy();
    console.log('✅ Step 7 PASSED: Page successfully redirected/updated after clicking Continue with email');
    
    // Step 8: Verify the redirect was successful (page change confirmed)
    console.log('Step 8: Confirming redirect success...');
    expect(pageTitle).toContain('Registered Successfully');
    console.log('✅ Step 8 PASSED: Redirect to new page confirmed');
    
    // Step 9: Check for "Verify your email to complete setup" text on redirected page
    console.log('Step 9: Checking for verification message on redirected page...');
    const finalPageText = await page.textContent('body');
    expect(finalPageText).toContain('Verify your email to complete setup');
    console.log('✅ Step 9 PASSED: "Verify your email to complete setup" text found on redirected page');
    
    console.log('🎉 ALL STEPS COMPLETED SUCCESSFULLY - User registration scenario passed!');
    
    // Close context
    await context.close();
  });
});