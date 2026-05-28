DROP TABLE IF EXISTS enrollments;
DROP TABLE IF EXISTS prerequisites;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS students;

CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password VARCHAR(120) NOT NULL,
    department VARCHAR(80),
    current_semester INT DEFAULT 1
);

CREATE TABLE courses (
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) UNIQUE NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    credits INT NOT NULL,
    level VARCHAR(40),
    category VARCHAR(80)
);

CREATE TABLE prerequisites (
    id SERIAL PRIMARY KEY,
    course_id INT REFERENCES courses(id) ON DELETE CASCADE,
    prerequisite_course_id INT REFERENCES courses(id) ON DELETE CASCADE
);

CREATE TABLE enrollments (
    id SERIAL PRIMARY KEY,
    student_id INT REFERENCES students(id) ON DELETE CASCADE,
    course_id INT REFERENCES courses(id) ON DELETE CASCADE,
    semester INT NOT NULL,
    status VARCHAR(30) DEFAULT 'PLANNED',
    UNIQUE(student_id, course_id)
);

INSERT INTO students(name,email,password,department,current_semester) VALUES
('Mahi Student','mahi@student.com','student123','CSE',3);

INSERT INTO courses(code,title,description,credits,level,category) VALUES
('CS101','Programming Fundamentals','Beginner programming using Java, logic building and problem solving.',4,'Beginner','Programming'),
('CS102','Data Structures','Arrays, linked lists, stacks, queues, trees and graphs.',4,'Intermediate','Programming'),
('CS201','Database Management Systems','SQL, normalization, transactions, indexing and PostgreSQL.',3,'Intermediate','Database'),
('CS301','Artificial Intelligence','Search, knowledge representation, machine learning basics and intelligent agents.',4,'Advanced','AI'),
('CS302','Machine Learning','Supervised learning, regression, classification and model evaluation.',4,'Advanced','AI'),
('CS210','Web Application Development','Frontend, backend, REST APIs and full-stack application development.',3,'Intermediate','Web');

INSERT INTO prerequisites(course_id, prerequisite_course_id)
SELECT c.id, p.id FROM courses c, courses p WHERE c.code='CS102' AND p.code='CS101';
INSERT INTO prerequisites(course_id, prerequisite_course_id)
SELECT c.id, p.id FROM courses c, courses p WHERE c.code='CS301' AND p.code='CS102';
INSERT INTO prerequisites(course_id, prerequisite_course_id)
SELECT c.id, p.id FROM courses c, courses p WHERE c.code='CS302' AND p.code='CS301';
