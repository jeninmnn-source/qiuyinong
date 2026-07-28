INSERT OR IGNORE INTO card_profiles(
  id,
  original_input,
  internal_card_code,
  display_name,
  raw_card_header,
  bin_6,
  iin_8,
  internal_prefix,
  description,
  status,
  created_at,
  updated_at,
  created_by
) VALUES(
  'demo-e39',
  'E39 - MCUK23501901',
  'E39',
  'E39',
  'MCUK23501901',
  '235019',
  '23501901',
  'MCUK',
  'VCC；HandyAPI 网页已查询',
  'active',
  '2026-07-27T04:30:34.861Z',
  '2026-07-27T08:29:45.735Z',
  'codex-web-research'
);
