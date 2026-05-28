package com.example.courseplanner.dto;

import com.example.courseplanner.model.Student;

public class LoginResponse {
 private String message;
 private String token;
 private Student student;

 public LoginResponse(String message, String token, Student student){
  this.message=message;
  this.token=token;
  this.student=student;
 }

 public String getMessage(){return message;}
 public String getToken(){return token;}
 public Student getStudent(){return student;}
}
