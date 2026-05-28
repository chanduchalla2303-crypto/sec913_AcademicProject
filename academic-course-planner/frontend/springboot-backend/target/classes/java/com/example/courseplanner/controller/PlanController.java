package com.example.courseplanner.controller;

import com.example.courseplanner.dto.AddPlanRequest;
import com.example.courseplanner.model.Enrollment;
import com.example.courseplanner.repository.EnrollmentRepository;
import com.example.courseplanner.service.PlanService;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/plans")
public class PlanController {
    private final PlanService planService;
    private final EnrollmentRepository enrollmentRepo;
    public PlanController(PlanService planService, EnrollmentRepository enrollmentRepo) {
        this.planService = planService; this.enrollmentRepo = enrollmentRepo;
    }

    @GetMapping("/{studentId}")
    public List<Enrollment> getPlan(@PathVariable Long studentId) { return enrollmentRepo.findByStudentId(studentId); }

    @PostMapping("/add")
    public Enrollment add(@RequestBody AddPlanRequest req) { return planService.addCourse(req.getStudentId(), req.getCourseId(), req.getSemesterNo()); }

    @GetMapping("/validate/{studentId}")
    public Map<String, Object> validate(@PathVariable Long studentId) {
        List<String> errors = planService.validatePlan(studentId);
        return Map.of("valid", errors.isEmpty(), "errors", errors);
    }

    @GetMapping("/summary/{studentId}")
    public Map<String, Object> summary(@PathVariable Long studentId) { return planService.summary(studentId); }
}
