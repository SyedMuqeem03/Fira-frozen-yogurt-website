# Connect live Google reviews

The Visit page is ready to show up to five current reviews from Google Places. It does not contain sample quotes. Add a browser API key to `dist/assets/google-maps-config.js` after creating one in Google Cloud.

1. Enable billing, the Maps JavaScript API, and Places API (New) in your Google Cloud project.
2. Restrict the key to Websites (HTTP referrers) and add `https://fira-greek-frozen-yogurt-williamsburg-brooklyn.heapedmount33.chatgpt.site/*`.
3. Under API restrictions, allow only Maps JavaScript API and Places API (New).
4. Set `window.FIRA_GOOGLE_MAPS_API_KEY` in `dist/assets/google-maps-config.js` to that restricted browser key, then publish the updated site.
5. Before opening the site publicly, provide public Terms of Use and Privacy Policy pages that incorporate Google's Maps Platform Terms of Service and Privacy Policy.

Browser keys are visible in the website source by design. Restrict them to the site origin and the APIs above. Do not use a server-side web service key in this file. Google currently returns a maximum of five reviews per Place Details request; this page displays the returned author attribution and links to Google Maps for all reviews.
