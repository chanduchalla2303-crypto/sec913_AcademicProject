package com.example.courseplanner.service;
import com.example.courseplanner.dto.*; import com.example.courseplanner.model.*; import com.example.courseplanner.repository.*; import org.springframework.stereotype.Service; import java.util.*; import java.util.stream.*;
@Service public class PlanService{
 private final StudentRepository students; private final CourseRepository courses; private final EnrollmentRepository enrollments; private final PrerequisiteRepository prerequisites;
 public PlanService(StudentRepository s,CourseRepository c,EnrollmentRepository e,PrerequisiteRepository p){students=s;courses=c;enrollments=e;prerequisites=p;}
 public Enrollment addCourse(PlanRequest req){
  Student st=students.findById(req.getStudentId()).orElseThrow(()->new RuntimeException("Student not found"));
  Course co=courses.findById(req.getCourseId()).orElseThrow(()->new RuntimeException("Course not found"));
  if(enrollments.existsByStudentIdAndCourseId(st.getId(),co.getId())) throw new RuntimeException("Course already planned");
  Enrollment en=new Enrollment(); en.setStudent(st); en.setCourse(co); en.setSemester(req.getSemester()); en.setStatus("PLANNED"); return enrollments.save(en);
 }
 public List<Enrollment> plan(Long studentId){return enrollments.findByStudentId(studentId);} 
 public ValidationResult validate(Long studentId){
  List<Enrollment> plan=enrollments.findByStudentId(studentId); List<String> messages=new ArrayList<>(); boolean ok=true;
  Map<Integer,Integer> credits=new TreeMap<>(); Set<Long> selected=plan.stream().map(e->e.getCourse().getId()).collect(Collectors.toSet());
  for(Enrollment e:plan){ credits.merge(e.getSemester(), e.getCourse().getCredits(), Integer::sum);
   for(Prerequisite p: prerequisites.findByCourseId(e.getCourse().getId())) if(!selected.contains(p.getPrerequisiteCourse().getId())){ok=false; messages.add(e.getCourse().getCode()+" needs prerequisite "+p.getPrerequisiteCourse().getCode());}
  }
  credits.forEach((sem,cr)->{ if(cr>22) messages.add("Semester "+sem+" has "+cr+" credits. Recommended max is 22."); });
  if(messages.isEmpty()) messages.add("Academic plan is valid. Prerequisites and credit load look good.");
  return new ValidationResult(ok,messages);
 }
 public Map<String,Object> summary(Long studentId){
  List<Enrollment> plan=plan(studentId); Map<String,Object> res=new LinkedHashMap<>();
  res.put("totalCourses",plan.size()); res.put("totalCredits",plan.stream().mapToInt(e->e.getCourse().getCredits()).sum());
  res.put("bySemester", plan.stream().collect(Collectors.groupingBy(Enrollment::getSemester,TreeMap::new,Collectors.toList()))); res.put("validation",validate(studentId)); return res;
 }
}
