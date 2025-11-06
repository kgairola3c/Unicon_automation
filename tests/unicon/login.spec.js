const { test, expect } = require('@playwright/test');

test.describe('Login Scenario - UniCon', () => {
  test('should complete login flow successfully', async ({ browser }) => {
    // Start with fresh context (no existing session) to test login flow
    const context = await browser.newContext();
    const page = await context.newPage();

    console.log('🚀 Starting login test scenario');
    
    // Step 1: Verify URL opens successfully
    console.log('Step 1: Navigating to login URL...');
    try {
      await page.goto('https://uni-stag-backend.cifapps.com/sso/prompt/login');
      console.log('✅ Step 1: PASS - Successfully navigated to login URL');
    } catch (error) {
      console.log('❌ Step 1: FAIL - Failed to navigate to login URL:', error.message);
      throw error;
    }
    
    // Step 2: Confirm "Login to UniCon" text is visible
    console.log('Step 2: Checking for "Login to UniCon" text...');
    try {
      await expect(page.getByText('Login to UniCon')).toBeVisible();
      console.log('✅ Step 2: PASS - "Login to UniCon" text is visible');
    } catch (error) {
      console.log('❌ Step 2: FAIL - "Login to UniCon" text not found');
      throw error;
    }
    
    // Step 3: Ensure Business Email and Password fields are available
    console.log('Step 3: Verifying email and password fields...');
    try {
      await expect(page.locator('#email')).toBeVisible();
      await expect(page.locator('#password')).toBeVisible();
      console.log('✅ Step 3: PASS - Business Email and Password fields are available');
    } catch (error) {
      console.log('❌ Step 3: FAIL - Business Email and/or Password fields not found');
      throw error;
    }
    
    // Step 4: Input login details and click Login button
    console.log('Step 4: Performing login...');
    // Using provided credentials for testing
    const email = 'kgairola@threecolts.com';
    const password = 'Password@123';
    
    await page.fill('#email', email);
    await page.fill('#password', password);
    await page.click('#submit-btn');
    console.log('✅ Step 4: Login credentials entered and login button clicked');
    
    // Step 5: Verify redirection to dashboard
    console.log('Step 5: Verifying dashboard redirection...');
    try {
      await page.waitForURL('https://unicon-stag.cifapps.com/panel/68b7f4413da9e530a8073cc2/dashboard');
      await expect(page).toHaveURL('https://unicon-stag.cifapps.com/panel/68b7f4413da9e530a8073cc2/dashboard');
      console.log('✅ Step 5: PASS - Successfully redirected to dashboard');
    } catch (error) {
      console.log('❌ Step 5: FAIL - Dashboard redirection unsuccessful');
      throw error;
    }
    
    // Step 6: Verify "Welcome" text is displayed
    console.log('Step 6: Checking for Welcome text...');
    try {
      await expect(page.locator('text=Welcome')).toBeVisible();
      console.log('✅ Step 6: PASS - "Welcome" text is displayed on dashboard');
    } catch (error) {
      console.log('❌ Step 6: FAIL - "Welcome" text not found on dashboard');
      throw error;
    }
    
    console.log('🎉 All login test steps completed successfully!');
    
    await context.close();
  });
});