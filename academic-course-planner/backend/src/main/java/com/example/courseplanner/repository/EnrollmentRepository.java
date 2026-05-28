package com.example.courseplanner.repository;
import com.example.courseplanner.model.Enrollment; import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
public interface EnrollmentRepository extends JpaRepository<Enrollment,Long>{ List<Enrollment> findByStudentId(Long studentId); List<Enrollment> findByStudentIdAndSemester(Long studentId,Integer semester); boolean existsByStudentIdAndCourseId(Long studentId,Long courseId); }
