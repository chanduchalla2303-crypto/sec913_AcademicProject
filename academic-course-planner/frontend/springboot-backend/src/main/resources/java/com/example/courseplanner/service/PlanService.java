package com.example.courseplanner.service;

import com.example.courseplanner.model.*;
import com.example.courseplanner.repository.*;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class PlanService {
    private final EnrollmentRepository enrollmentRepo;
    private final PrerequisiteRepository prerequisiteRepo;
    private final CourseRepository courseRepo;

    public PlanService(EnrollmentRepository enrollmentRepo, PrerequisiteRepository prerequisiteRepo, CourseRepository courseRepo) {
        this.enrollmentRepo = enrollmentRepo;
        this.prerequisiteRepo = prerequisiteRepo;
        this.courseRepo = courseRepo;
    }

    public Enrollment addCourse(Long studentId, Long courseId, Integer semesterNo) {
        if (enrollmentRepo.existsByStudentIdAndCourseId(studentId, courseId)) {
            throw new RuntimeException("Course already added in plan");
        }
        return enrollmentRepo.save(new Enrollment(null, studentId, courseId, semesterNo, "PLANNED"));
    }

    public List<String> validatePlan(Long studentId) {
        List<String> errors = new ArrayList<>();
        List<Enrollment> plan = enrollmentRepo.findByStudentId(studentId);
        Map<Long, Integer> courseSemester = plan.stream().collect(Collectors.toMap(Enrollment::getCourseId, Enrollment::getSemesterNo));

        for (Enrollment e : plan) {
            List<Prerequisite> prerequisites = prerequisiteRepo.findByCourseId(e.getCourseId());
            for (Prerequisite p : prerequisites) {
                Integer preSem = courseSemester.get(p.getPrerequisiteCourseId());
                if (preSem == null || preSem >= e.getSemesterNo()) {
                    String course = courseRepo.findById(e.getCourseId()).map(Course::getCode).orElse("Course " + e.getCourseId());
                    String pre = courseRepo.findById(p.getPrerequisiteCourseId()).map(Course::getCode).orElse("Course " + p.getPrerequisiteCourseId());
                    errors.add(course + " requires prerequisite " + pre + " in an earlier semester.");
                }
            }
        }
        return errors;
    }

    public Map<String, Object> summary(Long studentId) {
        List<Enrollment> plan = enrollmentRepo.findByStudentId(studentId);
        int totalCredits = plan.stream().map(e -> courseRepo.findById(e.getCourseId()).map(Course::getCredits).orElse(0)).reduce(0, Integer::sum);
        Map<Integer, List<Map<String, Object>>> semesterWise = new TreeMap<>();
        for (Enrollment e : plan) {
            Course c = courseRepo.findById(e.getCourseId()).orElse(null);
            if (c != null) {
                semesterWise.computeIfAbsent(e.getSemesterNo(), k -> new ArrayList<>()).add(Map.of(
                        "code", c.getCode(), "title", c.getTitle(), "credits", c.getCredits(), "status", e.getStatus()
                ));
            }
        }
        return Map.of("studentId", studentId, "totalCourses", plan.size(), "totalCredits", totalCredits, "semesterWise", semesterWise, "validationErrors", validatePlan(studentId));
    }
}
