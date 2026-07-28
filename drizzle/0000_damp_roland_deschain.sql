CREATE TABLE `bin_research_results` (
	`id` text PRIMARY KEY NOT NULL,
	`card_profile_id` text NOT NULL,
	`queried_bin` text NOT NULL,
	`query_length` integer NOT NULL,
	`payment_network` text,
	`issuer_name` text,
	`issuer_country` text,
	`issuer_country_code` text,
	`card_type` text,
	`funding_type` text,
	`product_name` text,
	`commercial_or_consumer` text,
	`prepaid_status` text,
	`virtual_card_status` text,
	`reloadable_status` text,
	`issuer_website` text,
	`source_name` text NOT NULL,
	`source_url` text NOT NULL,
	`source_type` text NOT NULL,
	`source_grade` text NOT NULL,
	`retrieved_at` text NOT NULL,
	`raw_response` text,
	`confidence_score` real NOT NULL,
	`verification_status` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `bin_results_card_idx` ON `bin_research_results` (`card_profile_id`);--> statement-breakpoint
CREATE TABLE `card_profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`original_input` text NOT NULL,
	`internal_card_code` text NOT NULL,
	`display_name` text,
	`raw_card_header` text NOT NULL,
	`bin_6` text,
	`iin_8` text,
	`internal_prefix` text,
	`description` text,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`created_by` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `card_profiles_code_idx` ON `card_profiles` (`internal_card_code`);--> statement-breakpoint
CREATE INDEX `card_profiles_bin6_idx` ON `card_profiles` (`bin_6`);--> statement-breakpoint
CREATE INDEX `card_profiles_iin8_idx` ON `card_profiles` (`iin_8`);--> statement-breakpoint
CREATE TABLE `card_usage_findings` (
	`id` text PRIMARY KEY NOT NULL,
	`card_profile_id` text NOT NULL,
	`usage_category` text NOT NULL,
	`platform_or_merchant` text,
	`country_or_region` text,
	`description` text NOT NULL,
	`requirements` text,
	`limitations` text,
	`evidence_level` text NOT NULL,
	`confidence_score` real NOT NULL,
	`conclusion_status` text NOT NULL,
	`last_verified_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `findings_card_idx` ON `card_usage_findings` (`card_profile_id`);--> statement-breakpoint
CREATE TABLE `change_history` (
	`id` text PRIMARY KEY NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`action` text NOT NULL,
	`previous_value` text,
	`new_value` text,
	`changed_by` text NOT NULL,
	`change_reason` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `history_entity_idx` ON `change_history` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE TABLE `external_evidence` (
	`id` text PRIMARY KEY NOT NULL,
	`card_profile_id` text NOT NULL,
	`internal_knowledge_id` text,
	`claim` text NOT NULL,
	`evidence_direction` text NOT NULL,
	`source_name` text NOT NULL,
	`source_url` text NOT NULL,
	`source_type` text NOT NULL,
	`source_grade` text NOT NULL,
	`source_title` text,
	`evidence_summary` text NOT NULL,
	`retrieved_at` text NOT NULL,
	`published_at` text,
	`confidence_score` real NOT NULL,
	`verification_status` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `evidence_card_idx` ON `external_evidence` (`card_profile_id`);--> statement-breakpoint
CREATE TABLE `internal_card_knowledge` (
	`id` text PRIMARY KEY NOT NULL,
	`card_profile_id` text NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	`category` text NOT NULL,
	`statement` text NOT NULL,
	`platform_or_merchant` text,
	`country_or_region` text,
	`use_case` text,
	`requirements` text,
	`limitations` text,
	`success_notes` text,
	`failure_notes` text,
	`provided_by` text NOT NULL,
	`provided_at` text NOT NULL,
	`effective_date` text,
	`expiration_date` text,
	`status` text DEFAULT 'active' NOT NULL,
	`duplicate_of` text,
	`conflict_with` text
);
--> statement-breakpoint
CREATE INDEX `knowledge_card_idx` ON `internal_card_knowledge` (`card_profile_id`);