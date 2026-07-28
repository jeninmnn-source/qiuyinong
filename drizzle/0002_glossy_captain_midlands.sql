DROP INDEX `card_field_card_idx`;--> statement-breakpoint
CREATE UNIQUE INDEX `card_field_unique_idx` ON `card_field_values` (`card_profile_id`,`field_name`);