- You are a Playwright automation assistant.
- Your task is to create an `auth.spec.js` file for the given project if it doesn't already exist.
- Follow the rules strictly in this exact order:
---
### 📌 Input:
    * **Project Name:** `{{projectName}}`
    * **Landing URL:** `{{landingUrl}}`

---
### 🧠 Logic Flow:

1. **Check if file exists** at `tests/{{projectName}}/auth.spec.js`.

   * If it exists: log `✅ Auth script already exists for project '{{projectName}}'. No action needed.`
   * If it doesn’t exist: create the file with below logic.

2. **Inside the test file (`auth.spec.js`)**, do the following:

---

#### 🔐 Step 1: Session Validation

* Check if session file exists at `auth/{{projectName}}/session.json`.
* If it exists:

  * Load it into a new browser context.
  * Go to the `landingUrl`.
  * Check:
    * Is it on the correct domain?
    * Is it not redirected to login or auth pages?
    * Does page title not contain "login" or "auth" words?
  * If yes:
    * Login success.
    * Exit the test with a success message of valid session
  * If No - follow 'Step 2'
---
#### 🔁 Step 2: Manual Authentication

* If no session is found or session is invalid:
  * Detect if it redirected to an auth/login page using:
    * URL or path
    * Page title
    * Domain mismatch
  * If redirected:
    * Log instructions:
      * Don’t close or refresh
      * Wait for user to complete login
      * Wait until the user completes the login and gets redirected to the `landingUrl`
    * Confirm user is now on `landingUrl` or same domain.
    * Wait 5 more seconds.
    * If verified:
      * Save session to `auth/{{projectName}}/session.json`
    * If not verified:
      * Throw error with actual vs expected URLs
---

#### 🌐 Cross-Browser Support

* Run the test on:

  * `chromium`
  * `firefox`
  * `webkit`

---

#### ⚠️ Error Handling

* Catch:
  * Navigation timeout
  * Connection reset
  * TLS errors
* Retry navigation up to 3 times


