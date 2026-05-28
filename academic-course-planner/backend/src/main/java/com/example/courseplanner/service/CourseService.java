package com.example.courseplanner.service;
import com.example.courseplanner.model.Course; import com.example.courseplanner.repository.CourseRepository; import org.springframework.stereotype.Service; import java.util.*;
@Service public class CourseService { private final CourseRepository repo; public CourseService(CourseRepository repo){this.repo=repo;}
 public List<Course> all(){return repo.findAll();}
 public List<Course> search(String q){ if(q==null||q.isBlank()) return all(); return repo.findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCaseOrCategoryContainingIgnoreCase(q,q,q);}
}
