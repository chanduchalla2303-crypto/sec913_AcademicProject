package com.example.courseplanner.repository;

import com.example.courseplanner.model.Prerequisite;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PrerequisiteRepository extends JpaRepository<Prerequisite, Long> {
    List<Prerequisite> findByCourseId(Long courseId);
}
