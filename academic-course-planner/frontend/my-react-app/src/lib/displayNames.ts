type StudentNameSource = {
  student_id: string;
  full_name: string;
};

type InstructorNameSource = {
  id: string;
  full_name: string;
};

const AP_STUDENT_NAMES_BY_ID: Record<string, string> = {
  STU2024001: 'Sai Kiran Reddy',
  STU2024002: 'Anusha Chowdary',
  STU2023001: 'Venkatesh Naidu',
  STU2023002: 'Harika Goud',
  STU2024003: 'Praneeth Varma',
  STU2022001: 'Sravani Yadav',
  STU2024004: 'Charan Teja',
  STU2023003: 'Bhavana Reddy',
  STU2022002: 'Naveen Kumar',
  STU2024005: 'Deepika Naidu',
  STU2021001: 'Manoj Chowdary',
  STU2024006: 'Keerthi Priya',
  STU2023004: 'Ravi Teja',
  STU2023005: 'Mounika Goud',
  STU2024007: 'Pavan Kalyan',
  STU2022003: 'Lahari Reddy',
  STU2024008: 'Sandeep Varma',
  STU2023006: 'Yamini Naidu',
  STU2022004: 'Ganesh Babu',
  STU2024009: 'Sindhuja Chowdary',
};

const AP_INSTRUCTOR_NAMES_BY_ID: Record<string, string> = {
  'b1000000-0000-0000-0000-000000000001': 'Dr. Srinivas Reddy',
  'b1000000-0000-0000-0000-000000000002': 'Prof. Lakshmi Narayana',
  'b1000000-0000-0000-0000-000000000003': 'Dr. Padmaja Rao',
  'b1000000-0000-0000-0000-000000000004': 'Prof. Raghavendra Naidu',
  'b1000000-0000-0000-0000-000000000005': 'Dr. Suneetha Chowdary',
  'b1000000-0000-0000-0000-000000000006': 'Prof. Murali Krishna',
  'b1000000-0000-0000-0000-000000000007': 'Dr. Vijayalakshmi Reddy',
  'b1000000-0000-0000-0000-000000000008': 'Prof. Satish Kumar',
};

const AP_FALLBACK_STUDENT_NAMES = Object.values(AP_STUDENT_NAMES_BY_ID);
const AP_FALLBACK_INSTRUCTOR_NAMES = Object.values(AP_INSTRUCTOR_NAMES_BY_ID);

const hashIndex = (value: string, length: number) =>
  [...value].reduce((total, char) => total + char.charCodeAt(0), 0) % length;

export const getApStudentName = (student?: StudentNameSource) => {
  if (!student) return '';
  const mappedName = AP_STUDENT_NAMES_BY_ID[student.student_id];
  if (mappedName) return mappedName;

  return AP_FALLBACK_STUDENT_NAMES[hashIndex(student.student_id, AP_FALLBACK_STUDENT_NAMES.length)] || student.full_name;
};

export const getApInstructorName = (instructor?: InstructorNameSource) => {
  if (!instructor) return '';
  const mappedName = AP_INSTRUCTOR_NAMES_BY_ID[instructor.id];
  if (mappedName) return mappedName;

  return AP_FALLBACK_INSTRUCTOR_NAMES[hashIndex(instructor.id, AP_FALLBACK_INSTRUCTOR_NAMES.length)] || instructor.full_name;
};
