INSERT OR IGNORE INTO card_profiles(
  id,original_input,internal_card_code,display_name,raw_card_header,bin_6,iin_8,
  internal_prefix,description,status,created_at,updated_at,created_by
) VALUES
('card-g00','G00 - 47210700','G00','G00','47210700','472107','47210700',NULL,'美卡；AI 订阅：Claude；合规开卡联系 VX：W_iamC；HandyAPI BIN List 网页已查询（单一 C 级来源，需人工复核）','active','2026-07-30T04:27:44.711Z','2026-07-30T04:27:44.711Z','codex-web-research'),
('card-g06','G06 - 40041606','G06','G06','40041606','400416','40041606',NULL,'美卡；AI 订阅：Claude；合规开卡联系 VX：W_iamC；HandyAPI BIN List 网页已查询（单一 C 级来源，需人工复核）','active','2026-07-30T04:27:44.711Z','2026-07-30T04:27:44.711Z','codex-web-research'),
('card-g41','G41 - 40041641','G41','G41','40041641','400416','40041641',NULL,'美卡；AI 订阅：Claude；合规开卡联系 VX：W_iamC；HandyAPI BIN List 网页已查询（单一 C 级来源，需人工复核）','active','2026-07-30T04:27:44.711Z','2026-07-30T04:27:44.711Z','codex-web-research'),
('card-g77','G77 - 43612077','G77','G77','43612077','436120','43612077',NULL,'美卡；AI 订阅：Claude；合规开卡联系 VX：W_iamC；HandyAPI BIN List 网页已查询（单一 C 级来源，需人工复核）','active','2026-07-30T04:27:44.711Z','2026-07-30T04:27:44.711Z','codex-web-research'),
('card-g78','G78 - 43612078','G78','G78','43612078','436120','43612078',NULL,'美卡；AI 订阅：Claude；合规开卡联系 VX：W_iamC；HandyAPI BIN List 网页已查询（单一 C 级来源，需人工复核）','active','2026-07-30T04:27:44.711Z','2026-07-30T04:27:44.711Z','codex-web-research'),
('card-g79','G79 - 43612079','G79','G79','43612079','436120','43612079',NULL,'美卡；AI 订阅：Claude；合规开卡联系 VX：W_iamC；HandyAPI BIN List 网页已查询（单一 C 级来源，需人工复核）','active','2026-07-30T04:27:44.711Z','2026-07-30T04:27:44.711Z','codex-web-research'),
('card-g80','G80 - 43612080','G80','G80','43612080','436120','43612080',NULL,'美卡；AI 订阅：Claude；合规开卡联系 VX：W_iamC；HandyAPI BIN List 网页已查询（单一 C 级来源，需人工复核）','active','2026-07-30T04:27:44.711Z','2026-07-30T04:27:44.711Z','codex-web-research'),
('card-g81','G81 - 43612081','G81','G81','43612081','436120','43612081',NULL,'美卡；AI 订阅：Claude；合规开卡联系 VX：W_iamC；HandyAPI BIN List 网页已查询（单一 C 级来源，需人工复核）','active','2026-07-30T04:27:44.711Z','2026-07-30T04:27:44.711Z','codex-web-research');
--> statement-breakpoint
INSERT OR IGNORE INTO research_runs(
  id,card_profile_id,trigger_type,requested_bins,status,started_at,completed_at,
  provider_count,failure_count,change_summary
) VALUES
('handy-run-g00-20260730','card-g00','handyapi_web_lookup','["47210700"]','completed','2026-07-30T04:27:44.711Z','2026-07-30T04:27:44.711Z',1,0,'["HandyAPI 网页查询完成：VISA、CREDIT、BUSINESS、COLUMN N.A.、United States；单一 C 级来源，状态 likely"]'),
('handy-run-g06-20260730','card-g06','handyapi_web_lookup','["40041606"]','completed','2026-07-30T04:27:44.711Z','2026-07-30T04:27:44.711Z',1,0,'["HandyAPI 网页查询完成：VISA、CREDIT、United States；等级与发卡机构未提供；单一 C 级来源，状态 likely"]'),
('handy-run-g41-20260730','card-g41','handyapi_web_lookup','["40041641"]','completed','2026-07-30T04:27:44.711Z','2026-07-30T04:27:44.711Z',1,0,'["HandyAPI 网页查询完成：VISA、CREDIT、United States；等级与发卡机构未提供；单一 C 级来源，状态 likely"]'),
('handy-run-g77-20260730','card-g77','handyapi_web_lookup','["43612077"]','completed','2026-07-30T04:27:44.711Z','2026-07-30T04:27:44.711Z',1,0,'["HandyAPI 网页查询完成：VISA、CREDIT、TRADITIONAL、THE NATIONAL BANK OF INDIANAPOLIS、United States；单一 C 级来源，状态 likely"]'),
('handy-run-g78-20260730','card-g78','handyapi_web_lookup','["43612078"]','completed','2026-07-30T04:27:44.711Z','2026-07-30T04:27:44.711Z',1,0,'["HandyAPI 网页查询完成：VISA、CREDIT、TRADITIONAL、THE NATIONAL BANK OF INDIANAPOLIS、United States；单一 C 级来源，状态 likely"]'),
('handy-run-g79-20260730','card-g79','handyapi_web_lookup','["43612079"]','completed','2026-07-30T04:27:44.711Z','2026-07-30T04:27:44.711Z',1,0,'["HandyAPI 网页查询完成：VISA、CREDIT、TRADITIONAL、THE NATIONAL BANK OF INDIANAPOLIS、United States；单一 C 级来源，状态 likely"]'),
('handy-run-g80-20260730','card-g80','handyapi_web_lookup','["43612080"]','completed','2026-07-30T04:27:44.711Z','2026-07-30T04:27:44.711Z',1,0,'["HandyAPI 网页查询完成：VISA、CREDIT、TRADITIONAL、THE NATIONAL BANK OF INDIANAPOLIS、United States；单一 C 级来源，状态 likely"]'),
('handy-run-g81-20260730','card-g81','handyapi_web_lookup','["43612081"]','completed','2026-07-30T04:27:44.711Z','2026-07-30T04:27:44.711Z',1,0,'["HandyAPI 网页查询完成：VISA、CREDIT、TRADITIONAL、THE NATIONAL BANK OF INDIANAPOLIS、United States；单一 C 级来源，状态 likely"]');
--> statement-breakpoint
INSERT OR IGNORE INTO bin_research_results(
  id,card_profile_id,queried_bin,query_length,payment_network,issuer_name,
  issuer_country,issuer_country_code,card_type,funding_type,product_name,
  commercial_or_consumer,prepaid_status,virtual_card_status,reloadable_status,
  issuer_website,source_name,source_url,source_type,source_grade,retrieved_at,
  raw_response,confidence_score,verification_status
) VALUES
('handy-result-g00-20260730','card-g00','47210700',8,'VISA/维萨','COLUMN N.A./Column N.A. 银行','United States/美国',NULL,'CREDIT/信用卡',NULL,'BUSINESS/商务级',NULL,NULL,NULL,NULL,NULL,'HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','2026-07-30T04:27:44.711Z','{"Scheme":"VISA","Type":"CREDIT","Tier":"BUSINESS","Luhn":true,"Issuer/Bank":"COLUMN N.A.","Country":"United States"}',65,'likely'),
('handy-result-g06-20260730','card-g06','40041606',8,'VISA/维萨',NULL,'United States/美国',NULL,'CREDIT/信用卡',NULL,NULL,NULL,NULL,NULL,NULL,NULL,'HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','2026-07-30T04:27:44.711Z','{"Scheme":"VISA","Type":"CREDIT","Tier":"?","Luhn":true,"Issuer/Bank":"?","Country":"United States"}',65,'likely'),
('handy-result-g41-20260730','card-g41','40041641',8,'VISA/维萨',NULL,'United States/美国',NULL,'CREDIT/信用卡',NULL,NULL,NULL,NULL,NULL,NULL,NULL,'HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','2026-07-30T04:27:44.711Z','{"Scheme":"VISA","Type":"CREDIT","Tier":"?","Luhn":true,"Issuer/Bank":"?","Country":"United States"}',65,'likely'),
('handy-result-g77-20260730','card-g77','43612077',8,'VISA/维萨','THE NATIONAL BANK OF INDIANAPOLIS/印第安纳波利斯国家银行','United States/美国',NULL,'CREDIT/信用卡',NULL,'TRADITIONAL/传统级',NULL,NULL,NULL,NULL,NULL,'HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','2026-07-30T04:27:44.711Z','{"Scheme":"VISA","Type":"CREDIT","Tier":"TRADITIONAL","Luhn":true,"Issuer/Bank":"THE NATIONAL BANK OF INDIANAPOLIS","Country":"United States"}',65,'likely'),
('handy-result-g78-20260730','card-g78','43612078',8,'VISA/维萨','THE NATIONAL BANK OF INDIANAPOLIS/印第安纳波利斯国家银行','United States/美国',NULL,'CREDIT/信用卡',NULL,'TRADITIONAL/传统级',NULL,NULL,NULL,NULL,NULL,'HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','2026-07-30T04:27:44.711Z','{"Scheme":"VISA","Type":"CREDIT","Tier":"TRADITIONAL","Luhn":true,"Issuer/Bank":"THE NATIONAL BANK OF INDIANAPOLIS","Country":"United States"}',65,'likely'),
('handy-result-g79-20260730','card-g79','43612079',8,'VISA/维萨','THE NATIONAL BANK OF INDIANAPOLIS/印第安纳波利斯国家银行','United States/美国',NULL,'CREDIT/信用卡',NULL,'TRADITIONAL/传统级',NULL,NULL,NULL,NULL,NULL,'HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','2026-07-30T04:27:44.711Z','{"Scheme":"VISA","Type":"CREDIT","Tier":"TRADITIONAL","Luhn":true,"Issuer/Bank":"THE NATIONAL BANK OF INDIANAPOLIS","Country":"United States"}',65,'likely'),
('handy-result-g80-20260730','card-g80','43612080',8,'VISA/维萨','THE NATIONAL BANK OF INDIANAPOLIS/印第安纳波利斯国家银行','United States/美国',NULL,'CREDIT/信用卡',NULL,'TRADITIONAL/传统级',NULL,NULL,NULL,NULL,NULL,'HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','2026-07-30T04:27:44.711Z','{"Scheme":"VISA","Type":"CREDIT","Tier":"TRADITIONAL","Luhn":true,"Issuer/Bank":"THE NATIONAL BANK OF INDIANAPOLIS","Country":"United States"}',65,'likely'),
('handy-result-g81-20260730','card-g81','43612081',8,'VISA/维萨','THE NATIONAL BANK OF INDIANAPOLIS/印第安纳波利斯国家银行','United States/美国',NULL,'CREDIT/信用卡',NULL,'TRADITIONAL/传统级',NULL,NULL,NULL,NULL,NULL,'HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','2026-07-30T04:27:44.711Z','{"Scheme":"VISA","Type":"CREDIT","Tier":"TRADITIONAL","Luhn":true,"Issuer/Bank":"THE NATIONAL BANK OF INDIANAPOLIS","Country":"United States"}',65,'likely');
--> statement-breakpoint
WITH cards(card_id,run_id) AS (
  VALUES
  ('card-g00','handy-run-g00-20260730'),('card-g06','handy-run-g06-20260730'),
  ('card-g41','handy-run-g41-20260730'),('card-g77','handy-run-g77-20260730'),
  ('card-g78','handy-run-g78-20260730'),('card-g79','handy-run-g79-20260730'),
  ('card-g80','handy-run-g80-20260730'),('card-g81','handy-run-g81-20260730')
),
fields(field_name) AS (
  VALUES
  ('payment_network'),('card_type'),('product_name'),('issuer_name'),
  ('issuer_country'),('issuer_country_code'),('funding_type'),
  ('commercial_or_consumer'),('prepaid_status'),('virtual_card_status'),
  ('issuing_program'),('issuer_website')
)
INSERT OR IGNORE INTO card_field_values(
  id,card_profile_id,field_name,final_value,confidence_score,
  verification_status,source_count,research_run_id,updated_at
)
SELECT
  cards.card_id || ':' || fields.field_name,
  cards.card_id,
  fields.field_name,
  CASE fields.field_name
    WHEN 'payment_network' THEN COALESCE(results.payment_network,'未提供')
    WHEN 'card_type' THEN COALESCE(results.card_type,'未提供')
    WHEN 'product_name' THEN COALESCE(results.product_name,'未提供')
    WHEN 'issuer_name' THEN COALESCE(results.issuer_name,'未提供')
    WHEN 'issuer_country' THEN COALESCE(results.issuer_country,'未提供')
    WHEN 'issuer_country_code' THEN COALESCE(results.issuer_country_code,'未提供')
    WHEN 'funding_type' THEN COALESCE(results.funding_type,'未提供')
    WHEN 'commercial_or_consumer' THEN COALESCE(results.commercial_or_consumer,'未提供')
    WHEN 'prepaid_status' THEN COALESCE(results.prepaid_status,'未提供')
    WHEN 'virtual_card_status' THEN COALESCE(results.virtual_card_status,'未提供')
    WHEN 'issuer_website' THEN COALESCE(results.issuer_website,'未提供')
    ELSE '未提供'
  END,
  CASE
    WHEN fields.field_name IN ('payment_network','card_type','issuer_country') THEN 65
    WHEN fields.field_name='product_name' AND results.product_name IS NOT NULL THEN 65
    WHEN fields.field_name='issuer_name' AND results.issuer_name IS NOT NULL THEN 65
    ELSE 0
  END,
  CASE
    WHEN fields.field_name IN ('payment_network','card_type','issuer_country') THEN 'likely'
    WHEN fields.field_name='product_name' AND results.product_name IS NOT NULL THEN 'likely'
    WHEN fields.field_name='issuer_name' AND results.issuer_name IS NOT NULL THEN 'likely'
    ELSE 'unknown'
  END,
  CASE
    WHEN fields.field_name IN ('payment_network','card_type','issuer_country') THEN 1
    WHEN fields.field_name='product_name' AND results.product_name IS NOT NULL THEN 1
    WHEN fields.field_name='issuer_name' AND results.issuer_name IS NOT NULL THEN 1
    ELSE 0
  END,
  cards.run_id,
  '2026-07-30T04:27:44.711Z'
FROM cards
JOIN bin_research_results results ON results.card_profile_id=cards.card_id
CROSS JOIN fields;
--> statement-breakpoint
WITH cards(card_id,run_id) AS (
  VALUES
  ('card-g00','handy-run-g00-20260730'),('card-g06','handy-run-g06-20260730'),
  ('card-g41','handy-run-g41-20260730'),('card-g77','handy-run-g77-20260730'),
  ('card-g78','handy-run-g78-20260730'),('card-g79','handy-run-g79-20260730'),
  ('card-g80','handy-run-g80-20260730'),('card-g81','handy-run-g81-20260730')
),
fields(field_name) AS (
  VALUES ('payment_network'),('card_type'),('product_name'),('issuer_name'),('issuer_country')
)
INSERT OR IGNORE INTO card_field_evidence(
  id,card_profile_id,research_run_id,field_name,field_value,source_name,
  source_url,source_type,source_grade,queried_bin,query_length,retrieved_at,
  raw_summary,confidence_score
)
SELECT
  'ev-20260730-' || cards.card_id || '-' || fields.field_name,
  cards.card_id,
  cards.run_id,
  fields.field_name,
  CASE fields.field_name
    WHEN 'payment_network' THEN results.payment_network
    WHEN 'card_type' THEN results.card_type
    WHEN 'product_name' THEN results.product_name
    WHEN 'issuer_name' THEN results.issuer_name
    WHEN 'issuer_country' THEN results.issuer_country
  END,
  'HandyAPI BIN List',
  'https://www.handyapi.com/bin-list',
  'interactive_webpage',
  'C',
  results.queried_bin,
  8,
  '2026-07-30T04:27:44.711Z',
  CASE fields.field_name
    WHEN 'payment_network' THEN 'Scheme: VISA'
    WHEN 'card_type' THEN 'Type: CREDIT'
    WHEN 'product_name' THEN 'Tier: ' || results.product_name
    WHEN 'issuer_name' THEN 'Issuer/Bank: ' || results.issuer_name
    WHEN 'issuer_country' THEN 'Country: United States'
  END,
  65
FROM cards
JOIN bin_research_results results ON results.card_profile_id=cards.card_id
CROSS JOIN fields
WHERE
  (fields.field_name='payment_network' AND results.payment_network IS NOT NULL)
  OR (fields.field_name='card_type' AND results.card_type IS NOT NULL)
  OR (fields.field_name='product_name' AND results.product_name IS NOT NULL)
  OR (fields.field_name='issuer_name' AND results.issuer_name IS NOT NULL)
  OR (fields.field_name='issuer_country' AND results.issuer_country IS NOT NULL);
--> statement-breakpoint
INSERT OR IGNORE INTO external_evidence(
  id,card_profile_id,internal_knowledge_id,claim,evidence_direction,source_name,
  source_url,source_type,source_grade,source_title,evidence_summary,retrieved_at,
  published_at,confidence_score,verification_status
) VALUES
('handy-luhn-g00-20260730','card-g00',NULL,'HandyAPI 页面显示 Luhn: true','related_but_inconclusive','HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','Luhn','网页明确显示 true；这不是完整卡号校验或支付可用性结论。','2026-07-30T04:27:44.711Z',NULL,65,'likely'),
('handy-luhn-g06-20260730','card-g06',NULL,'HandyAPI 页面显示 Luhn: true','related_but_inconclusive','HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','Luhn','网页明确显示 true；这不是完整卡号校验或支付可用性结论。','2026-07-30T04:27:44.711Z',NULL,65,'likely'),
('handy-luhn-g41-20260730','card-g41',NULL,'HandyAPI 页面显示 Luhn: true','related_but_inconclusive','HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','Luhn','网页明确显示 true；这不是完整卡号校验或支付可用性结论。','2026-07-30T04:27:44.711Z',NULL,65,'likely'),
('handy-luhn-g77-20260730','card-g77',NULL,'HandyAPI 页面显示 Luhn: true','related_but_inconclusive','HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','Luhn','网页明确显示 true；这不是完整卡号校验或支付可用性结论。','2026-07-30T04:27:44.711Z',NULL,65,'likely'),
('handy-luhn-g78-20260730','card-g78',NULL,'HandyAPI 页面显示 Luhn: true','related_but_inconclusive','HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','Luhn','网页明确显示 true；这不是完整卡号校验或支付可用性结论。','2026-07-30T04:27:44.711Z',NULL,65,'likely'),
('handy-luhn-g79-20260730','card-g79',NULL,'HandyAPI 页面显示 Luhn: true','related_but_inconclusive','HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','Luhn','网页明确显示 true；这不是完整卡号校验或支付可用性结论。','2026-07-30T04:27:44.711Z',NULL,65,'likely'),
('handy-luhn-g80-20260730','card-g80',NULL,'HandyAPI 页面显示 Luhn: true','related_but_inconclusive','HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','Luhn','网页明确显示 true；这不是完整卡号校验或支付可用性结论。','2026-07-30T04:27:44.711Z',NULL,65,'likely'),
('handy-luhn-g81-20260730','card-g81',NULL,'HandyAPI 页面显示 Luhn: true','related_but_inconclusive','HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','Luhn','网页明确显示 true；这不是完整卡号校验或支付可用性结论。','2026-07-30T04:27:44.711Z',NULL,65,'likely');
--> statement-breakpoint
INSERT OR IGNORE INTO internal_card_knowledge(
  id,card_profile_id,version,category,statement,platform_or_merchant,
  country_or_region,use_case,requirements,limitations,success_notes,
  failure_notes,provided_by,provided_at,effective_date,expiration_date,
  status,duplicate_of,conflict_with
) VALUES
('knowledge-claude-g00-20260730','card-g00',1,'usage','Claude AI 订阅：G00（用户提交的内部用途资料）','Claude','美国','AI 订阅','仅限合法账户、平台允许地区及正常订阅用途','该记录是内部资料，不代表 Claude 官方针对该 IIN 的支持；实际可用性以 Claude、发卡方及收单政策为准',NULL,NULL,'user-update','2026-07-30T04:27:44.711Z',NULL,NULL,'active',NULL,NULL),
('knowledge-claude-g06-20260730','card-g06',1,'usage','Claude AI 订阅：G06（用户提交的内部用途资料）','Claude','美国','AI 订阅','仅限合法账户、平台允许地区及正常订阅用途','该记录是内部资料，不代表 Claude 官方针对该 IIN 的支持；实际可用性以 Claude、发卡方及收单政策为准',NULL,NULL,'user-update','2026-07-30T04:27:44.711Z',NULL,NULL,'active',NULL,NULL),
('knowledge-claude-g41-20260730','card-g41',1,'usage','Claude AI 订阅：G41（用户提交的内部用途资料）','Claude','美国','AI 订阅','仅限合法账户、平台允许地区及正常订阅用途','该记录是内部资料，不代表 Claude 官方针对该 IIN 的支持；实际可用性以 Claude、发卡方及收单政策为准',NULL,NULL,'user-update','2026-07-30T04:27:44.711Z',NULL,NULL,'active',NULL,NULL),
('knowledge-claude-g77-20260730','card-g77',1,'usage','Claude AI 订阅：G77（用户提交的内部用途资料）','Claude','美国','AI 订阅','仅限合法账户、平台允许地区及正常订阅用途','该记录是内部资料，不代表 Claude 官方针对该 IIN 的支持；实际可用性以 Claude、发卡方及收单政策为准',NULL,NULL,'user-update','2026-07-30T04:27:44.711Z',NULL,NULL,'active',NULL,NULL),
('knowledge-claude-g78-20260730','card-g78',1,'usage','Claude AI 订阅：G78（用户提交的内部用途资料）','Claude','美国','AI 订阅','仅限合法账户、平台允许地区及正常订阅用途','该记录是内部资料，不代表 Claude 官方针对该 IIN 的支持；实际可用性以 Claude、发卡方及收单政策为准',NULL,NULL,'user-update','2026-07-30T04:27:44.711Z',NULL,NULL,'active',NULL,NULL),
('knowledge-claude-g79-20260730','card-g79',1,'usage','Claude AI 订阅：G79（用户提交的内部用途资料）','Claude','美国','AI 订阅','仅限合法账户、平台允许地区及正常订阅用途','该记录是内部资料，不代表 Claude 官方针对该 IIN 的支持；实际可用性以 Claude、发卡方及收单政策为准',NULL,NULL,'user-update','2026-07-30T04:27:44.711Z',NULL,NULL,'active',NULL,NULL),
('knowledge-claude-g80-20260730','card-g80',1,'usage','Claude AI 订阅：G80（用户提交的内部用途资料）','Claude','美国','AI 订阅','仅限合法账户、平台允许地区及正常订阅用途','该记录是内部资料，不代表 Claude 官方针对该 IIN 的支持；实际可用性以 Claude、发卡方及收单政策为准',NULL,NULL,'user-update','2026-07-30T04:27:44.711Z',NULL,NULL,'active',NULL,NULL),
('knowledge-claude-g81-20260730','card-g81',1,'usage','Claude AI 订阅：G81（用户提交的内部用途资料）','Claude','美国','AI 订阅','仅限合法账户、平台允许地区及正常订阅用途','该记录是内部资料，不代表 Claude 官方针对该 IIN 的支持；实际可用性以 Claude、发卡方及收单政策为准',NULL,NULL,'user-update','2026-07-30T04:27:44.711Z',NULL,NULL,'active',NULL,NULL);
--> statement-breakpoint
INSERT OR IGNORE INTO change_history(
  id,entity_type,entity_id,action,previous_value,new_value,changed_by,
  change_reason,created_at
) VALUES
('handy-history-g00-20260730','CardProfile','card-g00','handyapi_web_lookup',NULL,'{"source":"HandyAPI BIN List","url":"https://www.handyapi.com/bin-list","bin":"47210700","status":"查询成功","verification_status":"likely"}','codex-web-research','直接操作 HandyAPI 网页查询；新增用户内部 Claude 场景并保留来源限制','2026-07-30T04:27:44.711Z'),
('handy-history-g06-20260730','CardProfile','card-g06','handyapi_web_lookup',NULL,'{"source":"HandyAPI BIN List","url":"https://www.handyapi.com/bin-list","bin":"40041606","status":"查询成功","verification_status":"likely"}','codex-web-research','直接操作 HandyAPI 网页查询；新增用户内部 Claude 场景并保留来源限制','2026-07-30T04:27:44.711Z'),
('handy-history-g41-20260730','CardProfile','card-g41','handyapi_web_lookup',NULL,'{"source":"HandyAPI BIN List","url":"https://www.handyapi.com/bin-list","bin":"40041641","status":"查询成功","verification_status":"likely"}','codex-web-research','直接操作 HandyAPI 网页查询；新增用户内部 Claude 场景并保留来源限制','2026-07-30T04:27:44.711Z'),
('handy-history-g77-20260730','CardProfile','card-g77','handyapi_web_lookup',NULL,'{"source":"HandyAPI BIN List","url":"https://www.handyapi.com/bin-list","bin":"43612077","status":"查询成功","verification_status":"likely"}','codex-web-research','直接操作 HandyAPI 网页查询；新增用户内部 Claude 场景并保留来源限制','2026-07-30T04:27:44.711Z'),
('handy-history-g78-20260730','CardProfile','card-g78','handyapi_web_lookup',NULL,'{"source":"HandyAPI BIN List","url":"https://www.handyapi.com/bin-list","bin":"43612078","status":"查询成功","verification_status":"likely"}','codex-web-research','直接操作 HandyAPI 网页查询；新增用户内部 Claude 场景并保留来源限制','2026-07-30T04:27:44.711Z'),
('handy-history-g79-20260730','CardProfile','card-g79','handyapi_web_lookup',NULL,'{"source":"HandyAPI BIN List","url":"https://www.handyapi.com/bin-list","bin":"43612079","status":"查询成功","verification_status":"likely"}','codex-web-research','直接操作 HandyAPI 网页查询；新增用户内部 Claude 场景并保留来源限制','2026-07-30T04:27:44.711Z'),
('handy-history-g80-20260730','CardProfile','card-g80','handyapi_web_lookup',NULL,'{"source":"HandyAPI BIN List","url":"https://www.handyapi.com/bin-list","bin":"43612080","status":"查询成功","verification_status":"likely"}','codex-web-research','直接操作 HandyAPI 网页查询；新增用户内部 Claude 场景并保留来源限制','2026-07-30T04:27:44.711Z'),
('handy-history-g81-20260730','CardProfile','card-g81','handyapi_web_lookup',NULL,'{"source":"HandyAPI BIN List","url":"https://www.handyapi.com/bin-list","bin":"43612081","status":"查询成功","verification_status":"likely"}','codex-web-research','直接操作 HandyAPI 网页查询；新增用户内部 Claude 场景并保留来源限制','2026-07-30T04:27:44.711Z'),
('batch-g-cards-20260730','CardCatalog','batch-g-cards-20260730','incremental_import',NULL,'{"cards_added":8,"knowledge_added":8,"scenario":"Claude","source":"用户提交 + HandyAPI BIN List 网页查询","contact":"VX：W_iamC"}','codex-web-research','增量新增 G 系列美国卡资料、Claude 使用场景与合规联系方式；未覆盖任何旧记录','2026-07-30T04:27:44.711Z');
