package com.example.courseplanner.controller;
import com.example.courseplanner.dto.*; import com.example.courseplanner.model.Enrollment; import com.example.courseplanner.service.PlanService; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/plan") public class PlanController{ private final PlanService service; public PlanController(PlanService service){this.service=service;}
 @PostMapping("/add") public Enrollment add(@RequestBody PlanRequest req){return service.addCourse(req);} 
 @GetMapping("/{studentId}") public List<Enrollment> plan(@PathVariable Long studentId){return service.plan(studentId);} 
 @GetMapping("/{studentId}/validate") public ValidationResult validate(@PathVariable Long studentId){return service.validate(studentId);} 
 @GetMapping("/{studentId}/summary") public Map<String,Object> summary(@PathVariable Long studentId){return service.summary(studentId);} }
