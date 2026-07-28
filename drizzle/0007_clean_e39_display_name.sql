UPDATE card_profiles
SET display_name = 'E39',
    updated_at = '2026-07-27T08:29:45.735Z'
WHERE internal_card_code = 'E39';
--> statement-breakpoint
INSERT OR IGNORE INTO change_history(id,entity_type,entity_id,action,previous_value,new_value,changed_by,change_reason,created_at)
VALUES('clean-e39-display-name-20260727','CardProfile','demo-e39','rename','{"display_name":"E39 · 待研究"}','{"display_name":"E39"}','codex','按用户要求删除待研究文字','2026-07-27T08:29:45.735Z');