package com.example._2313040137.mapper;

import com.example._2313040137.entity.User2313040137;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface UserMapper2313040137 {
    User2313040137 selectByIdWithProfile(@Param("id") Long id);
}
