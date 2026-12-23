# Zoon Labss SEO fixes: change summary
Source-code checks only. No live HTTP, Vercel or Search Console access was available.
1. Home links (nav, footer, breadcrumbs, JSON-LD BreadcrumbList, 404 button) now point to the root (https://www.zoonlabss.com/), not /index.html. 57 HTML files + components/navbar.js + components/footer.js.
2. Fixed broken link: ai_tools/articles/google-notebooklm.html -> ../../ai_tools/articles/ai-agents-vs-ai-chatbots.html (old target blog/articles/... did not exist).
3. New vercel.json: 308 redirects for /product/articles/8gbram-... -> /product_gadget/articles/8gbram-..., apex -> www (single hop), /index.html -> /.
4. Static <noscript> article lists on the 5 category pages (product_gadget, ai_tools, app_software, games, blog .html) so article links exist in raw HTML. JS users see no change.
Unchanged because verified OK: sitemap.xml (51 URLs, all exist, all indexable, XML valid), robots.txt, canonical tags (all self-referencing, www/https), noindex on 5 archive pages (intentional) and 404.html.
