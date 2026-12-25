TORONTO RESTORATION WEBSITE PROJECT
===================================

PROJECT FILES
-------------
index.html                  Main website page
styles.css                  Website design and mobile layout
main.js                     Mobile navigation and form submission
functions/api/request.js    Cloudflare Pages Function at /api/request
supabase-setup.sql          Database setup SQL

IMPORTANT
---------
This project is configured to:
1. Submit the website form to POST /api/request.
2. Save the request in Supabase table public.service_requests.
3. Optionally email a notification through Resend.

The project does NOT include private API keys. You must add those yourself
as Cloudflare environment variables/secrets. Never paste secret keys into
HTML, main.js, or a public repository.

SUPABASE
--------
The request function uses this project URL as a default:
https://orelcwpbdulmheqtlgmx.supabase.co

Cloudflare variable:
SUPABASE_URL
Value: https://orelcwpbdulmheqtlgmx.supabase.co

Cloudflare SECRET:
SUPABASE_SERVICE_ROLE_KEY
Value: your Supabase service-role/secret key

Run supabase-setup.sql in Supabase SQL Editor if you need to create/check
the service_requests table. The function writes to public.service_requests.

EMAIL NOTIFICATIONS
-------------------
The owner email is configured by default in the function as:
yezzy118@gmail.com

Add these Cloudflare variables:
OWNER_EMAIL = yezzy118@gmail.com
RESEND_FROM_EMAIL = Toronto Restoration Website <onboarding@resend.dev>

Add this Cloudflare SECRET:
RESEND_API_KEY = your Resend API key

Resend's onboarding sender is for testing and may have recipient restrictions.
For dependable production email, verify a domain you own in Resend and use
an authorized sender address from that domain. Do not assume email delivery
is working until you submit a live test and see emailSent: true.

CLOUDFLARE PAGES DEPLOYMENT
---------------------------
1. Keep the folder structure exactly as it is.
2. Upload the project folder contents to your Cloudflare Pages project.
3. The functions folder must be at the project root:
   functions/api/request.js
4. Add the environment variables and secrets listed above in:
   Cloudflare Dashboard > Workers & Pages > your Pages project >
   Settings > Variables and Secrets.
5. After adding or changing variables, trigger a new deployment.
6. Open the deployed site and submit a test request.
7. Check Supabase > Table Editor > service_requests for the saved row.
8. Check the owner email inbox and spam folder.

LOCAL / PRE-DEPLOYMENT NOTES
----------------------------
The form will not successfully save requests until it is deployed to
Cloudflare Pages with valid Supabase environment variables.

BUSINESS CONTENT TO REVIEW BEFORE PUBLISHING
--------------------------------------------
The site currently uses the name "Toronto Restoration" because that is
the name in the earlier website draft. Confirm the real business name,
service area, phone number, services offered, licensing, and emergency
availability before publishing. Do not advertise services you do not offer.

The gallery photos are remote sample images from Unsplash, not verified
photos of your own completed projects. Replace them with authorized business
photos when available.

No phone number or street address has been invented or added.
