package com.example.courseplanner.dto;
public class PlanRequest { private Long studentId; private Long courseId; private Integer semester;
 public Long getStudentId(){return studentId;} public void setStudentId(Long studentId){this.studentId=studentId;}
 public Long getCourseId(){return courseId;} public void setCourseId(Long courseId){this.courseId=courseId;}
 public Integer getSemester(){return semester;} public void setSemester(Integer semester){this.semester=semester;}
}
