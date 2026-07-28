UPDATE card_profiles
SET status = 'deleted',
    updated_at = '2026-07-27T05:59:48.631Z'
WHERE id IN (
  'card-c17',
  'card-c18',
  'card-c19',
  'card-e0w00009',
  'card-e0w08',
  'card-ew09',
  'card-unassigned'
);
--> statement-breakpoint
INSERT OR IGNORE INTO change_history(
  id,
  entity_type,
  entity_id,
  action,
  previous_value,
  new_value,
  changed_by,
  change_reason,
  created_at
) VALUES(
  'remove-pending-cards-20260727',
  'CardCatalog',
  'pending-placeholders',
  'soft_delete',
  '{"status":"manual_review","count":7}',
  '{"status":"deleted","count":7}',
  'codex',
  '按用户要求从公开卡片列表移除待确认且没有 BIN/IIN 的占位档案',
  '2026-07-27T05:59:48.631Z'
);