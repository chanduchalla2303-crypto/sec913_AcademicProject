INSERT INTO students (id, name, email) VALUES (1, 'Mahesh', 'mahesh@example.com') ON CONFLICT DO NOTHING;

INSERT INTO course (id, code, title, credits, category, description) VALUES
(1, 'CS101', 'Programming Fundamentals', 4, 'Core', 'Basics of programming, loops, arrays, and problem solving'),
(2, 'CS201', 'Data Structures', 4, 'Core', 'Stacks, queues, linked lists, trees, graphs, sorting and searching'),
(3, 'CS301', 'Database Management Systems', 3, 'Core', 'SQL, normalization, transactions, indexing, PostgreSQL'),
(4, 'CS401', 'Artificial Intelligence', 3, 'Elective', 'Search, knowledge representation, machine learning basics'),
(5, 'CS402', 'Web Development', 3, 'Elective', 'HTML, CSS, JavaScript, React, REST API, full stack development')
ON CONFLICT DO NOTHING;

INSERT INTO prerequisite (id, course_id, prerequisite_course_id) VALUES
(1, 2, 1),
(2, 3, 2),
(3, 4, 2),
(4, 5, 1)
ON CONFLICT DO NOTHING;
