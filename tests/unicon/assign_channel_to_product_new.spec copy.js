const { test, expect } = require('@playwright/test');

test.describe('Assign Channel to Product - New', () => {
  test('assign_channel_to_product_new', async ({ browser }) => {
    console.log('🚀 Starting assign_channel_to_product_new test');
    
    // Load session from auth/unicon/session.json
    const context = await browser.newContext({ 
      storageState: '/home/administrator/Desktop/AIAutomation/AIATM-latest/auth/unicon/session.json' 
    });
    const page = await context.newPage();
    
    try {
      console.log('✅ Session loaded successfully');
      
      // Step 1: Navigate to product listing page
      console.log('🔹 Step 1: Navigating to product listing page...');
      await page.goto('https://unicon-stag.cifapps.com/panel/68dbc5f478e4314f2e0c20f2/product_listing');
      console.log('✅ Step 1: Successfully navigated to product listing page');
      
      // Step 2: Handle dashboard redirect - check for Product List in sidebar
      console.log('🔹 Step 2: Checking for Product List in sidebar...');
      const productListSelector = '.inte-sideBar__label:has-text("Product List")';
      await page.waitForSelector(productListSelector);
      await page.click(productListSelector);
      console.log('✅ Step 2: Successfully clicked Product List in sidebar');
      
      // Step 3: Confirm we are on the correct page with "Products" heading
      console.log('🔹 Step 3: Confirming we are on the Products page...');
      await page.waitForSelector('text=Products');
      const productsHeading = await page.locator('text=Products').first();
      await expect(productsHeading).toBeVisible();
      console.log('✅ Step 3: Confirmed we are on the Products page');
      
      // Step 4: Find product table with columns (Image, Title, SKU, etc.)
      console.log('🔹 Step 4: Verifying product table with required columns...');
      
      // Wait for table headers to load first
      await page.waitForSelector('th:has-text("Image")', { timeout: 15000 });
      
      const productTable = page.locator('table.inte-dataTable');
      await expect(productTable).toBeVisible({ timeout: 10000 });
      
      // Verify required columns exist using simpler selectors
      const requiredColumns = ['Image', 'Title', 'SKU', 'Channels', 'Actions'];
      for (const column of requiredColumns) {
        const columnHeader = page.locator(`th:has-text("${column}")`);
        await expect(columnHeader).toBeVisible();
        console.log(`✅ Found column: ${column}`);
      }
      console.log('✅ Step 4: Product table with all required columns verified');
      
      // Step 5: Verify that the "Channels" column is present in the product listing table, If not found, return fail
      console.log('🔹 Step 5: Verifying Channels column exists...');
      try {
        const channelsColumn = page.locator('th:has-text("Channels")');
        await expect(channelsColumn).toBeVisible({ timeout: 5000 });
        console.log('✅ Step 5: Channels column verified');
      } catch (error) {
        console.error('❌ Step 5 FAILED: Channels column not found - returning fail');
        throw new Error('Channels column not found in product listing table');
      }
      
      // Step 6: Check for product with "N/A" in Channels column - if not found, pass the test
      console.log('🔹 Step 6: Looking for product with N/A in Channels column...');
      const naProducts = page.locator('table tr').filter({ hasText: 'N/A' });
      const naProductCount = await naProducts.count();
      
      if (naProductCount === 0) {
        console.log('✅ Step 6: No product with N/A in Channels column found - test passes and completes');
        console.log('🎉 Test scenario completed successfully - no N/A products to process.');
        return; // Complete the script as per scenario requirement
      }
      
      // If N/A product found, proceed with choosing it
      const targetProduct = naProducts.first();
      await expect(targetProduct).toBeVisible();
      
      const naChannelCell = page.locator('td:has-text("N/A")').first();
      await expect(naChannelCell).toBeVisible();
      
      // Choose the target product (click on it)
      console.log('🔹 Choosing the target product with N/A in Channels column...');
      await targetProduct.click();
      console.log('✅ Step 6: Found and chosen product with N/A in Channels column');
      
      // Step 7: Verify that the "Actions" column is present in the same row as the N/A product
      console.log('🔹 Step 7: Verifying Actions column exists in same row as target product...');
      try {
        const targetRow = page.locator('table tr').filter({ hasText: 'N/A' }).first();
        const actionsCell = targetRow.locator('td.inte-dataTable__cell--Fixedright');
        await expect(actionsCell).toBeVisible({ timeout: 5000 });
        console.log('✅ Step 7: Actions column verified for target product row');
      } catch (error) {
        console.error('❌ Step 7 FAILED: Actions column not found in target product row');
        throw new Error('Actions column not found in the same row as the N/A product');
      }
      
      console.log('🎉 All steps completed successfully! Test scenario passed.');
      
    } catch (error) {
      console.error('❌ Test failed:', error);
      throw error;
    } finally {
      await context.close();
    }
  });
});
