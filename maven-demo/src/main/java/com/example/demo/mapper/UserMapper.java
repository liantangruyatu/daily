package com.example.demo.mapper;

import com.example.demo.domain.Order;
import com.example.demo.domain.User;
import com.example.demo.domain.UserDetail;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Many;
import org.apache.ibatis.annotations.One;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Result;
import org.apache.ibatis.annotations.Results;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

@Mapper
public interface UserMapper {

  @Insert("INSERT INTO user(name, detail_id) VALUES(#{name}, #{detailId})")
  @Options(useGeneratedKeys = true, keyProperty = "id")
  int insertUser(User user);

  @Update("UPDATE user SET name = #{name}, detail_id = #{detailId} WHERE id = #{id}")
  int updateUser(User user);

  @Delete("DELETE FROM user WHERE id = #{id}")
  int deleteUser(Long id);

  @Select("""
      SELECT u.id, u.name, u.detail_id,
             d.id AS d_id, d.age, d.address
      FROM user u
      LEFT JOIN user_detail d ON u.detail_id = d.id
      WHERE u.id = #{id}
      """)
  @Results(id = "UserWithDetail", value = {
      @Result(column = "id", property = "id", id = true),
      @Result(column = "name", property = "name"),
      @Result(column = "detail_id", property = "detailId"),
      @Result(column = "d_id", property = "detail.id"),
      @Result(column = "age", property = "detail.age"),
      @Result(column = "address", property = "detail.address")
  })
  User selectUserWithDetail(Long id);

  @Select("SELECT id, name, detail_id FROM user WHERE id = #{id}")
  @Results(id = "UserWithOrders", value = {
      @Result(column = "id", property = "id", id = true),
      @Result(column = "name", property = "name"),
      @Result(column = "detail_id", property = "detailId"),
      @Result(property = "orders", column = "id",
          many = @Many(select = "selectOrdersByUserId"))
  })
  User selectUserWithOrders(Long id);

  @Select("SELECT id, user_id, amount FROM `order` WHERE user_id = #{userId}")
  List<Order> selectOrdersByUserId(Long userId);

  @Select("SELECT id, name, detail_id FROM user WHERE id = #{id}")
  @Results(value = {
      @Result(column = "id", property = "id", id = true),
      @Result(column = "name", property = "name"),
      @Result(column = "detail_id", property = "detailId"),
      @Result(property = "detail", column = "id",
          one = @One(select = "selectDetailByUserId")),
      @Result(property = "orders", column = "id",
          many = @Many(select = "selectOrdersByUserId"))
  })
  User selectUserFull(Long id);

  @Select("""
      SELECT d.id, d.age, d.address
      FROM user u
      LEFT JOIN user_detail d ON u.detail_id = d.id
      WHERE u.id = #{userId}
      """)
  UserDetail selectDetailByUserId(@Param("userId") Long userId);
}

