package com.example.courseplanner.model;
import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonProperty;
@Entity @Table(name="students")
public class Student {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 private String name; @Column(unique=true) private String email; @JsonProperty(access=JsonProperty.Access.WRITE_ONLY) private String password; private String department; private Integer currentSemester;
 public Long getId(){return id;} public void setId(Long id){this.id=id;}
 public String getName(){return name;} public void setName(String name){this.name=name;}
 public String getEmail(){return email;} public void setEmail(String email){this.email=email;}
 public String getPassword(){return password;} public void setPassword(String password){this.password=password;}
 public String getDepartment(){return department;} public void setDepartment(String department){this.department=department;}
 public Integer getCurrentSemester(){return currentSemester;} public void setCurrentSemester(Integer currentSemester){this.currentSemester=currentSemester;}
}
