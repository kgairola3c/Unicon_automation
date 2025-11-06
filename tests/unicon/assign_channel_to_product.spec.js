const { test, expect } = require('@playwright/test');

test.describe('Assign Channel to Product', () => {
  test('should assign product to channel successfully', async ({ browser }) => {
    // Load session from auth file
    const context = await browser.newContext({ 
      storageState: '/home/administrator/Desktop/AIAutomation/AIATM-latest/auth/unicon/session.json' 
    });
    const page = await context.newPage();
    
    console.log('Starting test: Assign Channel to Product');
    
    // Step 1: Navigate to product listing page and verify Channel column presence
    console.log('Step 1: Navigating to product listing page...');
    await page.goto('https://unicon-stag.cifapps.com/panel/68dbc5f478e4314f2e0c20f2/product_listing');
    
    // Verify Channel column is present
    console.log('Step 1: Verifying Channel column presence...');
    const channelColumn = page.locator('text=Channel').first();
    await expect(channelColumn).toBeVisible();
    console.log('✅ Step 1: Channel column found successfully');
    
    // Step 2-4: Check Channel column value for target product
    console.log('Step 2-4: Checking Channel column value for target product...');
    const productRow = page.locator('tbody tr').first();
    const channelValue = productRow.locator('td').nth(5); // Assuming Channel is 6th column
    const channelText = await channelValue.textContent();
    
    if (channelText.includes('N/A')) {
      console.log('✅ Step 2-4: Channel value is "N/A", continuing with assignment');
    } else {
      console.log('❌ Step 2-4: Channel already assigned, stopping flow');
      return;
    }
    
    // Step 5-6: Verify Action column and click three dots menu
    console.log('Step 5-6: Looking for Action column and three dots menu...');
    const actionColumn = productRow.locator('[data-testid="action-menu"], .action-menu, button[aria-label*="action"], button:has-text("⋮")').first();
    await expect(actionColumn).toBeVisible();
    await actionColumn.click();
    console.log('✅ Step 5-6: Action menu clicked successfully');
    
    // Step 7-8: Click "Assign to" option
    console.log('Step 7-8: Looking for "Assign to" option...');
    const assignToOption = page.locator('text="Assign to", [data-testid="assign-to"], .assign-to-option').first();
    await expect(assignToOption).toBeVisible();
    await assignToOption.click();
    console.log('✅ Step 7-8: "Assign to" option clicked successfully');
    
    // Step 9: Verify modal window appears
    console.log('Step 9: Verifying modal window appears...');
    const modal = page.locator('.modal, [role="dialog"], .assignment-modal').first();
    await expect(modal).toBeVisible();
    console.log('✅ Step 9: Assignment modal appeared successfully');
    
    // Step 10-11: Find TikTok US account and select checkbox
    console.log('Step 10-11: Looking for TikTok US account...');
    const tiktokAccount = modal.locator('text="TikTok US"').first();
    await expect(tiktokAccount).toBeVisible();
    
    const tiktokCheckbox = tiktokAccount.locator('xpath=..//*[@type="checkbox"]').first();
    await tiktokCheckbox.check();
    console.log('✅ Step 10-11: TikTok US account checkbox selected');
    
    // Step 12: Click Save button
    console.log('Step 12: Clicking Save button...');
    const saveButton = modal.locator('button:has-text("Save"), [data-testid="save-button"]').first();
    await saveButton.click();
    console.log('✅ Step 12: Save button clicked successfully');
    
    // Step 13: Verify success toast message
    console.log('Step 13: Verifying success toast message...');
    const successToast = page.locator('text="Account assignment operation completed successfully", .toast-success, .success-message').first();
    await expect(successToast).toBeVisible({ timeout: 10000 });
    console.log('✅ Step 13: Success toast message appeared');
    
    // Step 14: Verify Channel column now shows "TikTok US"
    console.log('Step 14: Verifying Channel column update...');
    await page.waitForTimeout(2000); // Wait for UI update
    const updatedChannelValue = productRow.locator('td').nth(5);
    const updatedChannelText = await updatedChannelValue.textContent();
    
    expect(updatedChannelText).toContain('TikTok US');
    console.log('✅ Step 14: Channel column now shows "TikTok US" - Test Passed!');
    
    console.log('🎉 All steps completed successfully! Product assigned to channel.');
    
    await context.close();
  });
});
