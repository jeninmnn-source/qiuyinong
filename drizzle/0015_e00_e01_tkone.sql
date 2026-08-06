INSERT OR IGNORE INTO internal_card_knowledge(
  id,card_profile_id,version,category,statement,platform_or_merchant,
  country_or_region,use_case,requirements,limitations,success_notes,
  failure_notes,provided_by,provided_at,effective_date,expiration_date,
  status,duplicate_of,conflict_with
) VALUES
('knowledge-tkone-e00-20260806','card-e00',1,'usage','内部资料：E00 可以用于 Tkone 刷卡。','Tkone','未限定','Tkone 平台费用','仅限合法账户、正常业务交易及平台允许的国家或地区。','仅为用户提供的内部使用资料，未经 Tkone 官方资料或独立来源验证；不保证在所有账户、地区和时间持续可用；不得用于绕过 KYC、AML、3DS、平台风控或地区限制。','用户补充：E00 可以用于 Tkone 刷卡；未经外部验证。',NULL,'user-update','2026-08-06T10:15:00.000Z',NULL,NULL,'active',NULL,NULL),
('knowledge-tkone-e01-20260806','card-e01',1,'usage','内部资料：E01 可以用于 Tkone 刷卡。','Tkone','未限定','Tkone 平台费用','仅限合法账户、正常业务交易及平台允许的国家或地区。','仅为用户提供的内部使用资料，未经 Tkone 官方资料或独立来源验证；不保证在所有账户、地区和时间持续可用；不得用于绕过 KYC、AML、3DS、平台风控或地区限制。','用户补充：E01 可以用于 Tkone 刷卡；未经外部验证。',NULL,'user-update','2026-08-06T10:15:00.000Z',NULL,NULL,'active',NULL,NULL);
--> statement-breakpoint
INSERT OR IGNORE INTO change_history(
  id,entity_type,entity_id,action,previous_value,new_value,changed_by,
  change_reason,created_at
) VALUES
('history-tkone-e00-20260806','InternalCardKnowledge','knowledge-tkone-e00-20260806','incremental_import',NULL,'{"card":"E00","scenario":"Tkone","source":"用户补充内部资料","verification":"未外部验证"}','user-update','增量补充 E00 的 Tkone 内部使用场景；保留原有资料。','2026-08-06T10:15:00.000Z'),
('history-tkone-e01-20260806','InternalCardKnowledge','knowledge-tkone-e01-20260806','incremental_import',NULL,'{"card":"E01","scenario":"Tkone","source":"用户补充内部资料","verification":"未外部验证"}','user-update','增量补充 E01 的 Tkone 内部使用场景；保留原有资料。','2026-08-06T10:15:00.000Z');