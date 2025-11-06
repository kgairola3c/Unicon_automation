const { test, expect, chromium, firefox, webkit } = require('@playwright/test');
const fs = require('fs').promises;
const path = require('path');

const PROJECT_NAME = 'unicon';
const LANDING_URL = 'https://unicon-stag.cifapps.com/panel/68b7f4413da9e530a8073cc2/dashboard';
const SESSION_PATH = `auth/${PROJECT_NAME}/session.json`;
const MAX_RETRIES = 3;
const WAIT_AFTER_LOGIN = 5000;

// Cross-browser support
const browsers = [
  { name: 'chromium', engine: chromium },
  { name: 'firefox', engine: firefox },
  { name: 'webkit', engine: webkit }
];

browsers.forEach(({ name, engine }) => {
  test.describe(`Authentication - ${name}`, () => {
    test(`should authenticate and save session for ${PROJECT_NAME}`, async () => {
      // Set longer timeout for manual authentication (10 minutes)
      test.setTimeout(600000);
      let browser;
      let context;
      let page;

      try {
        // Step 1: Session Validation
        console.log('🔍 Checking for existing session...');
        
        let sessionExists = false;
        try {
          await fs.access(SESSION_PATH);
          sessionExists = true;
          console.log('✅ Session file found, validating...');
        } catch {
          console.log('❌ No existing session found');
        }

        browser = await engine.launch({ headless: false });

        if (sessionExists) {
          // Load existing session
          try {
            context = await browser.newContext({ storageState: SESSION_PATH });
            page = await context.newPage();
            
            // Validate session by navigating to landing URL
            const isValid = await validateSession(page, LANDING_URL);
            
            if (isValid) {
              console.log('✅ Session is valid! Authentication successful.');
              await browser.close();
              return;
            } else {
              console.log('❌ Session is invalid, proceeding with manual authentication');
              await context.close();
            }
          } catch (error) {
            console.log('❌ Error loading session:', error.message);
          }
        }

        // Step 2: Manual Authentication
        console.log('🔐 Starting manual authentication process...');
        
        context = await browser.newContext();
        page = await context.newPage();
        
        // Navigate to landing URL with retry logic
        const navigationSuccess = await navigateWithRetry(page, LANDING_URL);
        
        if (!navigationSuccess) {
          throw new Error(`Failed to navigate to ${LANDING_URL} after ${MAX_RETRIES} attempts`);
        }

        // Check if redirected to auth/login page
        const currentUrl = page.url();
        const currentTitle = await page.title();
        
        const isOnAuthPage = isAuthenticationPage(currentUrl, currentTitle, LANDING_URL);
        
        if (isOnAuthPage) {
          console.log('🔑 Redirected to authentication page. Please complete login manually.');
          console.log('📋 Instructions:');
          console.log('   • DO NOT close or refresh the browser');
          console.log('   • Complete the login process manually');
          console.log('   • Wait until you are redirected to the dashboard');
          console.log('   • The test will continue automatically...');
          
          // Wait for user to complete login and get redirected
          await waitForSuccessfulLogin(page, LANDING_URL);
          
          // Wait additional 5 seconds as specified
          console.log('⏱️  Waiting 5 seconds before saving session...');
          await page.waitForTimeout(WAIT_AFTER_LOGIN);
          
          // Verify we're on the correct URL
          const finalUrl = page.url();
          const finalDomain = new URL(finalUrl).hostname;
          const expectedDomain = new URL(LANDING_URL).hostname;
          
          if (finalDomain !== expectedDomain) {
            throw new Error(`Authentication failed. Expected domain: ${expectedDomain}, but got: ${finalDomain}`);
          }
          
          // Save session
          console.log('💾 Saving authentication session...');
          await context.storageState({ path: SESSION_PATH });
          console.log('✅ Session saved successfully!');
          
        } else {
          console.log('✅ Already authenticated, saving session...');
          await context.storageState({ path: SESSION_PATH });
        }

      } catch (error) {
        console.error('❌ Authentication failed:', error.message);
        throw error;
      } finally {
        if (browser) {
          await browser.close();
        }
      }
    });
  });
});

// Helper function to validate existing session
async function validateSession(page, landingUrl) {
  try {
    await page.goto(landingUrl, { waitUntil: 'networkidle' });
    
    const currentUrl = page.url();
    const currentTitle = await page.title();
    const currentDomain = new URL(currentUrl).hostname;
    const expectedDomain = new URL(landingUrl).hostname;
    
    // Check if on correct domain
    const isCorrectDomain = currentDomain === expectedDomain;
    
    // Check if not redirected to login/auth pages
    const isNotAuthPage = !isAuthenticationPage(currentUrl, currentTitle, landingUrl);
    
    return isCorrectDomain && isNotAuthPage;
  } catch (error) {
    console.log('Session validation failed:', error.message);
    return false;
  }
}

// Helper function to detect authentication pages
function isAuthenticationPage(url, title, expectedUrl) {
  const urlLower = url.toLowerCase();
  const titleLower = title.toLowerCase();
  const expectedDomain = new URL(expectedUrl).hostname;
  const currentDomain = new URL(url).hostname;
  
  // Check for common auth URL patterns
  const authUrlPatterns = ['/login', '/auth', '/signin', '/sign-in', '/authentication'];
  const hasAuthUrl = authUrlPatterns.some(pattern => urlLower.includes(pattern));
  
  // Check for common auth titles
  const authTitlePatterns = ['login', 'auth', 'sign in', 'authentication'];
  const hasAuthTitle = authTitlePatterns.some(pattern => titleLower.includes(pattern));
  
  // Check for domain mismatch
  const isDifferentDomain = currentDomain !== expectedDomain;
  
  return hasAuthUrl || hasAuthTitle || isDifferentDomain;
}

// Helper function to navigate with retry logic
async function navigateWithRetry(page, url, retries = MAX_RETRIES) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(`🌐 Navigation attempt ${attempt}/${retries} to: ${url}`);
      await page.goto(url, { 
        waitUntil: 'networkidle',
        timeout: 60000 
      });
      console.log('✅ Navigation successful');
      return true;
    } catch (error) {
      console.log(`❌ Navigation attempt ${attempt} failed:`, error.message);
      
      // Check for specific error types
      if (error.message.includes('Navigation timeout') ||
          error.message.includes('net::ERR_CONNECTION_RESET') ||
          error.message.includes('SSL') ||
          error.message.includes('TLS')) {
        
        if (attempt < retries) {
          console.log(`🔄 Retrying navigation (attempt ${attempt + 1}/${retries})...`);
          await page.waitForTimeout(2000); // Wait 2 seconds before retry
          continue;
        }
      }
      
      if (attempt === retries) {
        console.log(`❌ All navigation attempts failed after ${retries} tries`);
        return false;
      }
    }
  }
  return false;
}

// Helper function to wait for successful login
async function waitForSuccessfulLogin(page, expectedUrl) {
  const expectedDomain = new URL(expectedUrl).hostname;
  const startTime = Date.now();
  const maxWaitTime = 300000; // 5 minutes maximum wait
  
  console.log('⏳ Waiting for login completion...');
  
  while (Date.now() - startTime < maxWaitTime) {
    try {
      const currentUrl = page.url();
      const currentTitle = await page.title();
      const currentDomain = new URL(currentUrl).hostname;
      
      // Check if we're on the expected domain and not on an auth page
      if (currentDomain === expectedDomain && !isAuthenticationPage(currentUrl, currentTitle, expectedUrl)) {
        console.log('✅ Login completed successfully!');
        return;
      }
      
      // Wait 2 seconds before checking again
      await page.waitForTimeout(2000);
      
    } catch (error) {
      // Continue waiting if there's an error
      await page.waitForTimeout(2000);
    }
  }
  
  throw new Error('Login timeout: User did not complete authentication within 5 minutes');
}
