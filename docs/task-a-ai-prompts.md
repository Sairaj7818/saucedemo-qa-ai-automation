# Task A – AI-Assisted Exploratory Testing

## 1. Strategy & Approach
Instead of asking AI to output generic checklists of basic positive test cases (e.g., "verify login works", "verify product can be added"), AI was used as a risk-discovery accelerator to target:
- State persistence and route tampering.
- Layout edge cases, accessibility (WCAG) barriers, and viewport constraints.
- Browser session mechanics and history navigation out-of-sync states.

Each suggestion was critically evaluated against the live DOM and behavior of [SauceDemo](https://www.saucedemo.com/) using the `standard_user` profile.

---

## 2. Prompt Log & Validation Breakdown

### Prompt 1: Route Tampering & Session State Boundaries

#### Prompt Text
> *"Act as a Lead QA Engineer. I am performing exploratory testing on SauceDemo (`standard_user`). Analyze the checkout and shopping cart lifecycle. Identify 5 non-obvious functional failure modes and session boundary edge cases related to route manipulation, direct URL navigation, and input sanitization."*

#### Purpose
To uncover high-risk edge cases in client-side routing and session persistence that standard happy-path testing would miss.

#### Useful AI Suggestions
1. **Direct Route Traversal:** Accessing `/checkout-step-one.html` and `/checkout-step-two.html` directly via the URL bar with an empty cart or invalid session.
2. **Input Boundary Vulnerabilities:** Submitting empty strings, whitespace characters, and script tags into the checkout customer form fields.
3. **Multi-Tab Cart Race Conditions:** Modifying cart item quantities concurrently across two separate browser tabs to trigger quantity desynchronization.

#### Human Validation & Critical Review
* **Validated in Application:**
  - Tested direct route navigation to `https://www.saucedemo.com/checkout-step-one.html` with an empty cart. The route guard failed: the application allowed checkout access with 0 items in the cart.
  - Tested whitespace input (`   `) in `First Name`, `Last Name`, and `Zip/Postal Code`. The form accepted whitespace-only strings without trimming, bypassing mandatory field validation.
* **Challenged & Rejected:**
  - **Rejected:** The suggestion regarding concurrent quantity modification across browser tabs.
  - **Reason for Rejection:** SauceDemo does not support item quantity adjustment or counters on individual products. Products are strictly binary states (`Add to cart` / `Remove`). The AI made an assumption based on standard e-commerce patterns that do not apply to this system.

---

### Prompt 2: Accessibility (WCAG 2.1 AA) and Responsive Layout Breakpoints

#### Prompt Text
> *"Analyze the SauceDemo inventory and cart UI. What subtle visual bugs, accessibility failures (WCAG 2.1 AA), or mobile viewport regressions typically occur in mock e-commerce apps like this?"*

#### Purpose
To evaluate non-functional aspects—specifically accessibility compliance and mobile layout integrity—without manual trial-and-error across all screen dimensions.

#### Useful AI Suggestions
1. **Accessible Name Deficiencies:** Generic or missing accessible names on interactive buttons (`Add to cart` / `Remove`) and product images when read by assistive screen readers.
2. **Keyboard Focus Trap:** Inability to trap focus within the hamburger navigation menu when opened on smaller screens.
3. **Dropdown Collisions on Mobile:** Breaking or clipping of product sorting dropdowns on narrow viewports (< 375px).

#### Human Validation & Critical Review
* **Validated in Application:**
  - Inspected button DOM elements: Every "Add to cart" button lacks unique contextual `aria-label` attributes. Screen readers announce only "Add to cart" repeatedly without specifying the product title, failing WCAG 2.1 Criterion 4.1.2.
  - Tested hamburger menu navigation using keyboard `Tab`: When the menu drawer opens, focus is not trapped inside the drawer and continues tabbing through background elements behind the overlay.
* **Challenged & Rejected:**
  - **Rejected:** The suggestion that the sorting filter breaks due to custom CSS layout collisions.
  - **Reason for Rejection:** SauceDemo uses a native HTML `<select>` element (`.product_sort_container`). Native OS select elements delegate rendering to the device operating system rather than custom CSS accordions, rendering the AI's concern irrelevant.

---

### Prompt 3: Browser History & Single-Page Application (SPA) State Synchronization

#### Prompt Text
> *"What client-side state inconsistencies occur in React/SPA checkout funnels when a user utilizes the native browser Back and Forward buttons after completing an order?"*

#### Purpose
To test how the application handles idempotency, session teardown, and stale component states when standard browser navigation overrides application buttons.

#### Useful AI Suggestions
1. **Stale Viewport on Back Navigation:** Browser back navigation after `checkout-complete.html` might resurrect previous order states or allow re-submitting an already completed purchase.
2. **Cart Counter Desynchronization:** Header cart badge retaining stale item counts upon history navigation.
3. **Session Rehydration Errors:** Form fields populating with cached session data after explicit checkout completion.

#### Human Validation & Critical Review
* **Validated in Application:**
  - Completed an order to reach `checkout-complete.html`. The cart badge correctly cleared to 0.
  - Clicked the browser's native **Back** button twice. The application routed back to `checkout-step-two.html`, displaying an empty product summary list with `$0.00` total, but retaining the "Finish" button.
* **Insight Derived:**
  - SauceDemo lacks route guards and post-checkout session invalidation, leaving client-side history states dirty and susceptible to out-of-order execution.

---

## 3. Summary of Engineering Judgment Applied

| Area Evaluated | AI Suggestion | Human Decision | Verification Method |
| :--- | :--- | :--- | :--- |
| **Session Routing** | Direct navigation to checkout without cart items | **Accepted & Validated** | Verified route loads without redirect; identified BUG-02. |
| **Form Validation** | Whitespace-only bypass | **Accepted & Validated** | Submitted space characters; successfully progressed to step two. |
| **Catalog Quantities** | Multi-tab quantity race condition | **Rejected** | Application only has binary add/remove buttons, no quantity fields. |
| **Accessibility** | Buttons lack accessible contextual names | **Accepted & Validated** | Inspected DOM nodes in Chrome DevTools; missing descriptive ARIA. |
| **UI Sorting** | Custom accordion sorting collision on mobile | **Rejected** | Application uses native `<select>`, not custom CSS accordions. |
| **History Navigation** | Stale checkout step re-entry via browser back button | **Accepted & Validated** | Navigated back post-purchase; landed on empty confirmation step. |