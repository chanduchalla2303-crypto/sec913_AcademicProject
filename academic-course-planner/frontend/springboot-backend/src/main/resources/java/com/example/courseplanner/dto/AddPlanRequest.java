package com.example.courseplanner.dto;

import lombok.Data;

@Data
public class AddPlanRequest {
    private Long studentId;
    private Long courseId;
    private Integer semesterNo;
}
