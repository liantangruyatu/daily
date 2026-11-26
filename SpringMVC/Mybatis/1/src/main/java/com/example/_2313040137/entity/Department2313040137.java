package com.example._2313040137.entity;

import java.util.List;

public class Department2313040137 {
    private Long id;
    private String name;
    private List<Employee2313040137> employees; // one-to-many

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public List<Employee2313040137> getEmployees() { return employees; }
    public void setEmployees(List<Employee2313040137> employees) { this.employees = employees; }
}
