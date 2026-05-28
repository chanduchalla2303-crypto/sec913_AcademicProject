ALTER TABLE students
ADD COLUMN IF NOT EXISTS password VARCHAR(120);

UPDATE students
SET password = 'student123'
WHERE email = 'mahi@student.com';

ALTER TABLE students
ALTER COLUMN password SET NOT NULL;
