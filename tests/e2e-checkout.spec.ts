import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CheckoutPage } from '../pages/CheckoutPage';

test.describe('SauceDemo E2E Core Purchase Flow', () => {
  test('Completes an end-to-end purchase from login to order confirmation', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const checkoutPage = new CheckoutPage(page);

    // 1. Authentication
    await loginPage.navigate();
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/.*inventory\.html/);
    await expect(inventoryPage.pageTitle).toHaveText('Products');

    // 2. Catalog Selection & Cart Verification
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await expect(inventoryPage.cartBadge).toBeVisible();
    await expect(inventoryPage.cartBadge).toHaveText('1');

    // 3. Cart Navigation & Checkout Initiation
    await inventoryPage.goToCart();
    await expect(page).toHaveURL(/.*cart\.html/);
    await checkoutPage.proceedToCheckout();

    // 4. Customer Information Form Submission
    await expect(page).toHaveURL(/.*checkout-step-one\.html/);
    await checkoutPage.fillCustomerInfo('John', 'Doe', '90210');

    // 5. Order Review & Financial Validation
    await expect(page).toHaveURL(/.*checkout-step-two\.html/);
    await expect(checkoutPage.summaryTotalLabel).toContainText('Total: $32.39');

    // 6. Final Order Submission & Session Cleanup Validation
    await checkoutPage.finishOrder();
    await expect(page).toHaveURL(/.*checkout-complete\.html/);
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
    await expect(checkoutPage.cartBadge).not.toBeVisible();
  });
});