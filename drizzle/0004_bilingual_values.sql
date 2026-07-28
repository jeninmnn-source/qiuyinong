UPDATE card_field_values SET final_value='MASTERCARD/万事达',updated_at='2026-07-27T04:45:00.000Z' WHERE id='demo-e39:payment_network';
--> statement-breakpoint
UPDATE card_field_values SET final_value='CREDIT/信用卡',updated_at='2026-07-27T04:45:00.000Z' WHERE id='demo-e39:card_type';
--> statement-breakpoint
UPDATE card_field_values SET final_value='MASTERCARD B2B PRODUCT 1/万事达B2B产品1',updated_at='2026-07-27T04:45:00.000Z' WHERE id='demo-e39:product_name';
--> statement-breakpoint
UPDATE card_field_values SET final_value='Sunrate Partners UK Limited/寻汇合作伙伴英国有限公司',updated_at='2026-07-27T04:45:00.000Z' WHERE id='demo-e39:issuer_name';
--> statement-breakpoint
UPDATE card_field_values SET final_value='United Kingdom/英国',updated_at='2026-07-27T04:45:00.000Z' WHERE id='demo-e39:issuer_country';
--> statement-breakpoint
UPDATE bin_research_results SET payment_network='MASTERCARD/万事达',card_type='CREDIT/信用卡',product_name='MASTERCARD B2B PRODUCT 1/万事达B2B产品1',issuer_name='Sunrate Partners UK Limited/寻汇合作伙伴英国有限公司',issuer_country='United Kingdom/英国' WHERE id='demo-handy-result-23501901';
--> statement-breakpoint
UPDATE card_field_evidence SET field_value='MASTERCARD/万事达' WHERE id='demo-handy-ev-network';
--> statement-breakpoint
UPDATE card_field_evidence SET field_value='CREDIT/信用卡' WHERE id='demo-handy-ev-type';
--> statement-breakpoint
UPDATE card_field_evidence SET field_value='MASTERCARD B2B PRODUCT 1/万事达B2B产品1' WHERE id='demo-handy-ev-tier';
--> statement-breakpoint
UPDATE card_field_evidence SET field_value='Sunrate Partners UK Limited/寻汇合作伙伴英国有限公司' WHERE id='demo-handy-ev-issuer';
--> statement-breakpoint
UPDATE card_field_evidence SET field_value='United Kingdom/英国' WHERE id='demo-handy-ev-country';
--> statement-breakpoint
UPDATE external_evidence SET claim='HandyAPI 页面显示 Luhn: true/是',evidence_summary='网页查询结果明确显示 true；中文释义为“是”。这不是完整卡号校验或支付可用性结论。' WHERE id='demo-handy-luhn';
--> statement-breakpoint
INSERT OR IGNORE INTO change_history(id,entity_type,entity_id,action,previous_value,new_value,changed_by,change_reason,created_at) VALUES('demo-bilingual-rule-20260727','CardProfile','demo-e39','bilingual_display_rule','{"payment_network":"MASTERCARD","card_type":"CREDIT","issuer_country":"United Kingdom"}','{"payment_network":"MASTERCARD/万事达","card_type":"CREDIT/信用卡","issuer_country":"United Kingdom/英国"}','system','英文结果后追加中文释义；原始网页英文证据保持不变','2026-07-27T04:45:00.000Z');