CREATE TABLE `card_field_evidence` (
	`id` text PRIMARY KEY NOT NULL,
	`card_profile_id` text NOT NULL,
	`research_run_id` text NOT NULL,
	`field_name` text NOT NULL,
	`field_value` text NOT NULL,
	`source_name` text NOT NULL,
	`source_url` text NOT NULL,
	`source_type` text NOT NULL,
	`source_grade` text NOT NULL,
	`queried_bin` text NOT NULL,
	`query_length` integer NOT NULL,
	`retrieved_at` text NOT NULL,
	`raw_summary` text NOT NULL,
	`confidence_score` real NOT NULL
);
--> statement-breakpoint
CREATE INDEX `field_evidence_card_idx` ON `card_field_evidence` (`card_profile_id`,`field_name`);--> statement-breakpoint
CREATE TABLE `card_field_values` (
	`id` text PRIMARY KEY NOT NULL,
	`card_profile_id` text NOT NULL,
	`field_name` text NOT NULL,
	`final_value` text NOT NULL,
	`confidence_score` real NOT NULL,
	`verification_status` text NOT NULL,
	`source_count` integer NOT NULL,
	`research_run_id` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `card_field_card_idx` ON `card_field_values` (`card_profile_id`,`field_name`);--> statement-breakpoint
CREATE TABLE `provider_failures` (
	`id` text PRIMARY KEY NOT NULL,
	`card_profile_id` text NOT NULL,
	`research_run_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`queried_bin` text NOT NULL,
	`error_message` text NOT NULL,
	`occurred_at` text NOT NULL,
	`retryable` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `provider_failures_card_idx` ON `provider_failures` (`card_profile_id`,`occurred_at`);--> statement-breakpoint
CREATE TABLE `research_runs` (
	`id` text PRIMARY KEY NOT NULL,
	`card_profile_id` text NOT NULL,
	`trigger_type` text NOT NULL,
	`requested_bins` text NOT NULL,
	`status` text NOT NULL,
	`started_at` text NOT NULL,
	`completed_at` text,
	`provider_count` integer DEFAULT 0 NOT NULL,
	`failure_count` integer DEFAULT 0 NOT NULL,
	`change_summary` text
);
--> statement-breakpoint
CREATE INDEX `research_runs_card_idx` ON `research_runs` (`card_profile_id`,`started_at`);