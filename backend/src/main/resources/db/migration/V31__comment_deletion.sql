ALTER TABLE blog_comments ADD COLUMN deletion_reason varchar(300);
UPDATE blog_comments SET is_approved = TRUE WHERE NOT is_approved;
