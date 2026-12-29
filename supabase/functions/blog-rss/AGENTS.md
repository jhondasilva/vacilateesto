- blog-rss (public read-only RSS) merges published blog_posts (anon key) with staticPosts.ts, a copy of the /blog static list kept in sync by tests/blogRss.test.ts, since functions cannot import src/.

- New editorial batches marked requiresSitePublish stay out of RSS until their published canonical and H1 are verified, so preview-only articles never produce broken Metricool links.
