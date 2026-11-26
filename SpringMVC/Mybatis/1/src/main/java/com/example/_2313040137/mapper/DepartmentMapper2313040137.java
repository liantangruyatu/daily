package com.example._2313040137.mapper;

import com.example._2313040137.entity.Department2313040137;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface DepartmentMapper2313040137 {
    Department2313040137 selectByIdWithEmployees(@Param("id") Long id);
}
