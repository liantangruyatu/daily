package com.example._2313040137.controller;

import com.example._2313040137.entity.Department2313040137;
import com.example._2313040137.entity.User2313040137;
import com.example._2313040137.mapper.DepartmentMapper2313040137;
import com.example._2313040137.mapper.UserMapper2313040137;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/2313040137")
public class DemoController2313040137 {

    private final UserMapper2313040137 userMapper;
    private final DepartmentMapper2313040137 deptMapper;

    public DemoController2313040137(UserMapper2313040137 userMapper, DepartmentMapper2313040137 deptMapper) {
        this.userMapper = userMapper;
        this.deptMapper = deptMapper;
    }

    @GetMapping("/user/{id}")
    public User2313040137 getUser(@PathVariable Long id) {
        return userMapper.selectByIdWithProfile(id);
    }

    @GetMapping("/department/{id}")
    public Department2313040137 getDepartment(@PathVariable Long id) {
        return deptMapper.selectByIdWithEmployees(id);
    }
}
