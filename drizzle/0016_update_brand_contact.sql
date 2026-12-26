UPDATE card_profiles
SET description = replace(description, 'VX：W_iamC', '微信：qiutianchuhai')
WHERE instr(description, 'VX：W_iamC') > 0
  AND id IN (
    'card-g00', 'card-g06', 'card-g41', 'card-g77', 'card-g78', 'card-g79', 'card-g80', 'card-g81',
    'card-p38-4938', 'card-p17', 'card-p66', 'card-p38-4288', 'card-p29', 'card-p57',
    'card-p34', 'card-p24', 'card-p62', 'card-p46', 'card-p87', 'card-p67', 'card-p20',
    'card-p27', 'card-p64', 'card-p22', 'card-p13', 'card-s0000001'
  );
--> statement-breakpoint
INSERT OR IGNORE INTO change_history(
  id,entity_type,entity_id,action,previous_value,new_value,changed_by,
  change_reason,created_at
) VALUES (
  'history-brand-contact-20261227','CardCatalog','brand-contact-20261227','brand_contact_updated',
  NULL,'{"brand":"秋天出海","contact":"微信：qiutianchuhai"}','user-update',
  '同步 G 系列、P 系列与 S0000001 的合规开卡联系方式，保留其余业务描述。',
  '2026-12-26T21:31:18.000Z'
);
