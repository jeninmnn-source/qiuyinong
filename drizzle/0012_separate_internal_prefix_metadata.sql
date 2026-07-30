CREATE TABLE IF NOT EXISTS `internal_card_attributes` (
  `id` text PRIMARY KEY NOT NULL,
  `card_profile_id` text NOT NULL,
  `raw_prefix` text NOT NULL,
  `payment_network` text,
  `issuer_country` text,
  `availability_scope` text,
  `card_mode` text,
  `currencies` text,
  `three_ds_status` text,
  `cross_border_fee` text,
  `source_name` text NOT NULL,
  `source_url` text NOT NULL,
  `source_grade` text NOT NULL,
  `raw_summary` text NOT NULL,
  `confidence_score` real NOT NULL,
  `verification_status` text NOT NULL,
  `provided_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `internal_card_attributes_card_idx`
ON `internal_card_attributes` (`card_profile_id`);
--> statement-breakpoint
INSERT OR REPLACE INTO internal_card_attributes(
  id,card_profile_id,raw_prefix,payment_network,issuer_country,availability_scope,
  card_mode,currencies,three_ds_status,cross_border_fee,source_name,source_url,
  source_grade,raw_summary,confidence_score,verification_status,provided_at
) VALUES
('internal-attr-p38-4938','card-p38-4938','4938','VISA/维萨','Hong Kong/中国香港','仅限 HK','共享卡（图片后缀截断）','USD、EUR、GBP、HKD','支持','图片未说明，不代表无费用','用户提供内部资料截图','internal://user-submission/card-bin-rules-20260730','D','香港 VISA 卡；广告投流；3DS 支持。',50,'manual_review','2026-07-30T05:11:42.162Z'),
('internal-attr-p17','card-p17','4917','VISA/维萨','Hong Kong/中国香港','仅限 HK','共享卡（图片后缀截断）','USD、EUR、GBP、HKD','不支持','图片未说明，不代表无费用','用户提供内部资料截图','internal://user-submission/card-bin-rules-20260730','D','香港 VISA 卡；即将弃用；3DS 不支持。',50,'manual_review','2026-07-30T05:11:42.162Z'),
('internal-attr-p66','card-p66','4866','VISA/维萨','United States/美国','不限制','共享卡（图片后缀截断）','USD','不支持','非美地区交易有跨境交易手续费，费率未提供','用户提供内部资料截图','internal://user-submission/card-bin-rules-20260730','D','美国 VISA 卡；ChatGPT 订阅等美国软件费用；3DS 不支持。',50,'manual_review','2026-07-30T05:11:42.162Z'),
('internal-attr-p38-4288','card-p38-4288','4288','VISA/维萨','United States/美国','不限制','共享卡（图片后缀截断）','USD','不支持','非美地区交易有跨境交易手续费，费率未提供','用户提供内部资料截图','internal://user-submission/card-bin-rules-20260730','D','美国 VISA 卡；ChatGPT API 等美国软件费用；3DS 不支持。',50,'manual_review','2026-07-30T05:11:42.162Z'),
('internal-attr-p29','card-p29','5329','MASTERCARD/万事达','Hong Kong/中国香港','不限制','常规卡','USD','不支持','图片未说明，不代表无费用','用户提供内部资料截图','internal://user-submission/card-bin-rules-20260730','D','香港万事达卡；通用 USD 场景；3DS 不支持。',50,'manual_review','2026-07-30T05:11:42.162Z'),
('internal-attr-p57','card-p57','5157','MASTERCARD/万事达','Hong Kong/中国香港','仅限 HK','共享卡（图片后缀截断）','USD、EUR、GBP、HKD、CAD 等（图片截断）','支持','图片未说明，不代表无费用','用户提供内部资料截图','internal://user-submission/card-bin-rules-20260730','D','香港万事达卡；通用场景和广告 CPC 投流；3DS 支持。',50,'manual_review','2026-07-30T05:11:42.162Z'),
('internal-attr-p34','card-p34','2234','MASTERCARD/万事达','Hong Kong/中国香港','仅限 HK','共享卡（图片后缀截断）','USD、EUR、GBP、HKD、SGD 等（图片截断）','支持','图片未说明，不代表无费用','用户提供内部资料截图','internal://user-submission/card-bin-rules-20260730','D','香港万事达卡；场景同 P57，并用于 OTA；3DS 支持。',50,'manual_review','2026-07-30T05:11:42.162Z'),
('internal-attr-p24','card-p24','5324','MASTERCARD/万事达','Hong Kong/中国香港','仅显示“仅限 C…”（图片截断）','共享卡（图片后缀截断）','USD、EUR、GBP、HKD、CAD 等（图片截断）','支持','图片未说明，不代表无费用','用户提供内部资料截图','internal://user-submission/card-bin-rules-20260730','D','香港万事达卡；场景同 P57；开放主体文字被截断；3DS 支持。',50,'manual_review','2026-07-30T05:11:42.162Z'),
('internal-attr-p62','card-p62','5362','MASTERCARD/万事达','United States/美国','不限制','共享卡（图片后缀截断）','USD','不支持','非美地区交易有跨境交易手续费，费率未提供','用户提供内部资料截图','internal://user-submission/card-bin-rules-20260730','D','美国万事达卡；美国物流大额交易；3DS 不支持。',50,'manual_review','2026-07-30T05:11:42.162Z'),
('internal-attr-p46','card-p46','4746','VISA/维萨','United States/美国','不限制','共享卡（图片后缀截断）','USD','不支持','非美地区交易有跨境交易手续费，费率未提供','用户提供内部资料截图','internal://user-submission/card-bin-rules-20260730','D','美国 VISA 卡；P62/5362 备用；3DS 不支持。',50,'manual_review','2026-07-30T05:11:42.162Z'),
('internal-attr-p87','card-p87','6587','DC/卡组织缩写（完整名称无法确认）','United Kingdom/英国','不限制','共享卡（图片后缀截断）','EUR、GBP、USD、AUD、JPY','支持','图片未说明，不代表无费用','用户提供内部资料截图 + 用户明确确认','internal://user-confirmation/p87-20260730','D','用户确认 P87 为英国卡；使用场景为平台要求欧洲卡；卡组织仅显示 DC。',50,'manual_review','2026-07-30T05:11:42.162Z'),
('internal-attr-p67','card-p67','5367','MASTERCARD/万事达','Hong Kong/中国香港','仅限 HK','共享卡（图片后缀截断）','USD、EUR、GBP、HKD','支持','图片未说明，不代表无费用','用户提供内部资料截图','internal://user-submission/card-bin-rules-20260730','D','香港万事达卡；线下消费和留学；邮寄地址仅限 HK；3DS 支持。',50,'manual_review','2026-07-30T05:11:42.162Z'),
('internal-attr-p20','card-p20','5450','MASTERCARD/万事达','Hong Kong/中国香港','仅限 HK','共享卡（图片后缀截断）','USD、EUR、GBP、HKD、CNH 等（图片截断）','支持','图片未说明，不代表无费用','用户提供内部资料截图','internal://user-submission/card-bin-rules-20260730','D','香港万事达卡；P57/5157 备用；大客户专属；3DS 支持。',50,'manual_review','2026-07-30T05:11:42.162Z'),
('internal-attr-p27','card-p27','53787827','MASTERCARD/万事达','United States/美国','不限制','共享卡（图片后缀截断）','USD','不支持','图片仅显示“无跨境手…”且截断，无法确认','用户提供内部资料截图','internal://user-submission/card-bin-rules-20260730','D','内部图片称美国卡，用于广告投流和物流；称无小额手续费、无失败手续费；与 HandyAPI 国家结果及图片 BIN 显示存在冲突。',50,'conflicting','2026-07-30T05:11:42.162Z'),
('internal-attr-p64','card-p64','6264','UNCONFIRMED/未确认（图片仅显示“银联…”）','Hong Kong/中国香港','仅限 HK','共享卡（图片后缀截断）','USD','支持','图片未说明，不代表无费用','用户提供内部资料截图','internal://user-submission/card-bin-rules-20260730','D','香港卡；Meta 备用；卡组织完整名称无法确认；3DS 支持。',50,'manual_review','2026-07-30T05:11:42.162Z'),
('internal-attr-p22','card-p22','53787222','MASTERCARD/万事达','Hong Kong/中国香港','仅限 HK','共享卡（图片后缀截断）','HKD、USD、EUR、GBP、SGD、JPY、C…（图片截断）','支持','图片未说明，不代表无费用','用户提供内部资料截图','internal://user-submission/card-bin-rules-20260730','D','内部图片称香港卡，用于 OTA 和采购；与 HandyAPI 国家结果冲突。',50,'conflicting','2026-07-30T05:11:42.162Z'),
('internal-attr-p13','card-p13','4413','VISA/维萨','United States/美国','不限制','共享卡（图片后缀截断）','USD','不支持','图片未说明，不代表无费用','用户提供内部资料截图','internal://user-submission/card-bin-rules-20260730','D','美国 VISA 卡；仅 OTA；3DS 不支持。',50,'manual_review','2026-07-30T05:11:42.162Z');
--> statement-breakpoint
DELETE FROM bin_research_results
WHERE source_type='user_supplied_internal_image'
  AND query_length=4
  AND card_profile_id LIKE 'card-p%';
--> statement-breakpoint
UPDATE bin_research_results
SET verification_status='likely'
WHERE id IN ('handy-result-p27-20260730','handy-result-p22-20260730');
--> statement-breakpoint
UPDATE card_field_evidence
SET source_grade='D'
WHERE source_type='user_supplied_internal_image' AND card_profile_id IN ('card-p27','card-p22');
--> statement-breakpoint
UPDATE external_evidence
SET source_grade='D'
WHERE source_type='user_supplied_internal_image' AND card_profile_id IN ('card-p27','card-p22');
--> statement-breakpoint
UPDATE card_profiles
SET description='内部资料：用户确认 P87 为英国卡；图片卡组织仅显示 DC 缩写且完整名称无法确认；用于平台要求欧洲卡的合法场景；开放主体不限制；卡模式为共享卡（图片后缀截断）；账单币种 EUR、GBP、USD、AUD、JPY；3DS 支持；跨境交易费未说明。合规开卡联系 VX：W_iamC。'
WHERE id='card-p87';
--> statement-breakpoint
UPDATE internal_card_knowledge
SET statement='内部资料：用户确认 P87（4 位卡头 6587）为英国卡，用于平台要求欧洲卡的合法场景。',
    country_or_region='United Kingdom/英国（用户确认）',
    limitations='卡组织完整名称无法确认；该地区信息来自用户确认，未经过外部 BIN 验证；跨境交易费：图片未说明，不代表无费用。'
WHERE id='knowledge-p87-20260730';
--> statement-breakpoint
UPDATE card_profiles
SET description='HandyAPI：MASTERCARD/万事达、CREDIT/信用卡、PLATINUM/白金卡、The Saudi National Bank、Saudi Arabia/沙特阿拉伯。内部截图资料：美国卡、开放主体不限制、共享卡（图片后缀截断）、账单币种 USD、3DS 不支持；用于合法广告投流和物流；图片称无小额手续费、无失败手续费；跨境费用文字“无跨境手…”被截断，无法确认。内部国家属性与 HandyAPI 冲突，且图片中的 BIN 显示被截断并可能与 53787827 不一致，需要人工复核。合规开卡联系 VX：W_iamC。'
WHERE id='card-p27';
--> statement-breakpoint
UPDATE card_profiles
SET description='HandyAPI：MASTERCARD/万事达、CREDIT/信用卡、MASTERCARD WORLD ELITE/万事达世界精英卡、Interaudi Bank、United States/美国。内部截图资料：香港卡、开放主体仅限 HK、共享卡（图片后缀截断）、账单币种 HKD、USD、EUR、GBP、SGD、JPY、C…（末尾币种截断）、3DS 支持；用于 OTA 和采购；跨境交易费图片未说明。内部国家属性与 HandyAPI 冲突，需要人工复核。合规开卡联系 VX：W_iamC。'
WHERE id='card-p22';
--> statement-breakpoint
INSERT OR REPLACE INTO change_history(
  id,entity_type,entity_id,action,previous_value,new_value,changed_by,change_reason,created_at
) VALUES
('correct-p-prefix-model-20260730','CardCatalog','batch-p-cards-20260730','metadata_corrected',
 '{"issue":"四位内部卡头曾暂存在 BIN 研究结果"}',
 '{"result":"四位资料迁移至内部属性表；P87 按用户确认保留英国卡；HandyAPI 单源状态恢复为 likely；冲突保留在字段结论"}',
 'codex-review','复核截图及数据模型后纠正，不覆盖原始迁移历史','2026-07-30T06:00:00.000Z');
