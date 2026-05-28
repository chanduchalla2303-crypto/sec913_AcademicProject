package com.example.courseplanner.controller;

import com.example.courseplanner.model.Student;
import com.example.courseplanner.repository.StudentRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/students")
public class StudentController {
    private final StudentRepository repo;
    public StudentController(StudentRepository repo) { this.repo = repo; }
    @GetMapping public List<Student> all() { return repo.findAll(); }
    @PostMapping public Student create(@RequestBody Student s) { return repo.save(s); }
}
