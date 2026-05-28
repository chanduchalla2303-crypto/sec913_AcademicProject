package com.example.courseplanner.model;
import jakarta.persistence.*;
@Entity @Table(name="courses")
public class Course {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(unique=true) private String code; private String title; @Column(length=2000) private String description; private Integer credits; private String level; private String category;
 public Long getId(){return id;} public void setId(Long id){this.id=id;}
 public String getCode(){return code;} public void setCode(String code){this.code=code;}
 public String getTitle(){return title;} public void setTitle(String title){this.title=title;}
 public String getDescription(){return description;} public void setDescription(String description){this.description=description;}
 public Integer getCredits(){return credits;} public void setCredits(Integer credits){this.credits=credits;}
 public String getLevel(){return level;} public void setLevel(String level){this.level=level;}
 public String getCategory(){return category;} public void setCategory(String category){this.category=category;}
}
