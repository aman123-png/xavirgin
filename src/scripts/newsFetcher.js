const RssParser = require('rss-parser');
const fs = require('fs');
const path = require('path');

const parser = new RssParser();

// 1. Define your RSS feeds
const FEEDS = [
    'https://news.google.com/rss/search?q=artificial+intelligence',
    'https://techcrunch.com/category/artificial-intelligence/feed/',
    'https://venturebeat.com/category/ai/feed/'
];

// 2. Define the output path
const OUTPUT_DIR = path.join(__dirname, '..', '..', 'assets', 'data');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'ai-news.json');

/**
 * --- NEW HELPER FUNCTION ---
 * Tries to find an image URL from multiple possible RSS fields.
 */
function findImageUrl(item) {
    // 1. Check <enclosure> tag (Best method - Used by VentureBeat)
    if (item.enclosure && item.enclosure.url) {
        return item.enclosure.url;
    }

    // 2. Check <media:content> (Often parsed into item.media)
    if (item.media && item.media.content && item.media.content[0] && item.media.content[0].$) {
         return item.media.content[0].$.url;
    }

    // 3. Check content/description for the first <img> tag (Hack method)
    const content = item.content || item.contentSnippet || item.description || '';
    const match = content.match(/<img[^>]+src="([^">]+)"/);
    if (match && match[1]) {
        return match[1];
    }

    // 4. If no image found
    return null;
}


// The main function that does the work
async function fetchAndSaveNews() {
    console.log('RSS Fetcher: Starting job...');
    let allItems = [];

    // 3. Fetch all feeds
    for (const url of FEEDS) {
        try {
            const feed = await parser.parseURL(url);
            if (feed.items) {
                const source = new URL(feed.link).hostname;
                feed.items.forEach(item => {
                    item.source = source.replace('www.', ''); 
                });
                allItems.push(...feed.items);
            }
        } catch (error) {
            console.error(`RSS Fetcher: Failed to fetch ${url}`, error.message);
        }
    }

    if (allItems.length === 0) {
        console.log('RSS Fetcher: No items found. Exiting.');
        return;
    }

    // 4. Sort by date
    allItems.sort((a, b) => new Date(b.isoDate || b.pubDate) - new Date(a.isoDate || a.pubDate));

    // 5. De-duplicate by title or link
    const uniqueItems = [];
    const seenLinks = new Set();
    for (const item of allItems) {
        if (!seenLinks.has(item.link)) {
            uniqueItems.push(item);
            seenLinks.add(item.link);
        }
    }

    // 6. Get top 10 articles
    // --- MODIFIED SECTION ---
    const top10 = uniqueItems.slice(0, 30).map(item => ({
        title: item.title,
        link: item.link,
        imageUrl: findImageUrl(item), // Use the new helper function
        snippet: item.contentSnippet ? item.contentSnippet.slice(0, 100) + '...' : '',
        source: item.source || 'Unknown',
        pubDate: item.isoDate || item.pubDate
    }));
    // --- END MODIFIED SECTION ---

    // 7. Create directory if it doesn't exist
    if (!fs.existsSync(OUTPUT_DIR)) {
        fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    }

    // 8. Write to JSON file
    try {
        fs.writeFileSync(OUTPUT_FILE, JSON.stringify(top10, null, 2));
        console.log(`RSS Fetcher: Successfully saved ${top10.length} articles to ${OUTPUT_FILE}`);
    } catch (error) {
        console.error('RSS Fetcher: Error writing file:', error);
    }
}

// Export the function so app.js can use it
module.exports = { fetchAndSaveNews };

if (require.main === module) {
    fetchAndSaveNews();
}