package com.example.courseplanner.model;
import jakarta.persistence.*;
@Entity @Table(name="enrollments")
public class Enrollment {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne @JoinColumn(name="student_id") private Student student;
 @ManyToOne @JoinColumn(name="course_id") private Course course;
 private Integer semester; private String status="PLANNED";
 public Long getId(){return id;} public void setId(Long id){this.id=id;}
 public Student getStudent(){return student;} public void setStudent(Student student){this.student=student;}
 public Course getCourse(){return course;} public void setCourse(Course course){this.course=course;}
 public Integer getSemester(){return semester;} public void setSemester(Integer semester){this.semester=semester;}
 public String getStatus(){return status;} public void setStatus(String status){this.status=status;}
}
