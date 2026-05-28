package com.example.courseplanner.controller;

import com.example.courseplanner.model.Student;
import com.example.courseplanner.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final StudentRepository studentRepo;

    public AuthController(StudentRepository studentRepo) {
        this.studentRepo = studentRepo;
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, Object> payload) {
        String email = String.valueOf(payload.getOrDefault("email", "")).trim();
        String password = String.valueOf(payload.getOrDefault("password", ""));

        Student student = studentRepo.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!password.equals(student.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        return session(student, "Login successful");
    }

    @PostMapping("/signup")
    public Map<String, Object> signup(@RequestBody Student student) {
        String email = student.getEmail() == null ? "" : student.getEmail().trim();
        if (email.isBlank() || student.getPassword() == null || student.getPassword().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and password are required");
        }

        student.setEmail(email);
        Student saved = studentRepo.findByEmailIgnoreCase(email)
                .map(existingStudent -> {
                    existingStudent.setName(student.getName());
                    existingStudent.setPassword(student.getPassword());
                    return studentRepo.save(existingStudent);
                })
                .orElseGet(() -> studentRepo.save(student));

        return session(saved, "Your username and password were successfully saved");
    }

    private Map<String, Object> session(Student student, String message) {
        return Map.of(
                "message", message,
                "token", "student-" + student.getId(),
                "student", student
        );
    }
}
