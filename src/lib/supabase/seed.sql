-- ClipBox — Seed Data for Development
-- Run via Supabase SQL Editor after schema.sql
-- NOTE: Profile rows for real users are auto-created by the trigger on signup.
-- This seed data populates campaigns and related tables for demo purposes.

-- ─── Campaigns ─────────────────────────────────────────────

INSERT INTO public.campaigns (id, slug, name, description, type, goal, status, owner_name, platforms, cpm_rate, total_deposited, total_paid_out, total_views, total_creators, total_submissions, approval_rate, min_views, max_pay_per_clip, max_submissions_per_day, game_category, requirements, hashtags, idea_starters, content_links, faq, min_video_length, caption_instructions, require_application, require_sound, require_demographics, bonus_prize, start_date, end_date, created_at)
VALUES
(
  'a0000000-0000-0000-0000-000000000001',
  'beast-games-s2',
  'Beast Games Season 2',
  'MrBeast''s Beast Games is back for Season 2! Clip the most insane, hilarious, and jaw-dropping moments from Beast Games episodes and post them as short-form content. The best clips will be featured on Jimmy''s socials.',
  'EXISTING_CONTENT', 'YOUTUBE_VIEWS', 'ACTIVE', 'MrBeast',
  ARRAY['TIKTOK', 'YOUTUBE', 'INSTAGRAM'],
  2.00, 50000, 3185, 1990000, 127, 342, 74, 1000, 500, 3,
  ARRAY['youtube_content'],
  ARRAY['Must use clips from official Beast Games episodes only', 'Video must be at least 15 seconds long', 'Must include #BeastGames and #ClipBox in caption', 'English language only', 'No negative or disparaging content about contestants', 'Likes and comments must be enabled'],
  ARRAY['#BeastGames', '#BeastGamesS2', '#MrBeast', '#ClipBox'],
  ARRAY['Spectacle: crazy sets, unbelievable challenges, massive scale moments', 'Humor: the funniest contestant reactions and fails', 'Drama: elimination tension, close calls, emotional moments', 'Behind the scenes: production details viewers might miss'],
  '[{"type":"YouTube","label":"Beast Games Season 2 Playlist","url":"https://youtube.com/playlist?list=example"},{"type":"Google Drive","label":"Official B-Roll & Assets","url":"https://drive.google.com/drive/folders/example"}]'::jsonb,
  '[{"question":"Can I use content from Season 1?","answer":"No, only Season 2 episodes are eligible for this campaign."},{"question":"What about fan-made edits with multiple episodes?","answer":"Mashup edits from multiple S2 episodes are allowed and often perform well!"},{"question":"How long does review take?","answer":"Most submissions are reviewed within 24-48 hours."}]'::jsonb,
  15, 'Include all required hashtags. Add an engaging hook in the first line of your caption.',
  false, false, false,
  '{"amount":5000,"description":"Jimmy personally picks the best clip at campaign end. Winner gets $5,000 bonus."}'::jsonb,
  '2026-02-15', '2026-04-15', '2026-02-10'
),
(
  'a0000000-0000-0000-0000-000000000002',
  'hypelands-smp',
  'HypeLands SMP Launch',
  'HypeLands is a brand new Minecraft SMP server launching March 20th. Create scripted voiceover content telling viewers why they should join. Focus on unique server features: custom enchants, player-run economy, weekly events, and massive build competitions.',
  'SCRIPTED_VOICEOVER', 'PLAYER_ACQUISITION', 'ACTIVE', 'Hypixel Studios',
  ARRAY['TIKTOK', 'YOUTUBE'],
  0.75, 5000, 420, 700000, 34, 89, 82, 500, 100, 2,
  ARRAY['minecraft'],
  ARRAY['Must be scripted voiceover format', 'Include server IP: play.hypelands.net in video', 'Minimum 20 seconds', 'Show actual gameplay from the server', 'English only'],
  ARRAY['#HypeLands', '#Minecraft', '#MinecraftServer', '#ClipBox'],
  ARRAY['''This Minecraft server is actually insane'' — showcase 3 unique features', '''I found the best Minecraft server'' — first impressions tour', '''You need to try this server'' — focus on one killer feature'],
  '[{"type":"Google Drive","label":"Server Feature Screenshots","url":"https://drive.google.com/drive/folders/example2"}]'::jsonb,
  '[{"question":"Do I need to record my own gameplay?","answer":"Yes, you must record original gameplay on the server."},{"question":"Can I use a friend''s account?","answer":"No, you must use your own verified Minecraft account and linked social media."}]'::jsonb,
  20, 'Include server IP in caption. Use all required hashtags.',
  false, false, false, NULL,
  '2026-03-01', '2026-04-01', '2026-02-25'
),
(
  'a0000000-0000-0000-0000-000000000003',
  'peak-launch',
  'PEAK Launch Campaign',
  'PEAK is the hottest new social deduction game on Steam. Record your funniest, most chaotic, and most clutch gameplay moments. We want authentic reactions and wild plays — not scripted content.',
  'GAMEPLAY', 'PLAYER_ACQUISITION', 'ACTIVE', 'PEAK Studios',
  ARRAY['TIKTOK', 'YOUTUBE', 'INSTAGRAM'],
  1.50, 17000, 2100, 1750000, 89, 210, 68, 1000, 300, 3,
  ARRAY['social_party_games', 'pc_singleplayer'],
  ARRAY['Must be original gameplay footage', 'Show the game name clearly in at least one frame', 'Minimum 10 seconds', 'No hate speech or toxic behavior', 'Must include a Steam link in bio or caption'],
  ARRAY['#PEAK', '#PEAKGame', '#SteamGame', '#ClipBox'],
  ARRAY['Clutch plays: imposter wins, last-second saves', 'Funny moments: miscommunication, trust betrayals', 'Squad content: play with friends for best reactions'],
  '[]'::jsonb,
  '[{"question":"Do I need to buy the game?","answer":"PEAK is free-to-play on Steam!"}]'::jsonb,
  10, 'Link to PEAK on Steam in your bio or caption.',
  false, false, false, NULL,
  '2026-02-20', '2026-03-31', '2026-02-15'
),
(
  'a0000000-0000-0000-0000-000000000004',
  'blox-fruits-update-25',
  'Blox Fruits Update 25',
  'The biggest Blox Fruits update ever is here! Create gameplay clips showcasing the new fruits, islands, and combat system. We''re looking for hype content that gets players excited to log in.',
  'GAMEPLAY', 'PLAYER_ACQUISITION', 'ENDING_SOON', 'Gamer Robot',
  ARRAY['TIKTOK', 'YOUTUBE'],
  0.50, 10000, 7200, 18000000, 245, 890, 71, 500, 50, 5,
  ARRAY['roblox'],
  ARRAY['Must show Update 25 content specifically', 'Minimum 8 seconds', 'No exploits or glitches', 'Must include game link in caption'],
  ARRAY['#BloxFruits', '#Roblox', '#BloxFruitsUpdate25', '#ClipBox'],
  ARRAY['New fruit showcases and combos', 'Island exploration and boss fights', 'Before vs after update comparisons'],
  '[]'::jsonb, '[]'::jsonb,
  8, 'Include Blox Fruits Roblox game link.',
  false, false, false, NULL,
  '2026-02-01', '2026-03-12', '2026-01-28'
),
(
  'a0000000-0000-0000-0000-000000000005',
  'razer-gaming-creators',
  'Razer x Gaming Creators',
  'Integrate Razer products naturally into your gaming content. Show your setup, unbox new gear, or feature Razer peripherals in your gameplay videos. Authentic integration only — no hard sells.',
  'LIGHT_INTEGRATION', 'BRAND_AWARENESS', 'ACTIVE', 'Razer',
  ARRAY['TIKTOK', 'YOUTUBE', 'INSTAGRAM'],
  1.75, 25000, 1500, 1070000, 42, 95, 65, 2000, 400, 1,
  ARRAY['fps_competitive', 'social_party_games'],
  ARRAY['Razer product must be visible for at least 3 seconds', 'Must feel authentic — no scripted ad reads', 'No competitor products visible', 'Minimum 15 seconds', 'Must tag @Razer'],
  ARRAY['#Razer', '#RazerPartner', '#GamingSetup', '#ad'],
  ARRAY['Setup tours featuring Razer gear', 'Unboxing reactions', 'Gameplay with Razer peripherals visible in hand-cam'],
  '[{"type":"External URL","label":"Razer Brand Guidelines","url":"https://razer.com/brand-guidelines"}]'::jsonb,
  '[{"question":"Do I need to own Razer products?","answer":"Yes, you must own the product shown. We may send products to top performers."},{"question":"Is this an #ad?","answer":"Yes, you must disclose with #ad per FTC guidelines. This is required."}]'::jsonb,
  15, 'Tag @Razer. Include #ad for FTC compliance.',
  true, false, false, NULL,
  '2026-03-01', '2026-05-01', '2026-02-25'
);

-- ─── CRM Entries ───────────────────────────────────────────

INSERT INTO public.crm_entries (brand_name, contact_name, contact_email, brief, status, campaign_id, created_at)
VALUES
('Epic Games', 'Sarah Chen', 'sarah@epic.com', 'Fortnite Chapter 6 launch campaign — need 500+ clippers, $100K budget, 2-week window', 'in_progress', NULL, '2026-03-05'),
('Hypixel Studios', 'Mike Torres', 'mike@hypixel.net', 'Hytale closed beta campaign — scripted voiceover creators, $25K budget', 'new', NULL, '2026-03-07'),
('MrBeast', 'Reed Duchscher', 'reed@nightmedia.co', 'Beast Games Season 2 clip campaign — $50K deposited, launched Feb 15', 'launched', 'a0000000-0000-0000-0000-000000000001', '2026-02-10'),
('G Fuel', 'Alex Johnson', 'alex@gfuel.com', 'Light integration campaign for gaming creators — product placement, $15K budget', 'closed', NULL, '2026-01-20');
