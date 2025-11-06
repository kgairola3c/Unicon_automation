const { chromium } = require('playwright');
const fs = require('fs');

async function loadSession() {
  const sessionPath = '/home/administrator/Desktop/AIAutomation/AIATM-latest/auth/unicon/session.json';
  const sessionData = JSON.parse(fs.readFileSync(sessionPath, 'utf8'));
  
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({ 
    storageState: sessionPath,
    viewport: { width: 1280, height: 720 }
  });
  
  const page = await context.newPage();
  await page.goto('https://unicon-stag.cifapps.com/panel/68b7f4413da9e530a8073cc2/dashboard');
  
  console.log('Session loaded and navigated to dashboard');
  return { browser, context, page };
}

// Keep browser open for MCP interaction
loadSession().catch(console.error);

