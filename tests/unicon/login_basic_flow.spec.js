const { test, expect } = require('@playwright/test');

const PROJECT_NAME = 'unicon';
const SESSION_PATH = `auth/${PROJECT_NAME}/session.json`;

test.describe('Login Basic Flow', () => {
  test('should login successfully with valid credentials - login_basic_flow', async ({ browser }) => {
    test.setTimeout(300000); // 5 minutes for manual login if needed
    
    // Try to load existing session first
    let context;
    try {
      context = await browser.newContext({ storageState: SESSION_PATH });
      console.log('✅ Loading existing session');
    } catch (error) {
      console.log('⚠️ No existing session found, will require manual login');
      context = await browser.newContext();
    }
    const page = await context.newPage();

    try {
      console.log('🚀 Step 1: Navigate to the Unicon application URL');
      await page.goto('https://unicon-stag.cifapps.com/panel/68b7f4413da9e530a8073cc2/dashboard', {
        waitUntil: 'networkidle',
        timeout: 60000
      });
      console.log('✅ Navigation successful');

      console.log('🔍 Step 2: Verify login page is displayed with email and password fields');
      
      // Check if redirected to login page
      const loginHeading = await page.locator('text=Login to UniCon').isVisible();
      if (loginHeading) {
        console.log('✅ Login page detected');
        
        // Step 2: Verify email and password fields are present and functional
        await expect(page.locator('#email')).toBeVisible();
        await expect(page.locator('#email')).toBeEditable();
        console.log('✅ Email field verified and functional');
        
        await expect(page.locator('#password')).toBeVisible();
        await expect(page.locator('#password')).toBeEditable();
        console.log('✅ Password field verified and functional');
        
        await expect(page.locator('#submit-btn')).toBeVisible();
        await expect(page.locator('#submit-btn')).toBeEnabled();
        console.log('✅ Login button verified and functional');

        console.log('📋 Manual Login Required:');
        console.log('   • Please enter valid credentials manually');
        console.log('   • Email field selector: #email');
        console.log('   • Password field selector: #password');
        console.log('   • Login button selector: #submit-btn');
        console.log('   • Complete the login and wait for dashboard');
        
        // Wait for successful login (user will do this manually)
        console.log('⏳ Waiting for successful login...');
        await page.waitForURL('**/dashboard', { 
          timeout: 300000, // 5 minutes
          waitUntil: 'networkidle' 
        });
        
        console.log('✅ Step 6: User successfully logged in');
        console.log('✅ Step 7: Redirected to dashboard');
        
        // Step 8: Verify dashboard is displayed with user data
        const dashboardUrl = page.url();
        expect(dashboardUrl).toContain('dashboard');
        
        // Additional verification of dashboard elements
        const pageTitle = await page.title();
        expect(pageTitle).toBeTruthy();
        console.log('✅ Step 8: Dashboard verification successful with title:', pageTitle);
        
        // Step 8: Save and verify user session is maintained
        await context.storageState({ path: SESSION_PATH });
        console.log('✅ Session saved for reuse');
        
        // Verify session maintenance by refreshing page
        await page.reload({ waitUntil: 'networkidle' });
        const afterRefreshUrl = page.url();
        expect(afterRefreshUrl).toContain('dashboard');
        console.log('✅ Step 8: User session maintained after page refresh');
        
      } else {
        console.log('✅ Already authenticated, verifying dashboard');
        
        // Step 7-8: Verify we're on dashboard and session is maintained
        const currentUrl = page.url();
        expect(currentUrl).toContain('dashboard');
        
        const pageTitle = await page.title();
        expect(pageTitle).toBeTruthy();
        console.log('✅ Dashboard verification successful with title:', pageTitle);
        
        // Verify session maintenance by refreshing page
        await page.reload({ waitUntil: 'networkidle' });
        const afterRefreshUrl = page.url();
        expect(afterRefreshUrl).toContain('dashboard');
        console.log('✅ User session maintained - already authenticated and verified');
      }

    } catch (error) {
      console.error('❌ Login test failed:', error.message);
      throw error;
    } finally {
      await context.close();
    }
  });

  test('should display error message for invalid credentials - login_invalid_credentials', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
      console.log('🚀 Navigate to application');
      await page.goto('https://unicon-stag.cifapps.com/panel/68b7f4413da9e530a8073cc2/dashboard', {
        waitUntil: 'networkidle'
      });

      // Check if on login page
      const loginHeading = await page.locator('text=Login to UniCon').isVisible();
      
      if (loginHeading) {
        console.log('🔍 Step 3: Enter invalid email address');
        await page.fill('#email', 'testuser@example.com');
        console.log('✅ Invalid email entered');

        console.log('🔍 Step 4: Enter invalid password');
        await page.fill('#password', 'testpassword123');
        console.log('✅ Invalid password entered');

        console.log('🔍 Step 5: Click login button');
        await page.click('#submit-btn');
        console.log('✅ Login button clicked');

        console.log('🔍 Step 6: Verify error message appears');
        await expect(page.locator('text=You have entered an incorrect email ID or password. Please check again and retry.')).toBeVisible();
        console.log('✅ Error message verified');
        
      } else {
        console.log('⚠️ Already authenticated, skipping invalid credentials test');
      }

    } catch (error) {
      console.error('❌ Invalid credentials test failed:', error.message);
      throw error;
    } finally {
      await context.close();
    }
  });
});
