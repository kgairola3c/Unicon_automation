const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const PROJECT_NAME = 'amazon_sales_channel_19';
const LANDING_URL = 'https://admin.shopify.com/store/newstore-19june25';
const SESSION_PATH = `auth/${PROJECT_NAME}/session.json`;

// Cross-browser support
const browsers = ['chromium', 'firefox', 'webkit'];

browsers.forEach(browserName => {
  test.describe(`Authentication for ${PROJECT_NAME} - ${browserName}`, () => {
    
    test(`Authenticate ${PROJECT_NAME} on ${browserName}`, async ({ browser }) => {
      // Set test timeout to 10 minutes to allow for manual login
      test.setTimeout(600000);
      let context;
      let page;
      let maxRetries = 3;
      let currentRetry = 0;

      const createBrowserContext = async () => {
        return await browser.newContext({
          viewport: { width: 1280, height: 720 },
          userAgent: browserName === 'webkit' 
            ? 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15'
            : undefined
        });
      };

      try {
        // Step 1: Session Validation
        console.log('🔍 Checking if session file exists...');
        const sessionExists = fs.existsSync(SESSION_PATH);
        
        if (sessionExists) {
          console.log('✅ Session file found. Loading session...');
          
          try {
            // Load existing session
            context = await browser.newContext({ 
              storageState: SESSION_PATH,
              viewport: { width: 1280, height: 720 }
            });
            page = await context.newPage();
            
            // Navigate to landing URL
            console.log(`🌐 Navigating to: ${LANDING_URL}`);
            await page.goto(LANDING_URL, { waitUntil: 'networkidle', timeout: 30000 });
            
            // Session validation checks
            const currentUrl = page.url();
            const pageTitle = await page.title();
            const currentDomain = new URL(currentUrl).hostname;
            const expectedDomain = new URL(LANDING_URL).hostname;
            
            console.log(`📍 Current URL: ${currentUrl}`);
            console.log(`📝 Page Title: ${pageTitle}`);
            console.log(`🌐 Current Domain: ${currentDomain}`);
            
            // Check if session is valid
            const isCorrectDomain = currentDomain === expectedDomain;
            const isNotLoginPage = !currentUrl.toLowerCase().includes('login') && 
                                  !currentUrl.toLowerCase().includes('auth') &&
                                  !currentUrl.toLowerCase().includes('signin');
            const titleNotLogin = !pageTitle.toLowerCase().includes('login') && 
                                 !pageTitle.toLowerCase().includes('auth') &&
                                 !pageTitle.toLowerCase().includes('sign in');
            
            if (isCorrectDomain && isNotLoginPage && titleNotLogin) {
              console.log('🎉 Valid session found! Authentication successful.');
              console.log('✅ User is already authenticated and on the correct page.');
              return;
            } else {
              console.log('❌ Session is invalid or expired. Proceeding to manual authentication...');
              await context.close();
            }
          } catch (error) {
            console.log(`❌ Failed to load session: ${error.message}`);
            if (context) await context.close();
          }
        } else {
          console.log('📝 No session file found. Proceeding to manual authentication...');
        }

        // Step 2: Manual Authentication
        console.log('🔐 Starting manual authentication process...');
        
        // Create new context for manual authentication
        context = await createBrowserContext();
        page = await context.newPage();
        
        // Navigation with retry logic
        while (currentRetry < maxRetries) {
          try {
            console.log(`🌐 Attempt ${currentRetry + 1}: Navigating to: ${LANDING_URL}`);
            await page.goto(LANDING_URL, { waitUntil: 'networkidle', timeout: 60000 });
            break;
          } catch (error) {
            currentRetry++;
            console.log(`❌ Navigation attempt ${currentRetry} failed: ${error.message}`);
            
            if (currentRetry >= maxRetries) {
              throw new Error(`Failed to navigate after ${maxRetries} attempts: ${error.message}`);
            }
            
            console.log('⏳ Retrying in 3 seconds...');
            await page.waitForTimeout(3000);
          }
        }

        const initialUrl = page.url();
        const initialTitle = await page.title();
        const initialDomain = new URL(initialUrl).hostname;
        const expectedDomain = new URL(LANDING_URL).hostname;
        
        console.log(`📍 Initial URL after navigation: ${initialUrl}`);
        console.log(`📝 Initial Page Title: ${initialTitle}`);
        
        // Detect if redirected to auth/login page
        const isAuthPage = initialUrl.toLowerCase().includes('login') || 
                          initialUrl.toLowerCase().includes('auth') || 
                          initialUrl.toLowerCase().includes('signin') ||
                          initialTitle.toLowerCase().includes('login') || 
                          initialTitle.toLowerCase().includes('auth') || 
                          initialTitle.toLowerCase().includes('sign in') ||
                          initialDomain !== expectedDomain;
        
        if (isAuthPage) {
          console.log('🔐 Detected authentication/login page. Waiting for user to complete login...');
          console.log('');
          console.log('📋 INSTRUCTIONS FOR USER:');
          console.log('   • ⚠️  DO NOT close or refresh this browser window');
          console.log('   • ✋  Please complete the login process manually');
          console.log('   • ⏳  Wait until you are redirected to the main application');
          console.log(`   • 🎯  Expected final URL should be: ${LANDING_URL}`);
          console.log(`   • 🌐  Expected domain: ${expectedDomain}`);
          console.log('');
          console.log('⏳ Waiting for login completion...');
          
          // Enhanced wait condition with periodic status updates
          let loginCompleted = false;
          let statusUpdateInterval;
          
          try {
            // Set up periodic status updates
            statusUpdateInterval = setInterval(async () => {
              try {
                const currentUrl = page.url();
                const currentTitle = await page.title();
                console.log(`⏳ Still waiting... Current URL: ${currentUrl}`);
                console.log(`📝 Current Title: ${currentTitle}`);
              } catch (error) {
                // Ignore errors during status updates
              }
            }, 30000); // Update every 30 seconds
            
            // Wait for user to complete authentication with enhanced condition
            await page.waitForFunction(
              (targetDomain, targetUrl) => {
                const currentUrl = window.location.href;
                const currentDomain = window.location.hostname;
                const currentTitle = document.title;
                
                // Check if we're on the correct domain
                const correctDomain = currentDomain === targetDomain;
                
                // Check if we're not on a login/auth page
                const notLoginPage = !currentUrl.toLowerCase().includes('login') &&
                                    !currentUrl.toLowerCase().includes('auth') &&
                                    !currentUrl.toLowerCase().includes('signin') &&
                                    !currentUrl.toLowerCase().includes('accounts.shopify.com');
                
                // Check if title doesn't contain login/auth words
                const titleNotLogin = !currentTitle.toLowerCase().includes('login') &&
                                     !currentTitle.toLowerCase().includes('auth') &&
                                     !currentTitle.toLowerCase().includes('sign in');
                
                // Additional check: ensure we're on admin.shopify.com and not accounts.shopify.com
                const onAdminSite = currentDomain.includes('admin.shopify.com');
                
                // Log progress (visible in browser console)
                console.log('Auth check:', {
                  currentUrl,
                  currentDomain,
                  targetDomain,
                  correctDomain,
                  notLoginPage,
                  titleNotLogin,
                  onAdminSite
                });
                
                return correctDomain && notLoginPage && titleNotLogin && onAdminSite;
              },
              expectedDomain,
              LANDING_URL,
              { 
                timeout: 480000, // 8 minutes timeout for login completion
                polling: 2000 // Check every 2 seconds
              }
            );
            
            loginCompleted = true;
            clearInterval(statusUpdateInterval);
            console.log('🎉 Login completion detected!');
            
          } catch (waitError) {
            clearInterval(statusUpdateInterval);
            
            // Get current state for debugging
            const currentUrl = page.url();
            const currentTitle = await page.title();
            const currentDomain = new URL(currentUrl).hostname;
            
            console.log('❌ Login wait timeout or error occurred:');
            console.log(`   Current URL: ${currentUrl}`);
            console.log(`   Current Title: ${currentTitle}`);
            console.log(`   Current Domain: ${currentDomain}`);
            console.log(`   Expected Domain: ${expectedDomain}`);
            
            throw new Error(`Login completion timeout: User did not complete login within the timeout period. Current URL: ${currentUrl}`);
          }
          
          // Wait additional 10 seconds for page stability and full load
          console.log('⏳ Waiting 10 seconds for page stability and full load...');
          await page.waitForTimeout(10000);
          
          // Final comprehensive verification
          const finalUrl = page.url();
          const finalTitle = await page.title();
          const finalDomain = new URL(finalUrl).hostname;
          const expectedTargetDomain = new URL(LANDING_URL).hostname;
          
          console.log(`📍 Final URL: ${finalUrl}`);
          console.log(`📝 Final Title: ${finalTitle}`);
          console.log(`🌐 Final Domain: ${finalDomain}`);
          console.log(`🎯 Expected Domain: ${expectedTargetDomain}`);
          console.log(`🎯 Expected URL Pattern: ${LANDING_URL}`);
          
          // Enhanced verification checks
          const domainMatch = finalDomain === expectedTargetDomain;
          const isAdminSite = finalDomain.includes('admin.shopify.com');
          const notLoginPage = !finalUrl.toLowerCase().includes('login') && 
                              !finalUrl.toLowerCase().includes('auth') && 
                              !finalUrl.toLowerCase().includes('signin') &&
                              !finalUrl.toLowerCase().includes('accounts.shopify.com');
          const titleNotLogin = !finalTitle.toLowerCase().includes('login') && 
                               !finalTitle.toLowerCase().includes('auth') && 
                               !finalTitle.toLowerCase().includes('sign in');
          
          console.log('🔍 Verification Results:');
          console.log(`   ✓ Domain Match: ${domainMatch}`);
          console.log(`   ✓ Admin Site: ${isAdminSite}`);
          console.log(`   ✓ Not Login Page: ${notLoginPage}`);
          console.log(`   ✓ Title Not Login: ${titleNotLogin}`);
          
          if (domainMatch && isAdminSite && notLoginPage && titleNotLogin) {
            console.log('🎉 ✅ Authentication successful! User has successfully landed on the target URL.');
            console.log('🎯 User is now authenticated and on the correct Shopify admin page.');
            
            // Ensure auth directory exists
            const authDir = path.dirname(SESSION_PATH);
            if (!fs.existsSync(authDir)) {
              fs.mkdirSync(authDir, { recursive: true });
              console.log(`📁 Created auth directory: ${authDir}`);
            }
            
            // Save session
            console.log(`💾 Saving session to: ${SESSION_PATH}`);
            await context.storageState({ path: SESSION_PATH });
            console.log('✅ Session saved successfully!');
            console.log('🎊 Authentication process completed successfully!');
            
          } else {
            const failureReasons = [];
            if (!domainMatch) failureReasons.push(`Domain mismatch: got ${finalDomain}, expected ${expectedTargetDomain}`);
            if (!isAdminSite) failureReasons.push('Not on admin.shopify.com site');
            if (!notLoginPage) failureReasons.push('Still on login/auth page');
            if (!titleNotLogin) failureReasons.push('Page title indicates login/auth page');
            
            throw new Error(`❌ Authentication verification failed! Issues found: ${failureReasons.join(', ')}. Final URL: ${finalUrl}`);
          }
          
        } else {
          console.log('🎉 Already authenticated! User is already on the target page.');
          console.log(`📍 Current URL: ${initialUrl}`);
          console.log(`🌐 Domain: ${initialDomain}`);
          console.log('✅ No login required - saving current session.');
          
          // Ensure auth directory exists
          const authDir = path.dirname(SESSION_PATH);
          if (!fs.existsSync(authDir)) {
            fs.mkdirSync(authDir, { recursive: true });
            console.log(`📁 Created auth directory: ${authDir}`);
          }
          
          // Save session
          console.log(`💾 Saving session to: ${SESSION_PATH}`);
          await context.storageState({ path: SESSION_PATH });
          console.log('✅ Session saved successfully!');
          console.log('🎊 Authentication process completed successfully!');
        }

      } catch (error) {
        // Error handling
        console.error(`❌ Authentication failed: ${error.message}`);
        
        if (error.message.includes('Timeout') || error.message.includes('timeout')) {
          console.error('⏰ Navigation timeout occurred. Please check your internet connection and try again.');
        } else if (error.message.includes('net::ERR_CONNECTION_RESET') || error.message.includes('connection reset')) {
          console.error('🔌 Connection reset error. Please check your network connection.');
        } else if (error.message.includes('TLS') || error.message.includes('SSL')) {
          console.error('🔒 TLS/SSL error occurred. Please check the website certificate.');
        }
        
        throw error;
        
      } finally {
        if (context) {
          await context.close();
        }
      }
    });
  });
});
