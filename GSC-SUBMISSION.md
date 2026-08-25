# Google Search Console - Post-Deploy Submission Checklist

After deploying the site to https://shadhilbuilders.in, follow these steps:

## 1. Add Property to Google Search Console
- Go to https://search.google.com/search-console
- Add a new property: https://shadhilbuilders.in (URL prefix)
- Verify ownership (DNS TXT record or HTML file upload)

## 2. Submit Sitemap
- In Search Console, go to Sitemaps
- Submit: sitemap.xml (full URL: https://shadhilbuilders.in/sitemap.xml)
- The sitemap is auto-generated at /sitemap.xml by app/sitemap.ts

## 3. Submit Individual URLs for Indexing
- Use URL Inspection tool for key pages:
  - https://shadhilbuilders.in/
  - https://shadhilbuilders.in/projects/shadhil-metro-heights
  - https://shadhilbuilders.in/about
  - https://shadhilbuilders.in/contact
  - https://shadhilbuilders.in/area-guide/villas-in-tambaram

## 4. Request Indexing
- For each URL, click "Request Indexing" after verifying it's live

## 5. Monitor
- Check Coverage report weekly for indexing errors
- Check Core Web Vitals report after 1-2 weeks of data
- Submit any new pages (area guides, projects) as they're added

## Sitemap Coverage
The sitemap at /sitemap.xml includes:
- Homepage (/)
- /projects (listing page)
- /projects/shadhil-metro-heights (project detail)
- /about
- /contact
- /privacy, /terms, /disclaimer (legal pages)
- /area-guide/villas-in-tambaram (local SEO page)

## robots.txt
The robots.txt at /robots.txt allows all crawlers and points to the sitemap.