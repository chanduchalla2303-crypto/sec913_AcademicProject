package com.example.courseplanner.model;
import jakarta.persistence.*;
@Entity @Table(name="prerequisites")
public class Prerequisite {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne @JoinColumn(name="course_id") private Course course;
 @ManyToOne @JoinColumn(name="prerequisite_course_id") private Course prerequisiteCourse;
 public Long getId(){return id;} public void setId(Long id){this.id=id;}
 public Course getCourse(){return course;} public void setCourse(Course course){this.course=course;}
 public Course getPrerequisiteCourse(){return prerequisiteCourse;} public void setPrerequisiteCourse(Course prerequisiteCourse){this.prerequisiteCourse=prerequisiteCourse;}
}
