package com.example._2313040137.mapper;

import com.example._2313040137.entity.Employee2313040137;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface EmployeeMapper2313040137 {
    List<Employee2313040137> selectByDeptId(@Param("deptId") Long deptId);
}
