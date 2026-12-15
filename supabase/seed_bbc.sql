-- BBC content reset + seed
-- Run with a service-role key once the new project credentials are supplied.
-- Admin identity tables (user_roles, user_permissions) are deliberately preserved.

begin;

truncate table
  public.articles,
  public.categories,
  public.editable_pages,
  public.site_settings,
  public.homepage_banners,
  public.live_updates,
  public.live_slides,
  public.live_slides_settings,
  public.polls,
  public.poll_votes,
  public.advertisements,
  public.albums,
  public.album_items,
  public.departments,
  public.newspapers,
  public.newspaper_subscriptions,
  public.article_submissions,
  public.election_races,
  public.election_candidates,
  public.election_state_results,
  public.admin_logs
restart identity cascade;

insert into public.categories (name, slug, description, display_order, icon, color)
values
  ('World News', 'world-news', 'Reporting from across the world', 1, 'globe', '#d4af37'),
  ('Daily News', 'daily-news', 'The day’s essential reporting', 2, 'newspaper', '#0a0a0a'),
  ('Politics', 'politics', 'Power, policy and accountability', 3, 'landmark', '#0a0a0a'),
  ('Economy', 'economy', 'Markets, business and the cost of living', 4, 'chart', '#d4af37'),
  ('Climate and Weather', 'climate-and-weather', 'The changing planet', 5, 'cloud', '#d4af37'),
  ('U.S State', 'u-s-state', 'Reporting from across the United States', 6, 'map', '#0a0a0a'),
  ('Cultures and Traditions', 'cultures-and-traditions', 'Arts, ideas and everyday life', 7, 'palette', '#0a0a0a'),
  ('Opinion', 'opinion', 'Analysis and commentary', 8, 'message', '#d4af37'),
  ('Features', 'features', 'Long-form reporting', 9, 'book', '#d4af37'),
  ('Sponsors', 'sponsors', 'Supported content', 10, 'handshake', '#0a0a0a');

insert into public.site_settings (key, value)
values
  ('design_system', '{
    "primaryColor": "#b8860b",
    "secondaryColor": "#0a0a0a",
    "accentColor": "#d4af37",
    "backgroundColor": "",
    "siteName": "BBC",
    "tagline": "British Broadcasting Corporation",
    "logoUrl": "",
    "headlineFont": "Playfair Display",
    "bodyFont": "Source Sans 3",
    "style": "classic"
  }'::jsonb),
  ('maintenance_mode', '{"enabled": false, "message": "We are currently performing scheduled maintenance.", "allowAdmins": true}'::jsonb);

insert into public.editable_pages (page_key, title, content)
values
  ('header', 'Header', '{"navigationLinks": [
    {"name": "Home", "href": "/"},
    {"name": "Live News", "href": "/live-news"},
    {"name": "Opinion", "href": "/opinion"},
    {"name": "Newspapers", "href": "/newspapers"},
    {"name": "Albums", "href": "/albums"},
    {"name": "Subscribe", "href": "/subscribe"},
    {"name": "About", "href": "/about"},
    {"name": "Contact", "href": "/contact"}
  ]}'::jsonb),
  ('footer', 'Footer', '{
    "companyLinks": [
      {"name": "About BBC", "href": "/about"},
      {"name": "Contact", "href": "/contact"},
      {"name": "Careers", "href": "/careers"},
      {"name": "Advertise", "href": "/advertise"}
    ],
    "legalLinks": [
      {"name": "Privacy Policy", "href": "/about"},
      {"name": "Terms of Service", "href": "/about"}
    ],
    "socialLinks": [
      {"name": "Facebook", "href": "#"},
      {"name": "Twitter", "href": "#"},
      {"name": "YouTube", "href": "#"},
      {"name": "Instagram", "href": "#"}
    ],
    "copyrightText": "© 2026 BBC. All rights reserved.",
    "tagline": "British Broadcasting Corporation — independent reporting from around the world."
  }'::jsonb),
  ('about', 'About BBC', '{
    "heroTitle": "About BBC",
    "heroDescription": "BBC is a leading news organisation delivering accurate, independent reporting to audiences worldwide.",
    "storyTitle": "Our Story",
    "storyParagraphs": ["Founded in 1922 to inform, educate and entertain.", "Today the BBC reports from across the world, on air and online."],
    "stats": [
      {"label": "Years of broadcasting", "value": "100+"},
      {"label": "Countries covered", "value": "180+"},
      {"label": "Languages", "value": "40+"},
      {"label": "Weekly reach", "value": "Global"}
    ],
    "values": [
      {"title": "Accuracy", "description": "We verify every fact."},
      {"title": "Global Reach", "description": "Reporting from every region."},
      {"title": "Diversity", "description": "Voices from across the world."},
      {"title": "Excellence", "description": "Standards that earn trust."}
    ]
  }'::jsonb);

commit;

-- Articles are intentionally left empty: publish real reporting through the
-- admin area rather than seeding invented news stories.
