package com.example.courseplanner.controller;
import com.example.courseplanner.model.Course; import com.example.courseplanner.service.CourseService; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/courses") public class CourseController{ private final CourseService service; public CourseController(CourseService service){this.service=service;}
 @GetMapping public List<Course> all(){return service.all();}
 @GetMapping("/search") public List<Course> search(@RequestParam(defaultValue="") String q){return service.search(q);} }
