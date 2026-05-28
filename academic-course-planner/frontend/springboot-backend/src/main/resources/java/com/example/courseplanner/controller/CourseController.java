package com.example.courseplanner.controller;

import com.example.courseplanner.model.Course;
import com.example.courseplanner.repository.CourseRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/courses")
public class CourseController {
    private final CourseRepository courseRepo;
    public CourseController(CourseRepository courseRepo) { this.courseRepo = courseRepo; }

    @GetMapping
    public List<Course> all(@RequestParam(required = false) String q) {
        if (q == null || q.isBlank()) return courseRepo.findAll();
        return courseRepo.findByTitleContainingIgnoreCaseOrCodeContainingIgnoreCaseOrDescriptionContainingIgnoreCase(q, q, q);
    }

    @PostMapping
    public Course create(@RequestBody Course course) { return courseRepo.save(course); }
}
