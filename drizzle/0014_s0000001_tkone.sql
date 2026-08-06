INSERT OR IGNORE INTO card_profiles(
  id,original_input,internal_card_code,display_name,raw_card_header,bin_6,iin_8,
  internal_prefix,description,status,created_at,updated_at,created_by
) VALUES
('card-s0000001','S0000001 MCSG 53317138','S0000001','S0000001','MCSG53317138','533171','53317138','MCSG','HandyAPI：MASTERCARD/万事达、CREDIT/信用卡、MASTERCARD B2B PRODUCT 7/万事达 B2B 产品 7、SUNRATE PTE LTD/寻汇有限公司、Singapore/新加坡。内部资料：可用于 Tkone，用户称单笔能刷超 30 万；金额币种和持续可用性未提供，未经外部验证。合规开卡联系 VX：W_iamC。','active','2026-08-06T09:38:13.271Z','2026-08-06T09:38:13.271Z','user-update');
--> statement-breakpoint
INSERT OR IGNORE INTO research_runs(
  id,card_profile_id,trigger_type,requested_bins,status,started_at,completed_at,
  provider_count,failure_count,change_summary
) VALUES
('handy-run-s0000001-20260806','card-s0000001','handyapi_web_lookup','["53317138"]','completed','2026-08-06T09:38:13.271Z','2026-08-06T09:38:13.271Z',1,0,'["HandyAPI 网页查询成功：MASTERCARD、CREDIT、MASTERCARD B2B PRODUCT 7、SUNRATE PTE LTD、Singapore、Luhn true；单一 C 级来源，状态 likely"]');
--> statement-breakpoint
INSERT OR IGNORE INTO bin_research_results(
  id,card_profile_id,queried_bin,query_length,payment_network,issuer_name,
  issuer_country,issuer_country_code,card_type,funding_type,product_name,
  commercial_or_consumer,prepaid_status,virtual_card_status,reloadable_status,
  issuer_website,source_name,source_url,source_type,source_grade,retrieved_at,
  raw_response,confidence_score,verification_status
) VALUES
('handy-result-s0000001-20260806','card-s0000001','53317138',8,'MASTERCARD/万事达','SUNRATE PTE LTD/寻汇有限公司','Singapore/新加坡','SG','CREDIT/信用卡',NULL,'MASTERCARD B2B PRODUCT 7/万事达 B2B 产品 7',NULL,NULL,NULL,NULL,NULL,'HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','2026-08-06T09:38:13.271Z','{"Scheme":"MASTERCARD","Type":"CREDIT","Tier":"MASTERCARD B2B PRODUCT 7","Luhn":true,"Issuer/Bank":"SUNRATE PTE LTD","Country":{"A2":"SG","A3":"SGP","N3":"702","ISD":"65","Name":"Singapore","Cont":"Asia"}}',65,'likely');
--> statement-breakpoint
WITH fields(field_name,final_value,score,status) AS (
  VALUES
  ('payment_network','MASTERCARD/万事达',65,'likely'),
  ('card_type','CREDIT/信用卡',65,'likely'),
  ('product_name','MASTERCARD B2B PRODUCT 7/万事达 B2B 产品 7',65,'likely'),
  ('issuer_name','SUNRATE PTE LTD/寻汇有限公司',65,'likely'),
  ('issuer_country','Singapore/新加坡',65,'likely'),
  ('issuer_country_code','SG',65,'likely'),
  ('funding_type','未提供',0,'unknown'),
  ('commercial_or_consumer','未提供',0,'unknown'),
  ('prepaid_status','未提供',0,'unknown'),
  ('virtual_card_status','未提供',0,'unknown'),
  ('issuing_program','未提供',0,'unknown'),
  ('issuer_website','未提供',0,'unknown')
)
INSERT OR IGNORE INTO card_field_values(
  id,card_profile_id,field_name,final_value,confidence_score,
  verification_status,source_count,research_run_id,updated_at
)
SELECT
  'card-s0000001:' || field_name,'card-s0000001',field_name,final_value,score,
  status,CASE WHEN score > 0 THEN 1 ELSE 0 END,'handy-run-s0000001-20260806','2026-08-06T09:38:13.271Z'
FROM fields;
--> statement-breakpoint
WITH evidence(field_name,field_value,raw_summary) AS (
  VALUES
  ('payment_network','MASTERCARD/万事达','Scheme: MASTERCARD'),
  ('card_type','CREDIT/信用卡','Type: CREDIT'),
  ('product_name','MASTERCARD B2B PRODUCT 7/万事达 B2B 产品 7','Tier: MASTERCARD B2B PRODUCT 7'),
  ('issuer_name','SUNRATE PTE LTD/寻汇有限公司','Issuer/Bank: SUNRATE PTE LTD'),
  ('issuer_country','Singapore/新加坡','Country: Singapore'),
  ('issuer_country_code','SG','Country code: SG')
)
INSERT OR IGNORE INTO card_field_evidence(
  id,card_profile_id,research_run_id,field_name,field_value,source_name,
  source_url,source_type,source_grade,queried_bin,query_length,retrieved_at,
  raw_summary,confidence_score
)
SELECT
  'ev-20260806-card-s0000001-' || field_name,'card-s0000001','handy-run-s0000001-20260806',
  field_name,field_value,'HandyAPI BIN List','https://www.handyapi.com/bin-list',
  'interactive_webpage','C','53317138',8,'2026-08-06T09:38:13.271Z',raw_summary,65
FROM evidence;
--> statement-breakpoint
INSERT OR IGNORE INTO external_evidence(
  id,card_profile_id,internal_knowledge_id,claim,evidence_direction,source_name,
  source_url,source_type,source_grade,source_title,evidence_summary,retrieved_at,
  published_at,confidence_score,verification_status
) VALUES
('handy-luhn-s0000001-20260806','card-s0000001',NULL,'HandyAPI 页面显示 Luhn: true','related_but_inconclusive','HandyAPI BIN List','https://www.handyapi.com/bin-list','interactive_webpage','C','Luhn','页面明确显示 true；这不是完整卡号校验或 Tkone 支付可用性结论。','2026-08-06T09:38:13.271Z',NULL,65,'likely');
--> statement-breakpoint
INSERT OR IGNORE INTO internal_card_knowledge(
  id,card_profile_id,version,category,statement,platform_or_merchant,
  country_or_region,use_case,requirements,limitations,success_notes,
  failure_notes,provided_by,provided_at,effective_date,expiration_date,
  status,duplicate_of,conflict_with
) VALUES
('knowledge-tkone-s0000001-20260806','card-s0000001',1,'usage','内部资料：S0000001 可用于 Tkone；用户称 Tkone 场景单笔能刷超 30 万。','Tkone','Singapore/新加坡（HandyAPI 发卡国家）','Tkone 平台费用','仅限合法账户、正常业务交易及平台允许的国家或地区；金额币种、账户地区和交易性质未提供。','仅为用户提供的内部经验，未得到 Tkone 官方资料或独立来源验证；“单笔超 30 万”未说明币种、时间和账户条件，不保证持续可用；不得用于绕过 KYC、AML、3DS、平台风控或地区限制。','用户称 Tkone 场景单笔能刷超 30 万；未经外部验证。',NULL,'user-update','2026-08-06T09:38:13.271Z',NULL,NULL,'active',NULL,NULL);
--> statement-breakpoint
INSERT OR IGNORE INTO change_history(
  id,entity_type,entity_id,action,previous_value,new_value,changed_by,
  change_reason,created_at
) VALUES
('history-s0000001-20260806','CardProfile','card-s0000001','incremental_import',NULL,'{"source":"用户提交 + HandyAPI BIN List","card":"S0000001","iin":"53317138","scenario":"Tkone","contact":"VX：W_iamC"}','user-update','增量新增 S0000001 档案、HandyAPI 可追溯字段和 Tkone 内部使用场景；未覆盖旧资料','2026-08-06T09:38:13.271Z'),
('handy-history-s0000001-20260806','CardProfile','card-s0000001','handyapi_web_lookup',NULL,'{"source":"HandyAPI BIN List","url":"https://www.handyapi.com/bin-list","bin":"53317138","status":"查询成功","verification_status":"likely"}','codex-web-research','直接操作 HandyAPI 网页查询；单一 C 级来源，基础字段标记为可能正确','2026-08-06T09:38:13.271Z');