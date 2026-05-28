package com.example.courseplanner.controller;

import com.example.courseplanner.dto.LoginRequest;
import com.example.courseplanner.dto.LoginResponse;
import com.example.courseplanner.model.Student;
import com.example.courseplanner.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
 private final StudentRepository students;

 public AuthController(StudentRepository students){
  this.students=students;
 }

 @PostMapping("/login")
 public LoginResponse login(@RequestBody LoginRequest request){
  Student student=students.findByEmailIgnoreCase(request.getEmail())
   .orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password"));

  if(student.getPassword()==null || !student.getPassword().equals(request.getPassword())){
   throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password");
  }

  return new LoginResponse("Login successful","student-"+student.getId(),student);
 }

 @PostMapping("/signup")
 public LoginResponse signup(@RequestBody Student request){
  if(request.getEmail()==null || request.getEmail().isBlank() || request.getPassword()==null || request.getPassword().isBlank()){
   throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Email and password are required");
  }

  if(students.findByEmailIgnoreCase(request.getEmail()).isPresent()){
   throw new ResponseStatusException(HttpStatus.CONFLICT,"Email already exists");
  }

  if(request.getCurrentSemester()==null){
   request.setCurrentSemester(1);
  }

  Student student=students.save(request);
  return new LoginResponse("Signup successful","student-"+student.getId(),student);
 }
}
