# Task B – Defect Discovery & Reporting

## 1. Overview & Prioritization Strategy
Testing was executed against [SauceDemo](https://www.saucedemo.com/) using the primary test credentials (`standard_user` / `secret_sauce`).

To avoid inflating defect counts with trivial stylistic quirks, candidates were prioritized based on:
- **Data Integrity & Downstream Impact:** Can invalid or corrupted records enter fulfillment pipelines?
- **Business Logic & Idempotency:** Does the user journey guard against empty states and duplicate/orphaned transactions?
- **Compliance & Accessibility:** Does the interface erect barriers for assistive tech users under WCAG 2.1 AA standards?

---

## 2. Defect Summary Table

| Defect ID | Title | Severity | Priority | Functional Area |
| :--- | :--- | :--- | :--- | :--- |
| **BUG-01** | Checkout form accepts whitespace-only strings across mandatory contact fields | Medium | High | Checkout / Input Sanitization |
| **BUG-02** | Order checkout funnel allows completion with an empty cart ($0.00 total) | Medium | Medium | Checkout / Order State |
| **BUG-03** | Checkout step re-entry and broken session idempotency on browser back navigation | Low | Medium | Session / History Navigation |
| **BUG-04** | Repetitive catalog action buttons lack unique accessible names (WCAG 2.1 AA) | Low | Low | Accessibility / A11y |

---

## 3. Detailed Defect Reports

### BUG-01: Checkout form accepts whitespace-only strings across mandatory contact fields

* **Defect ID:** BUG-01
* **Severity:** Medium
* **Priority:** High
* **Component:** Checkout: Your Information (`/checkout-step-one.html`)
* **Environment:** Desktop Google Chrome (Version 126+), Windows 11 / macOS

#### Steps to Reproduce
1. Navigate to `https://www.saucedemo.com/` and log in as `standard_user`.
2. Add any item (e.g., "Sauce Labs Backpack") to the cart.
3. Click the shopping cart container icon to navigate to `cart.html`.
4. Click the **Checkout** button to navigate to `checkout-step-one.html`.
5. In the input fields, enter one or more space characters (`   `) for:
   - First Name
   - Last Name
   - Zip/Postal Code
6. Click the **Continue** button.

#### Expected Result
Client-side form validation should sanitize and trim whitespace input before validation triggers. The form should stop navigation and display an inline banner:  
`Error: First Name is required` (or `Please provide valid non-empty values`).

#### Actual Result
Validation passes. The application routes to `checkout-step-two.html`, displaying blank shipping information, and permits completing the purchase without valid customer identification.

#### Business & User Impact
Corrupted customer records enter downstream fulfillment and billing databases. Shipping carrier integrations will fail when dispatching physical parcels without real names and postal codes, resulting in costly operational overhead, return-to-sender expenses, and failed transactions.

---

### BUG-02: Order checkout funnel allows completion with an empty cart ($0.00 total)

* **Defect ID:** BUG-02
* **Severity:** Medium
* **Priority:** Medium
* **Component:** Cart & Checkout Funnel (`/cart.html` -> `/checkout-step-one.html`)
* **Environment:** Desktop Google Chrome, Cross-Browser

#### Steps to Reproduce
1. Log in as `standard_user`.
2. Ensure the shopping cart is completely empty (Cart badge count = 0).
3. Click the shopping cart link to navigate directly to `/cart.html`.
4. Observe the state of the **Checkout** button.
5. Click **Checkout**.
6. Enter valid customer info on step one and click **Continue**.

#### Expected Result
The **Checkout** button should remain disabled while the cart item count is zero. Alternatively, clicking it should present an empty-state boundary message:  
`Your cart is empty. Please add items before checking out.`

#### Actual Result
The application allows the user to proceed unhindered through all checkout stages, calculating:
- `Item total: $0`
- `Tax: $0.00`
- `Total: $0.00`  
Clicking **Finish** routes to `checkout-complete.html` with an active confirmation message.

#### Business & User Impact
Pollutes the order database with phantom zero-dollar transactions, skews analytical tracking for conversion rates, and creates unnecessary webhooks/jobs in automated warehouse fulfillment systems.

---

### BUG-03: Checkout step re-entry and broken session idempotency on browser back navigation

* **Defect ID:** BUG-03
* **Severity:** Low
* **Priority:** Medium
* **Component:** Order Confirmation & Routing (`/checkout-complete.html`)
* **Environment:** Desktop Google Chrome / Firefox

#### Steps to Reproduce
1. Log in as `standard_user` and complete an order end-to-end until the confirmation screen is displayed (`/checkout-complete.html`).
2. Cart badge correctly disappears (resets to 0).
3. Click the browser's native **Back** button twice.

#### Expected Result
Because the transaction has been finalized and the cart session invalidated, the user should be redirected to `/inventory.html` with a message that the order has already been processed, or step-two should show an expired session state without actionable submit controls.

#### Actual Result
The user is routed back to `checkout-step-two.html`. The page renders an empty item container and a `$0.00` total, yet the **Finish** button remains clickable and active. Clicking it sends the user to a secondary `checkout-complete.html` confirmation page.

#### Business & User Impact
Breaks transaction idempotency. Users attempting to return to the catalog after an order may mistakenly believe their purchase was cleared or re-trigger duplicate submission events.

---

### BUG-04: Repetitive catalog action buttons lack unique accessible names (WCAG 2.1 AA)

* **Defect ID:** BUG-04
* **Severity:** Low
* **Priority:** Low
* **Component:** Catalog Grid (`/inventory.html`)
* **Environment:** Accessibility Tree / Screen Reader Inspection (Chrome DevTools)

#### Steps to Reproduce
1. Navigate to `/inventory.html`.
2. Open Chrome DevTools > **Elements** > **Accessibility Tree**.
3. Inspect each button reading **Add to cart** or **Remove** across the item catalog.

#### Expected Result
Each interactive control should have an accessible name that specifies context for assistive technologies (e.g., `aria-label="Add Sauce Labs Backpack to cart"`), conforming to WCAG 2.1 Success Criterion 4.1.2 (Name, Role, Value).

#### Actual Result
Every button provides only the generic accessible name `Add to cart` or `Remove`. When a visually impaired user navigates using a screen reader's interactive controls menu (rotor), they encounter an un-differentiated list of six identical "Add to cart" buttons.

#### Business & User Impact
Fails legal and institutional accessibility compliance standards (WCAG 2.1 AA, ADA Section 508), preventing visually impaired users from independently using the store.