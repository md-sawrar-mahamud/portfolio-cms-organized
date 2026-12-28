# Page Content Manager Fix

This build includes fixes for the built-in Page Content editor and public page rendering.

## Admin workflow
1. Open `/admin.html` and sign in.
2. Open the hamburger menu and choose **Page Content**.
3. Click a page tile. The editor loads the latest saved record from the API.
4. Edit the headline, introduction, body, and optional image URL/upload.
5. Click **Save page content**. A success message appears after the API confirms the save.
6. Use **Back to pages** to select another page.

Use the separate **Sections** tab to add, edit, delete, and reorder individual content cards such as education entries, experience, achievements, and highlights.

## Public pages
Managed page content uses fresh, non-cached API reads. Page headlines and subtitles update in the page header. Managed body text and images appear in a styled content layout. Dynamic Research and Gallery mounts remain available. Additional Sections render as separate styled cards.

## Install
Keep your existing `.env` file private and copy it into this project root. Do not share it. Run `npm install` and `npm start`.
