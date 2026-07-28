UPDATE card_profiles
SET status = 'active',
    raw_card_header = CASE WHEN raw_card_header = internal_card_code THEN '未提供' ELSE raw_card_header END,
    description = CASE
      WHEN description IS NULL OR description = '' THEN 'VCC；BIN/IIN 暂未提供'
      WHEN instr(description, 'VCC') = 0 THEN 'VCC；' || description
      ELSE description
    END,
    updated_at = '2026-07-27T09:05:00.000Z'
WHERE id IN (
  'card-c17',
  'card-c18',
  'card-c19',
  'card-e0w00009',
  'card-e0w08',
  'card-ew09'
);
--> statement-breakpoint
INSERT OR IGNORE INTO change_history(
  id, entity_type, entity_id, action, previous_value, new_value,
  changed_by, change_reason, created_at
) VALUES(
  'restore-vcc-cards-20260727',
  'CardCatalog',
  'vcc-profiles',
  'restore',
  '{"status":"deleted","count":6}',
  '{"status":"active","count":6,"card_form":"VCC"}',
  'codex',
  '纠正此前将待补充 BIN/IIN 的真实 VCC 档案误作占位项删除的问题；恢复有使用资料的 6 张 VCC，UNASSIGNED 继续保持删除',
  '2026-07-27T09:05:00.000Z'
);