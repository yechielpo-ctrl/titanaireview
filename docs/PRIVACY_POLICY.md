# Titan AI Studio — Privacy Policy

**Effective date: September 2, 2026**

Titan AI Studio ("the extension") is a Chrome extension that turns natural-language prompts into FormTitan / DocsTitan projects, assists with form migration, and converts documents. This policy describes exactly what data the extension handles and where it goes.

## The short version

- The extension has **no servers of its own**. The developer collects **nothing** — no analytics, no telemetry, no accounts, no tracking.
- Everything the extension stores lives **locally in your browser**.
- The only data that ever leaves your browser is what **you** send to the **AI provider you chose**, using **your own API key**, when you ask the extension to build or edit something.

## Data stored locally (never transmitted to the developer)

The extension stores the following in your browser's local extension storage (`chrome.storage.local`) only:

- **AI provider API keys** you enter (OpenAI, Anthropic, Groq, or Google Gemini). They are used solely to call that provider directly and are never sent anywhere else.
- Extension settings and preferences.
- Working state: chat history for the current project, build plans, capture data, and a local action journal used for troubleshooting.

Uninstalling the extension deletes this data. The developer has no access to any of it.

## Data sent to third parties

When you ask the extension to build, edit, review, or convert something, the extension sends your prompt, relevant project content, and any images or files you attach **directly** to the AI provider you selected (OpenAI, Anthropic, Groq, or Google), authenticated with your own API key. There is no intermediary or proxy server; the request goes from your browser to the provider. That data is then governed by the privacy policy of the provider you chose. The extension sends data to no other third party.

## Website access

- The extension runs on `formtitan.com` and `docstitan.com` pages only.
- Access to any other website is an **optional** permission, requested at runtime for a specific site you name (for example, importing your company's logo and brand colors from your own website, or capturing a form you explicitly chose to migrate). It is granted only through an explicit click on a consent page inside the extension, is used only for that user-initiated action, and declining never blocks any other feature. The extension performs no background requests to arbitrary sites and injects nothing into sites other than FormTitan / DocsTitan.

## Salesforce metadata

When you work inside FormTitan with a connected Salesforce org, the extension reads object and field metadata available in your existing FormTitan session to help map forms correctly. This metadata is processed locally and is included in requests only to the AI provider you chose, only when you initiate a build or edit.

## Bug reports

The "Report Bug" feature generates a diagnostic file (JSON) and saves it **to your computer**. Nothing is uploaded anywhere. You choose whether and with whom to share that file.

## What the extension does NOT do

- No sale or sharing of user data with anyone.
- No advertising, analytics, fingerprinting, or tracking of any kind.
- No remote code: all executable code ships inside the extension package reviewed by the Chrome Web Store.
- No collection of browsing history.

## Changes to this policy

If the extension's data handling ever changes, this policy will be updated at the same URL and the effective date revised before the change ships.

## Contact

Questions about this policy: **yechielp@formtitan.com**
