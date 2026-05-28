
/*
  # Seed Initial Academic Data

  Populates the database with:
  - 5 departments (CS, Mathematics, Physics, Business, English)
  - 8 instructors across departments
  - 15 courses covering different departments
  - 20 students
  - Various enrollments and schedules
*/

-- Insert Departments
INSERT INTO departments (id, name, code, description, color) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Computer Science', 'CS', 'Study of computation, algorithms, and software systems', '#3B82F6'),
  ('a1000000-0000-0000-0000-000000000002', 'Mathematics', 'MATH', 'Study of numbers, quantities, and abstract structures', '#10B981'),
  ('a1000000-0000-0000-0000-000000000003', 'Physics', 'PHY', 'Study of matter, energy, and the fundamental forces', '#F59E0B'),
  ('a1000000-0000-0000-0000-000000000004', 'Business Administration', 'BUS', 'Study of business operations and management principles', '#EF4444'),
  ('a1000000-0000-0000-0000-000000000005', 'English Literature', 'ENG', 'Study of language, literature, and communication', '#8B5CF6')
ON CONFLICT (code) DO NOTHING;

-- Insert Instructors
INSERT INTO instructors (id, full_name, email, department_id, title) VALUES
  ('b1000000-0000-0000-0000-000000000001', 'Dr. Sarah Mitchell', 'sarah.mitchell@university.edu', 'a1000000-0000-0000-0000-000000000001', 'Professor'),
  ('b1000000-0000-0000-0000-000000000002', 'Prof. James Thompson', 'james.thompson@university.edu', 'a1000000-0000-0000-0000-000000000001', 'Associate Professor'),
  ('b1000000-0000-0000-0000-000000000003', 'Dr. Emily Chen', 'emily.chen@university.edu', 'a1000000-0000-0000-0000-000000000002', 'Professor'),
  ('b1000000-0000-0000-0000-000000000004', 'Prof. Robert Hayes', 'robert.hayes@university.edu', 'a1000000-0000-0000-0000-000000000003', 'Professor'),
  ('b1000000-0000-0000-0000-000000000005', 'Dr. Linda Park', 'linda.park@university.edu', 'a1000000-0000-0000-0000-000000000004', 'Associate Professor'),
  ('b1000000-0000-0000-0000-000000000006', 'Prof. Michael Brown', 'michael.brown@university.edu', 'a1000000-0000-0000-0000-000000000004', 'Lecturer'),
  ('b1000000-0000-0000-0000-000000000007', 'Dr. Anna Williams', 'anna.williams@university.edu', 'a1000000-0000-0000-0000-000000000005', 'Professor'),
  ('b1000000-0000-0000-0000-000000000008', 'Prof. David Kumar', 'david.kumar@university.edu', 'a1000000-0000-0000-0000-000000000002', 'Lecturer')
ON CONFLICT (email) DO NOTHING;

-- Insert Courses
INSERT INTO courses (id, code, title, description, credits, department_id, instructor_id, max_capacity, status, semester, year) VALUES
  ('c1000000-0000-0000-0000-000000000001', 'CS101', 'Introduction to Programming', 'Fundamentals of programming using Python', 3, 'a1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000001', 40, 'active', 'Fall', 2025),
  ('c1000000-0000-0000-0000-000000000002', 'CS201', 'Data Structures & Algorithms', 'Essential data structures and algorithm design', 4, 'a1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000002', 35, 'active', 'Fall', 2025),
  ('c1000000-0000-0000-0000-000000000003', 'CS301', 'Database Systems', 'Relational databases, SQL, and data modeling', 3, 'a1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000001', 30, 'active', 'Spring', 2025),
  ('c1000000-0000-0000-0000-000000000004', 'CS401', 'Machine Learning', 'Introduction to ML algorithms and applications', 4, 'a1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000002', 25, 'upcoming', 'Spring', 2026),
  ('c1000000-0000-0000-0000-000000000005', 'MATH101', 'Calculus I', 'Differential calculus and its applications', 4, 'a1000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000003', 50, 'active', 'Fall', 2025),
  ('c1000000-0000-0000-0000-000000000006', 'MATH201', 'Linear Algebra', 'Vectors, matrices, and linear transformations', 3, 'a1000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000008', 40, 'active', 'Fall', 2025),
  ('c1000000-0000-0000-0000-000000000007', 'MATH301', 'Probability & Statistics', 'Statistical methods and probability theory', 3, 'a1000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000003', 35, 'active', 'Spring', 2025),
  ('c1000000-0000-0000-0000-000000000008', 'PHY101', 'Physics I - Mechanics', 'Classical mechanics and kinematics', 4, 'a1000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000004', 45, 'active', 'Fall', 2025),
  ('c1000000-0000-0000-0000-000000000009', 'PHY201', 'Electromagnetism', 'Electric and magnetic fields and phenomena', 4, 'a1000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000004', 35, 'inactive', 'Spring', 2025),
  ('c1000000-0000-0000-0000-000000000010', 'BUS101', 'Principles of Management', 'Fundamentals of organizational management', 3, 'a1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000005', 60, 'active', 'Fall', 2025),
  ('c1000000-0000-0000-0000-000000000011', 'BUS201', 'Financial Accounting', 'Accounting principles and financial statements', 3, 'a1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000006', 50, 'active', 'Fall', 2025),
  ('c1000000-0000-0000-0000-000000000012', 'BUS301', 'Marketing Strategy', 'Strategic marketing and consumer behavior', 3, 'a1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000005', 45, 'upcoming', 'Spring', 2026),
  ('c1000000-0000-0000-0000-000000000013', 'ENG101', 'Academic Writing', 'Foundations of academic writing and research', 3, 'a1000000-0000-0000-0000-000000000005', 'b1000000-0000-0000-0000-000000000007', 35, 'active', 'Fall', 2025),
  ('c1000000-0000-0000-0000-000000000014', 'ENG201', 'World Literature', 'Survey of world literature across cultures', 3, 'a1000000-0000-0000-0000-000000000005', 'b1000000-0000-0000-0000-000000000007', 30, 'active', 'Spring', 2025),
  ('c1000000-0000-0000-0000-000000000015', 'CS501', 'Web Development', 'Modern web technologies and full-stack development', 3, 'a1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000001', 30, 'active', 'Fall', 2025)
ON CONFLICT (code) DO NOTHING;

-- Insert Students
INSERT INTO students (id, full_name, email, student_id, department_id, enrollment_year, gpa, status) VALUES
  ('d1000000-0000-0000-0000-000000000001', 'Alice Johnson', 'alice.j@student.edu', 'STU2024001', 'a1000000-0000-0000-0000-000000000001', 2024, 3.85, 'active'),
  ('d1000000-0000-0000-0000-000000000002', 'Bob Martinez', 'bob.m@student.edu', 'STU2024002', 'a1000000-0000-0000-0000-000000000001', 2024, 3.42, 'active'),
  ('d1000000-0000-0000-0000-000000000003', 'Carol White', 'carol.w@student.edu', 'STU2023001', 'a1000000-0000-0000-0000-000000000002', 2023, 3.91, 'active'),
  ('d1000000-0000-0000-0000-000000000004', 'David Lee', 'david.l@student.edu', 'STU2023002', 'a1000000-0000-0000-0000-000000000002', 2023, 2.75, 'active'),
  ('d1000000-0000-0000-0000-000000000005', 'Emma Davis', 'emma.d@student.edu', 'STU2024003', 'a1000000-0000-0000-0000-000000000003', 2024, 3.60, 'active'),
  ('d1000000-0000-0000-0000-000000000006', 'Frank Wilson', 'frank.w@student.edu', 'STU2022001', 'a1000000-0000-0000-0000-000000000004', 2022, 3.20, 'active'),
  ('d1000000-0000-0000-0000-000000000007', 'Grace Taylor', 'grace.t@student.edu', 'STU2024004', 'a1000000-0000-0000-0000-000000000005', 2024, 3.78, 'active'),
  ('d1000000-0000-0000-0000-000000000008', 'Henry Anderson', 'henry.a@student.edu', 'STU2023003', 'a1000000-0000-0000-0000-000000000001', 2023, 3.15, 'active'),
  ('d1000000-0000-0000-0000-000000000009', 'Iris Thompson', 'iris.t@student.edu', 'STU2022002', 'a1000000-0000-0000-0000-000000000004', 2022, 3.55, 'active'),
  ('d1000000-0000-0000-0000-000000000010', 'Jack Garcia', 'jack.g@student.edu', 'STU2024005', 'a1000000-0000-0000-0000-000000000002', 2024, 2.95, 'active'),
  ('d1000000-0000-0000-0000-000000000011', 'Karen Moore', 'karen.m@student.edu', 'STU2021001', 'a1000000-0000-0000-0000-000000000001', 2021, 3.88, 'graduated'),
  ('d1000000-0000-0000-0000-000000000012', 'Liam Jackson', 'liam.j@student.edu', 'STU2024006', 'a1000000-0000-0000-0000-000000000003', 2024, 3.45, 'active'),
  ('d1000000-0000-0000-0000-000000000013', 'Mia Harris', 'mia.h@student.edu', 'STU2023004', 'a1000000-0000-0000-0000-000000000005', 2023, 3.72, 'active'),
  ('d1000000-0000-0000-0000-000000000014', 'Noah Clark', 'noah.c@student.edu', 'STU2023005', 'a1000000-0000-0000-0000-000000000004', 2023, 3.10, 'active'),
  ('d1000000-0000-0000-0000-000000000015', 'Olivia Lewis', 'olivia.l@student.edu', 'STU2024007', 'a1000000-0000-0000-0000-000000000001', 2024, 3.67, 'active'),
  ('d1000000-0000-0000-0000-000000000016', 'Peter Robinson', 'peter.r@student.edu', 'STU2022003', 'a1000000-0000-0000-0000-000000000002', 2022, 2.85, 'active'),
  ('d1000000-0000-0000-0000-000000000017', 'Quinn Walker', 'quinn.w@student.edu', 'STU2024008', 'a1000000-0000-0000-0000-000000000003', 2024, 3.30, 'active'),
  ('d1000000-0000-0000-0000-000000000018', 'Rachel Hall', 'rachel.h@student.edu', 'STU2023006', 'a1000000-0000-0000-0000-000000000005', 2023, 3.95, 'active'),
  ('d1000000-0000-0000-0000-000000000019', 'Sam Young', 'sam.y@student.edu', 'STU2022004', 'a1000000-0000-0000-0000-000000000004', 2022, 3.40, 'active'),
  ('d1000000-0000-0000-0000-000000000020', 'Tina Allen', 'tina.a@student.edu', 'STU2024009', 'a1000000-0000-0000-0000-000000000001', 2024, 3.25, 'active')
ON CONFLICT (email) DO NOTHING;

-- Insert Enrollments
INSERT INTO enrollments (student_id, course_id, grade, status) VALUES
  ('d1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'A', 'completed'),
  ('d1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000002', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000005', 'A-', 'completed'),
  ('d1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000001', 'B+', 'completed'),
  ('d1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000015', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000005', 'A+', 'completed'),
  ('d1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000006', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000007', 'A', 'completed'),
  ('d1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000005', 'C+', 'completed'),
  ('d1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000006', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000008', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000005', 'B', 'completed'),
  ('d1000000-0000-0000-0000-000000000006', 'c1000000-0000-0000-0000-000000000010', 'A-', 'completed'),
  ('d1000000-0000-0000-0000-000000000006', 'c1000000-0000-0000-0000-000000000011', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000007', 'c1000000-0000-0000-0000-000000000013', 'A+', 'completed'),
  ('d1000000-0000-0000-0000-000000000007', 'c1000000-0000-0000-0000-000000000014', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000008', 'c1000000-0000-0000-0000-000000000001', 'B', 'completed'),
  ('d1000000-0000-0000-0000-000000000008', 'c1000000-0000-0000-0000-000000000002', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000009', 'c1000000-0000-0000-0000-000000000010', 'B+', 'completed'),
  ('d1000000-0000-0000-0000-000000000009', 'c1000000-0000-0000-0000-000000000011', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000010', 'c1000000-0000-0000-0000-000000000005', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000010', 'c1000000-0000-0000-0000-000000000006', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000012', 'c1000000-0000-0000-0000-000000000008', 'A-', 'completed'),
  ('d1000000-0000-0000-0000-000000000013', 'c1000000-0000-0000-0000-000000000013', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000014', 'c1000000-0000-0000-0000-000000000010', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000015', 'c1000000-0000-0000-0000-000000000001', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000015', 'c1000000-0000-0000-0000-000000000015', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000016', 'c1000000-0000-0000-0000-000000000006', 'B-', 'completed'),
  ('d1000000-0000-0000-0000-000000000017', 'c1000000-0000-0000-0000-000000000008', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000018', 'c1000000-0000-0000-0000-000000000013', 'A+', 'completed'),
  ('d1000000-0000-0000-0000-000000000018', 'c1000000-0000-0000-0000-000000000014', 'A', 'completed'),
  ('d1000000-0000-0000-0000-000000000019', 'c1000000-0000-0000-0000-000000000011', NULL, 'enrolled'),
  ('d1000000-0000-0000-0000-000000000020', 'c1000000-0000-0000-0000-000000000001', NULL, 'enrolled')
ON CONFLICT (student_id, course_id) DO NOTHING;

-- Insert Schedules
INSERT INTO schedules (course_id, day_of_week, start_time, end_time, room, building) VALUES
  ('c1000000-0000-0000-0000-000000000001', 'Monday', '09:00', '10:30', 'CS-101', 'Science Hall'),
  ('c1000000-0000-0000-0000-000000000001', 'Wednesday', '09:00', '10:30', 'CS-101', 'Science Hall'),
  ('c1000000-0000-0000-0000-000000000002', 'Tuesday', '11:00', '12:30', 'CS-201', 'Science Hall'),
  ('c1000000-0000-0000-0000-000000000002', 'Thursday', '11:00', '12:30', 'CS-201', 'Science Hall'),
  ('c1000000-0000-0000-0000-000000000003', 'Monday', '14:00', '15:30', 'CS-301', 'Science Hall'),
  ('c1000000-0000-0000-0000-000000000003', 'Wednesday', '14:00', '15:30', 'CS-301', 'Science Hall'),
  ('c1000000-0000-0000-0000-000000000005', 'Monday', '08:00', '09:30', 'MATH-101', 'Math Building'),
  ('c1000000-0000-0000-0000-000000000005', 'Wednesday', '08:00', '09:30', 'MATH-101', 'Math Building'),
  ('c1000000-0000-0000-0000-000000000005', 'Friday', '08:00', '09:30', 'MATH-101', 'Math Building'),
  ('c1000000-0000-0000-0000-000000000006', 'Tuesday', '13:00', '14:30', 'MATH-201', 'Math Building'),
  ('c1000000-0000-0000-0000-000000000006', 'Thursday', '13:00', '14:30', 'MATH-201', 'Math Building'),
  ('c1000000-0000-0000-0000-000000000008', 'Monday', '10:00', '11:30', 'PHY-101', 'Physics Lab'),
  ('c1000000-0000-0000-0000-000000000008', 'Wednesday', '10:00', '11:30', 'PHY-101', 'Physics Lab'),
  ('c1000000-0000-0000-0000-000000000010', 'Tuesday', '09:00', '10:30', 'BUS-101', 'Business Center'),
  ('c1000000-0000-0000-0000-000000000010', 'Thursday', '09:00', '10:30', 'BUS-101', 'Business Center'),
  ('c1000000-0000-0000-0000-000000000011', 'Monday', '13:00', '14:30', 'BUS-201', 'Business Center'),
  ('c1000000-0000-0000-0000-000000000011', 'Wednesday', '13:00', '14:30', 'BUS-201', 'Business Center'),
  ('c1000000-0000-0000-0000-000000000013', 'Tuesday', '14:00', '15:30', 'ENG-101', 'Arts Building'),
  ('c1000000-0000-0000-0000-000000000013', 'Thursday', '14:00', '15:30', 'ENG-101', 'Arts Building'),
  ('c1000000-0000-0000-0000-000000000015', 'Friday', '10:00', '12:00', 'CS-Lab1', 'Science Hall');
