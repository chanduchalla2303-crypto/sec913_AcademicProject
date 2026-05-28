package com.example.courseplanner.dto;
import java.util.*;
public class ValidationResult { private boolean valid; private List<String> messages=new ArrayList<>();
 public ValidationResult(boolean valid,List<String> messages){this.valid=valid;this.messages=messages;} public boolean isValid(){return valid;} public List<String> getMessages(){return messages;}
}
