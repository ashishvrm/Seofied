import type { PaletteColor } from '@/lib/ui/paletteColor';

export const AUDIT_SEVERITIES = ['error', 'warning', 'notice'] as const;
export type AuditSeverity = (typeof AUDIT_SEVERITIES)[number];

export const AUDIT_SEVERITY_LABELS: Record<AuditSeverity, { singular: string; plural: string; color: PaletteColor }> = {
  error: { singular: 'Error', plural: 'Errors', color: 'danger' },
  warning: { singular: 'Warning', plural: 'Warnings', color: 'chart-4' },
  notice: { singular: 'Notice', plural: 'Notices', color: 'chart-2' },
};

export const AUDIT_CATEGORIES = ['crawlability', 'https', 'links', 'content', 'metadata', 'performance', 'mobile', 'structured_data', 'international'] as const;
export type AuditCategory = (typeof AUDIT_CATEGORIES)[number];

export const AUDIT_CATEGORY_LABELS: Record<AuditCategory, string> = {
  crawlability: 'Crawlability & indexing',
  https: 'HTTPS & security',
  links: 'Internal & external links',
  content: 'Content',
  metadata: 'Titles & descriptions',
  performance: 'Performance',
  mobile: 'Mobile',
  structured_data: 'Structured data & sharing',
  international: 'Language & international',
};

export type AuditCheckDefinition = {
  key: string;
  title: string;
  severity: AuditSeverity;
  category: AuditCategory;
  /** Why it matters, in plain words. */
  why: string;
  howToFix: string[];
};

/** Every check the site audit runs. Keys are stored with results, so never rename one. */
export const AUDIT_CHECKS = [
  // Errors
  {
    key: 'http_4xx',
    title: 'Pages return a 4XX error',
    severity: 'error',
    category: 'crawlability',
    why: 'Visitors and search engines hit a dead end, and any ranking those URLs had is lost.',
    howToFix: [
      'Restore the page if it was removed by mistake.',
      'Otherwise 301-redirect it to the closest live page.',
      'Update the internal links that point to it.',
    ],
  },
  {
    key: 'http_5xx',
    title: 'Pages return a 5XX server error',
    severity: 'error',
    category: 'crawlability',
    why: 'Server errors stop Google from crawling; repeated 5XX responses get pages dropped from the index.',
    howToFix: ['Check the server and application logs for these URLs.', 'Fix the failing code path or capacity issue.', 'Re-run the audit to confirm.'],
  },
  {
    key: 'unreachable',
    title: 'Pages could not be fetched',
    severity: 'error',
    category: 'crawlability',
    why: 'Timeouts, connection or TLS failures mean neither people nor crawlers can load the page.',
    howToFix: [
      'Open the URL yourself to confirm it times out.',
      'Check DNS, TLS certificates and firewall rules for bots.',
      'Speed up the server response if it is slow to answer.',
    ],
  },
  {
    key: 'broken_internal_links',
    title: 'Internal links point to broken pages',
    severity: 'error',
    category: 'links',
    why: 'Broken links waste crawl budget, leak link equity and frustrate visitors.',
    howToFix: ['Edit each page listed and point the link at a live URL.', 'If many links share a target, redirect that target instead.'],
  },
  {
    key: 'broken_internal_images',
    title: 'Images on the site are broken',
    severity: 'error',
    category: 'content',
    why: 'Missing images look broken to visitors and lose image-search traffic.',
    howToFix: ['Re-upload the image or fix its path.', 'Remove the image tag if the image is no longer needed.'],
  },
  {
    key: 'redirect_loop',
    title: 'Redirect loops',
    severity: 'error',
    category: 'crawlability',
    why: 'The URL redirects back to itself, so it can never load.',
    howToFix: ['Trace the redirect rules for these URLs.', 'Make every redirect end on a page that returns 200.'],
  },
  {
    key: 'missing_title',
    title: 'Pages have no title tag',
    severity: 'error',
    category: 'metadata',
    why: 'The title is the headline in search results; without one Google writes its own, usually worse.',
    howToFix: ['Add a unique <title> of 30–60 characters that names the page’s main topic.'],
  },
  {
    key: 'duplicate_title',
    title: 'Pages share the same title',
    severity: 'error',
    category: 'metadata',
    why: 'Duplicate titles make pages compete with each other and confuse which one should rank.',
    howToFix: [
      'Give every page a title that describes what is unique about it.',
      'If the pages really are duplicates, consolidate them with a canonical or redirect.',
    ],
  },
  {
    key: 'duplicate_content',
    title: 'Pages have duplicate content',
    severity: 'error',
    category: 'content',
    why: 'Identical pages split ranking signals; Google picks one and may ignore the rest.',
    howToFix: ['Merge the duplicates into one page and redirect the others.', 'Or add a canonical tag on each copy pointing at the main version.'],
  },
  {
    key: 'canonical_broken',
    title: 'Canonical tags point to broken or redirected pages',
    severity: 'error',
    category: 'crawlability',
    why: 'A canonical that points at a dead or redirecting URL tells Google to index a page that can’t be shown.',
    howToFix: ['Point the canonical at the live, final URL (usually the page itself).'],
  },
  {
    key: 'not_https',
    title: 'Pages are not served over HTTPS',
    severity: 'error',
    category: 'https',
    why: 'Browsers mark HTTP pages “Not secure” and HTTPS is a ranking signal.',
    howToFix: ['Install a TLS certificate.', 'Redirect every HTTP URL to its HTTPS version with a 301.'],
  },
  {
    key: 'mixed_content',
    title: 'HTTPS pages load insecure (HTTP) resources',
    severity: 'error',
    category: 'https',
    why: 'Browsers block or warn about insecure scripts and images on secure pages.',
    howToFix: ['Change the listed resource URLs to https://.', 'Host the resource yourself if the provider has no HTTPS.'],
  },
  {
    key: 'sitemap_broken_urls',
    title: 'The sitemap lists broken or redirected URLs',
    severity: 'error',
    category: 'crawlability',
    why: 'Sitemaps should only list live, canonical pages; anything else wastes crawl budget and erodes trust in the sitemap.',
    howToFix: ['Remove the listed URLs from the sitemap, or replace them with their final URLs.', 'Regenerate the sitemap automatically from published pages.'],
  },
  // Warnings
  {
    key: 'missing_meta_description',
    title: 'Pages have no meta description',
    severity: 'warning',
    category: 'metadata',
    why: 'The description is your ad copy in search results; without one Google pulls a random snippet.',
    howToFix: ['Write a 120–160 character summary with the main keyword and a reason to click.'],
  },
  {
    key: 'duplicate_meta_description',
    title: 'Pages share the same meta description',
    severity: 'warning',
    category: 'metadata',
    why: 'Repeated descriptions make results look identical and lower click-through.',
    howToFix: ['Write a description specific to each page.'],
  },
  {
    key: 'title_too_long',
    title: 'Titles are too long',
    severity: 'warning',
    category: 'metadata',
    why: 'Titles over about 60 characters get cut off in results, hiding the end of your message.',
    howToFix: ['Keep titles under 60 characters with the most important words first.'],
  },
  {
    key: 'missing_h1',
    title: 'Pages have no H1 heading',
    severity: 'warning',
    category: 'content',
    why: 'The H1 tells readers and search engines what the page is about.',
    howToFix: ['Add one H1 that states the page topic, close to the title.'],
  },
  {
    key: 'low_word_count',
    title: 'Pages have little text',
    severity: 'warning',
    category: 'content',
    why: 'Thin pages rarely rank; they don’t answer the searcher’s question in enough depth.',
    howToFix: ['Expand the page with useful detail (aim for 300+ words where it fits the intent).', 'Or noindex it if it isn’t meant to rank.'],
  },
  {
    key: 'images_missing_alt',
    title: 'Images are missing alt text',
    severity: 'warning',
    category: 'content',
    why: 'Alt text makes images accessible to screen readers and helps them rank in image search.',
    howToFix: ['Describe each meaningful image in a short alt attribute.', 'Use alt="" for purely decorative images.'],
  },
  {
    key: 'slow_response',
    title: 'Pages are slow to respond',
    severity: 'warning',
    category: 'performance',
    why: 'Responses over 1.5 seconds delay everything else and hurt Core Web Vitals.',
    howToFix: ['Add page caching or a CDN.', 'Profile slow database queries and third-party calls on these pages.'],
  },
  {
    key: 'large_html',
    title: 'Pages have very large HTML',
    severity: 'warning',
    category: 'performance',
    why: 'HTML over 1 MB is slow to download and parse, especially on mobile.',
    howToFix: ['Move inline scripts, styles and data into separate cached files.', 'Paginate very long lists.'],
  },
  {
    key: 'uncompressed',
    title: 'Pages are not compressed',
    severity: 'warning',
    category: 'performance',
    why: 'Gzip or Brotli cuts HTML size by 70–80% for free.',
    howToFix: ['Turn on Brotli or gzip compression for text responses on the server or CDN.'],
  },
  {
    key: 'poor_core_web_vitals',
    title: 'Key pages have poor Core Web Vitals',
    severity: 'warning',
    category: 'performance',
    why: 'Core Web Vitals are a ranking signal and a direct measure of how fast the page feels.',
    howToFix: ['Open Core Web Vitals in this audit for the slowest metric and the top fixes PageSpeed suggests.'],
  },
  {
    key: 'redirect_chain',
    title: 'Redirect chains',
    severity: 'warning',
    category: 'crawlability',
    why: 'Each extra hop slows the page and loses a little link equity.',
    howToFix: ['Point the first URL straight at the final destination.'],
  },
  {
    key: 'temporary_redirects',
    title: 'Temporary (302/307) redirects',
    severity: 'warning',
    category: 'crawlability',
    why: 'Temporary redirects tell Google to keep the old URL indexed; permanent moves should use 301.',
    howToFix: ['Change permanent moves to 301 (or 308) redirects.'],
  },
  {
    key: 'links_to_redirects',
    title: 'Internal links point to redirects',
    severity: 'warning',
    category: 'links',
    why: 'Linking to a redirect adds a hop for every visit and crawl.',
    howToFix: ['Update the links to point at the final URL.'],
  },
  {
    key: 'broken_external_links',
    title: 'Links to other sites are broken',
    severity: 'warning',
    category: 'links',
    why: 'Dead outbound links make a page look neglected and hurt trust.',
    howToFix: ['Replace each link with a live source, or remove it.'],
  },
  {
    key: 'missing_viewport',
    title: 'Pages have no mobile viewport tag',
    severity: 'warning',
    category: 'mobile',
    why: 'Without a viewport tag phones render the desktop layout zoomed out; Google indexes the mobile version.',
    howToFix: ['Add <meta name="viewport" content="width=device-width, initial-scale=1"> to the page head.'],
  },
  {
    key: 'missing_lang',
    title: 'Pages don’t declare a language',
    severity: 'warning',
    category: 'international',
    why: 'The lang attribute helps screen readers and search engines serve the page to the right audience.',
    howToFix: ['Add lang="en" (or the right language code) to the <html> tag.'],
  },
  {
    key: 'invalid_structured_data',
    title: 'Structured data can’t be read',
    severity: 'warning',
    category: 'structured_data',
    why: 'Broken JSON-LD is ignored, so the page loses rich results it could have had.',
    howToFix: ['Fix the JSON syntax in the listed script blocks.', 'Validate with Google’s Rich Results Test.'],
  },
  {
    key: 'missing_sitemap',
    title: 'No XML sitemap found',
    severity: 'warning',
    category: 'crawlability',
    why: 'A sitemap helps search engines find every page, especially new and deep ones.',
    howToFix: ['Publish /sitemap.xml listing your canonical pages.', 'Reference it in robots.txt and submit it in Search Console.'],
  },
  // Notices
  {
    key: 'title_too_short',
    title: 'Titles are very short',
    severity: 'notice',
    category: 'metadata',
    why: 'Short titles leave out words people search for.',
    howToFix: ['Use 30–60 characters to describe the page and include the main keyword.'],
  },
  {
    key: 'multiple_h1',
    title: 'Pages have more than one H1',
    severity: 'notice',
    category: 'content',
    why: 'One clear H1 makes the page’s topic unambiguous.',
    howToFix: ['Keep one H1 and turn the others into H2s.'],
  },
  {
    key: 'noindex_pages',
    title: 'Pages are set to noindex',
    severity: 'notice',
    category: 'crawlability',
    why: 'These pages won’t appear in search. That’s fine for utility pages, a problem if done by mistake.',
    howToFix: ['Check that each page is meant to be hidden; remove the noindex if not.'],
  },
  {
    key: 'canonical_to_other',
    title: 'Pages point their canonical at another URL',
    severity: 'notice',
    category: 'crawlability',
    why: 'Only the canonical URL is indexed. Correct for duplicates; a mistake on unique pages.',
    howToFix: ['Confirm each page should defer to its canonical; otherwise make the canonical self-referencing.'],
  },
  {
    key: 'blocked_by_robots',
    title: 'Pages are blocked by robots.txt',
    severity: 'notice',
    category: 'crawlability',
    why: 'Blocked pages can’t be crawled, so search engines can’t see their content.',
    howToFix: ['Make sure only private or duplicate areas are disallowed in robots.txt.'],
  },
  {
    key: 'missing_robots_txt',
    title: 'No robots.txt file',
    severity: 'notice',
    category: 'crawlability',
    why: 'robots.txt is where crawlers look for rules and your sitemap location.',
    howToFix: ['Publish /robots.txt with a Sitemap: line (and any Disallow rules you need).'],
  },
  {
    key: 'orphan_sitemap_pages',
    title: 'Sitemap pages with no internal links',
    severity: 'notice',
    category: 'links',
    why: 'Pages only reachable from the sitemap get little authority and are hard for visitors to find.',
    howToFix: ['Link to these pages from related content or navigation.'],
  },
  {
    key: 'single_inlink',
    title: 'Pages with only one internal link',
    severity: 'notice',
    category: 'links',
    why: 'Pages linked from just one place are easy to miss for people and crawlers.',
    howToFix: ['Add contextual links from two or three related pages.'],
  },
  {
    key: 'nofollow_internal_links',
    title: 'Internal links marked nofollow',
    severity: 'notice',
    category: 'links',
    why: 'nofollow on your own links stops authority flowing to your own pages.',
    howToFix: ['Remove rel="nofollow" from internal links unless there’s a specific reason.'],
  },
  {
    key: 'too_many_links',
    title: 'Pages with more than 300 links',
    severity: 'notice',
    category: 'links',
    why: 'Very link-heavy pages dilute the value of each link and overwhelm visitors.',
    howToFix: ['Trim navigation and footer links; keep the most useful ones.'],
  },
  {
    key: 'deep_pages',
    title: 'Pages more than 3 clicks from the start page',
    severity: 'notice',
    category: 'links',
    why: 'Deep pages get crawled less often and receive less authority.',
    howToFix: ['Link to important deep pages from category pages or the homepage.'],
  },
  {
    key: 'long_urls',
    title: 'URLs longer than 115 characters',
    severity: 'notice',
    category: 'crawlability',
    why: 'Long URLs are hard to share and get truncated in results.',
    howToFix: ['Use short, readable slugs for new pages (redirect old URLs if you change them).'],
  },
  {
    key: 'url_format',
    title: 'URLs with uppercase letters or underscores',
    severity: 'notice',
    category: 'crawlability',
    why: 'Mixed case can create duplicate URLs; hyphens separate words better than underscores.',
    howToFix: ['Use lowercase, hyphen-separated slugs for new pages.'],
  },
  {
    key: 'missing_structured_data',
    title: 'Pages without structured data',
    severity: 'notice',
    category: 'structured_data',
    why: 'Schema markup (Organization, Article, FAQ, LocalBusiness…) unlocks rich results.',
    howToFix: ['Add JSON-LD that matches each page type.'],
  },
  {
    key: 'missing_open_graph',
    title: 'Pages without Open Graph tags',
    severity: 'notice',
    category: 'structured_data',
    why: 'Without og:title and og:image, shared links look bare on social and messaging apps.',
    howToFix: ['Add og:title, og:description and og:image to each page.'],
  },
  {
    key: 'missing_hsts',
    title: 'HTTPS without HSTS',
    severity: 'notice',
    category: 'https',
    why: 'HSTS tells browsers to always use HTTPS, closing a downgrade attack window.',
    howToFix: ['Send the Strict-Transport-Security header once every page works over HTTPS.'],
  },
  {
    key: 'invalid_hreflang',
    title: 'hreflang values are not valid language codes',
    severity: 'notice',
    category: 'international',
    why: 'Invalid hreflang is ignored, so the wrong language version may show.',
    howToFix: ['Use ISO 639-1 language codes, optionally with a region (en, en-gb, x-default).'],
  },
  // JavaScript rendering (audits with "Render JavaScript" on)
  {
    key: 'javascript_changes_robots',
    title: 'JavaScript changes whether the page can be indexed',
    severity: 'error',
    category: 'crawlability',
    why: 'Google reads the robots meta tag in the raw HTML first; a noindex that JavaScript adds or removes is applied late or not at all.',
    howToFix: ['Put the final robots meta tag in the HTML the server sends.', 'Don’t add or remove noindex from client-side code.'],
  },
  {
    key: 'javascript_changes_canonical',
    title: 'JavaScript changes the canonical URL',
    severity: 'error',
    category: 'crawlability',
    why: 'Conflicting canonicals in the raw and rendered page leave Google to guess which URL to index.',
    howToFix: ['Send the final canonical link in the server HTML.', 'Remove client-side code that rewrites it.'],
  },
  {
    key: 'content_needs_javascript',
    title: 'Most of the text only appears after JavaScript runs',
    severity: 'warning',
    category: 'content',
    why: 'Google renders JavaScript later and not always; other search engines and AI crawlers often don’t at all, so the content may be missed.',
    howToFix: ['Render the main content on the server (SSR or static generation).', 'Keep at least the headline and key copy in the initial HTML.'],
  },
  {
    key: 'links_need_javascript',
    title: 'Links only appear after JavaScript runs',
    severity: 'warning',
    category: 'links',
    why: 'Crawlers that don’t run JavaScript can’t follow these links, so linked pages are found late or never.',
    howToFix: ['Output navigation and in-content links as <a href> in the server HTML.', 'Avoid links that only exist as click handlers.'],
  },
  {
    key: 'javascript_errors',
    title: 'Pages log JavaScript errors',
    severity: 'notice',
    category: 'performance',
    why: 'Script errors can stop content or links from rendering, for visitors and for Google alike.',
    howToFix: ['Open the page with the browser console and fix the errors listed.', 'Check that scripts load from addresses crawlers can reach.'],
  },
  {
    key: 'javascript_render_failed',
    title: 'Pages couldn’t be rendered with JavaScript',
    severity: 'notice',
    category: 'crawlability',
    why: 'The audit fell back to the raw HTML for these pages; Google’s renderer may struggle with them too.',
    howToFix: ['Check the page loads within 20 seconds without errors.', 'Make sure scripts don’t depend on login, cookies or blocked hosts.'],
  },
] as const satisfies readonly AuditCheckDefinition[];

export type AuditCheckKey = (typeof AUDIT_CHECKS)[number]['key'];

const CHECKS_BY_KEY = new Map<string, AuditCheckDefinition>(AUDIT_CHECKS.map((check) => [check.key, check]));

/** The definition for a stored check key, or undefined for a key this version no longer runs. */
export function findAuditCheck(key: string): AuditCheckDefinition | undefined {
  return CHECKS_BY_KEY.get(key);
}

export function isAuditCheckKey(key: string): key is AuditCheckKey {
  return CHECKS_BY_KEY.has(key);
}
