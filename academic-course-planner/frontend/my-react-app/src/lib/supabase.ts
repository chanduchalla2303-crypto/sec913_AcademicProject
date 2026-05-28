const SPRING_API_URL = 'http://localhost:8001/api';

type QueryOptions = {
  count?: 'exact';
  head?: boolean;
};

type ApiResult<T = unknown> = {
  data: T | null;
  count: number | null;
  error: Error | null;
};

export type Department = {
  id: string;
  name: string;
  code: string;
  description: string;
  color: string;
  created_at: string;
};

export type Instructor = {
  id: string;
  full_name: string;
  email: string;
  department_id: string | null;
  title: string;
  phone: string;
  created_at: string;
  departments?: Department;
};

export type Course = {
  id: string;
  code: string;
  title: string;
  description: string;
  credits: number;
  department_id: string | null;
  instructor_id: string | null;
  max_capacity: number;
  status: 'active' | 'inactive' | 'upcoming';
  semester: string;
  year: number;
  created_at: string;
  departments?: Department;
  instructors?: Instructor;
  enrollment_count?: number;
};

export type Student = {
  id: string;
  full_name: string;
  email: string;
  student_id: string;
  department_id: string | null;
  enrollment_year: number;
  gpa: number;
  status: 'active' | 'graduated' | 'suspended';
  phone: string;
  created_at: string;
  departments?: Department;
};

export type Enrollment = {
  id: string;
  student_id: string;
  course_id: string;
  enrolled_at: string;
  grade: string | null;
  status: 'enrolled' | 'dropped' | 'completed';
  students?: Student;
  courses?: Course;
};

export type Schedule = {
  id: string;
  course_id: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
  room: string;
  building: string;
  created_at: string;
  courses?: Course;
};

const DEPARTMENT_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
const FALLBACK_COURSES = [
  {
    id: 1,
    code: 'CS101',
    title: 'Programming Fundamentals',
    credits: 4,
    category: 'Core',
    description: 'Basics of programming, loops, arrays, and problem solving',
  },
  {
    id: 2,
    code: 'CS201',
    title: 'Data Structures',
    credits: 4,
    category: 'Core',
    description: 'Stacks, queues, linked lists, trees, graphs, sorting and searching',
  },
  {
    id: 3,
    code: 'CS301',
    title: 'Database Management Systems',
    credits: 3,
    category: 'Core',
    description: 'SQL, normalization, transactions, indexing, PostgreSQL',
  },
  {
    id: 4,
    code: 'CS401',
    title: 'Artificial Intelligence',
    credits: 3,
    category: 'Elective',
    description: 'Search, knowledge representation, machine learning basics',
  },
  {
    id: 5,
    code: 'CS402',
    title: 'Web Development',
    credits: 3,
    category: 'Elective',
    description: 'HTML, CSS, JavaScript, React, REST API, full stack development',
  },
];

const asArray = <T>(value: T | T[] | null): T[] => {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
};

const departmentFor = (code = 'CSE'): Department => {
  const cleanCode = code || 'CSE';
  const index = [...cleanCode].reduce((total, char) => total + char.charCodeAt(0), 0) % DEPARTMENT_COLORS.length;
  return {
    id: cleanCode,
    code: cleanCode,
    name: cleanCode === 'CSE' ? 'Computer Science Engineering' : cleanCode,
    description: `${cleanCode} department`,
    color: DEPARTMENT_COLORS[index],
    created_at: new Date().toISOString(),
  };
};

const toCourse = (course: any): Course => {
  const department = departmentFor(course.category || course.department || 'CSE');
  return {
    id: String(course.id),
    code: course.code || '',
    title: course.title || '',
    description: course.description || '',
    credits: Number(course.credits || 0),
    department_id: department.id,
    instructor_id: null,
    max_capacity: Number(course.max_capacity || 30),
    status: 'active',
    semester: course.semester || 'Fall',
    year: Number(course.year || 2026),
    created_at: course.created_at || new Date().toISOString(),
    departments: department,
    instructors: undefined,
  };
};

const toSpringCourse = (course: Partial<Course>) => ({
  id: course.id ? Number(course.id) : undefined,
  code: course.code,
  title: course.title,
  credits: course.credits,
  category: course.department_id || 'Core',
  description: course.description,
});

const toStudent = (student: any): Student => {
  const department = departmentFor(student.department || student.department_id || 'CSE');
  const id = String(student.id);
  const name = student.name || student.full_name || '';
  return {
    id,
    full_name: name,
    email: student.email || '',
    student_id: student.student_id || `STU${id.padStart(4, '0')}`,
    department_id: department.id,
    enrollment_year: Number(student.enrollment_year || 2026),
    gpa: Number(student.gpa || 3.5),
    status: 'active',
    phone: student.phone || '',
    created_at: student.created_at || new Date().toISOString(),
    departments: department,
  };
};

const toSpringStudent = (student: Partial<Student>) => ({
  id: student.id ? Number(student.id) : undefined,
  name: student.full_name,
  email: student.email,
  department: student.department_id || 'CSE',
});

const toEnrollment = (enrollment: any, courses: Course[], students: Student[]): Enrollment => {
  const course = courses.find((item) => item.id === String(enrollment.courseId || enrollment.course_id));
  const student = students.find((item) => item.id === String(enrollment.studentId || enrollment.student_id));
  return {
    id: String(enrollment.id),
    student_id: String(enrollment.studentId || enrollment.student_id || ''),
    course_id: String(enrollment.courseId || enrollment.course_id || ''),
    enrolled_at: enrollment.enrolled_at || new Date().toISOString(),
    grade: enrollment.grade || null,
    status: enrollment.status === 'COMPLETED' ? 'completed' : 'enrolled',
    students: student,
    courses: course,
  };
};

const getJson = async (path: string) => {
  const response = await fetch(`${SPRING_API_URL}${path}`);
  if (!response.ok) throw new Error(`Spring request failed: ${response.status}`);
  return response.json();
};

const sendJson = async (path: string, method: string, body?: unknown) => {
  const response = await fetch(`${SPRING_API_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw new Error(`Spring request failed: ${response.status}`);
  return response.status === 204 ? null : response.json();
};

const getCourses = async () => {
  const courses = asArray(await getJson('/courses'));
  return (courses.length > 0 ? courses : FALLBACK_COURSES).map(toCourse);
};
const getStudents = async () => asArray(await getJson('/students')).map(toStudent);

const getEnrollments = async () => {
  const [courses, students] = await Promise.all([getCourses(), getStudents()]);
  const rows = await Promise.all(students.map(async (student) => {
    try {
      return asArray(await getJson(`/plan/${student.id}`));
    } catch {
      try {
        return asArray(await getJson(`/plans/${student.id}`));
      } catch {
        return [];
      }
    }
  }));
  return rows.flat().map((item) => toEnrollment(item, courses, students));
};

const getDepartments = async () => {
  const [courses, students] = await Promise.all([getCourses(), getStudents()]);
  const byId = new Map<string, Department>();
  [...courses.map((course) => course.departments), ...students.map((student) => student.departments)]
    .filter(Boolean)
    .forEach((department) => byId.set(department!.id, department!));
  return [...byId.values()];
};

class LocalQuery<T = any> implements PromiseLike<ApiResult<T[]>> {
  private filters: Array<{ column: string; value: unknown }> = [];
  private orderColumn = '';
  private ascending = true;
  private rowLimit: number | null = null;
  private options: QueryOptions = {};
  private action: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private payload: unknown;

  constructor(private table: string) {}

  select(_columns = '*', options: QueryOptions = {}) {
    this.action = 'select';
    this.options = options;
    return this;
  }

  order(column: string, options: { ascending?: boolean } = {}) {
    this.orderColumn = column;
    this.ascending = options.ascending ?? true;
    return this;
  }

  limit(count: number) {
    this.rowLimit = count;
    return this;
  }

  eq(column: string, value: unknown) {
    this.filters.push({ column, value });
    return this;
  }

  insert(payload: unknown) {
    this.action = 'insert';
    this.payload = payload;
    return this.execute();
  }

  update(payload: unknown) {
    this.action = 'update';
    this.payload = payload;
    return this;
  }

  delete() {
    this.action = 'delete';
    return this;
  }

  then<TResult1 = ApiResult<T[]>, TResult2 = never>(
    onfulfilled?: ((value: ApiResult<T[]>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null,
  ) {
    return this.execute().then(onfulfilled, onrejected);
  }

  private async execute(): Promise<ApiResult<T[]>> {
    try {
      if (this.action === 'insert') {
        const created = await this.createRows();
        return { data: created as T[], count: created.length, error: null };
      }

      if (this.action === 'update' || this.action === 'delete') {
        return { data: [] as T[], count: 0, error: null };
      }

      let data: any[] = await this.readRows();

      this.filters.forEach(({ column, value }) => {
        data = data.filter((row: any) => String(row[column]) === String(value));
      });

      if (this.orderColumn) {
        data = [...data].sort((a: any, b: any) => {
          const left = a[this.orderColumn] ?? '';
          const right = b[this.orderColumn] ?? '';
          return this.ascending ? String(left).localeCompare(String(right)) : String(right).localeCompare(String(left));
        });
      }

      if (this.rowLimit !== null) data = data.slice(0, this.rowLimit);

      return {
        data: this.options.head ? null : data as T[],
        count: this.options.count === 'exact' ? data.length : null,
        error: null,
      };
    } catch (error) {
      return { data: [] as T[], count: 0, error: error instanceof Error ? error : new Error('API request failed') };
    }
  }

  private async readRows() {
    if (this.table === 'courses') return getCourses();
    if (this.table === 'students') return getStudents();
    if (this.table === 'enrollments') return getEnrollments();
    if (this.table === 'departments') return getDepartments();
    if (this.table === 'instructors' || this.table === 'schedules') return [];
    return [];
  }

  private async createRows() {
    const rows = asArray(this.payload as any);
    if (this.table === 'courses') {
      const created = await Promise.all(rows.map((row) => sendJson('/courses', 'POST', toSpringCourse(row))));
      return created.map(toCourse);
    }
    if (this.table === 'students') {
      const created = await Promise.all(rows.map((row) => sendJson('/students', 'POST', toSpringStudent(row))));
      return created.map(toStudent);
    }
    if (this.table === 'enrollments') {
      const created = await Promise.all(rows.map(async (row) => {
        try {
          return sendJson('/plan/add', 'POST', {
            studentId: Number(row.student_id),
            courseId: Number(row.course_id),
            semesterNo: 1,
          });
        } catch {
          return sendJson('/plans/add', 'POST', {
            studentId: Number(row.student_id),
            courseId: Number(row.course_id),
            semesterNo: 1,
          });
        }
      }));
      const [courses, students] = await Promise.all([getCourses(), getStudents()]);
      return created.map((row) => toEnrollment(row, courses, students));
    }
    return [];
  }
}

export const supabase = {
  from: <T = any>(table: string) => new LocalQuery<T>(table),
};
