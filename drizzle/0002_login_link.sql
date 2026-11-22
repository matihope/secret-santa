ALTER TABLE `members` ADD `login_token` text;--> statement-breakpoint
CREATE UNIQUE INDEX `members_login_token_unique` ON `members` (`login_token`);