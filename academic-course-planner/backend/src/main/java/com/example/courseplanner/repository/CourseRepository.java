package com.example.courseplanner.repository;
import com.example.courseplanner.model.Course; import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
public interface CourseRepository extends JpaRepository<Course,Long>{ List<Course> findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCaseOrCategoryContainingIgnoreCase(String t,String d,String c); Optional<Course> findByCode(String code); }
