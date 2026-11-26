package com.example.demo.service;

import com.example.demo.domain.User;
import com.example.demo.mapper.UserMapper;
import org.springframework.stereotype.Service;

import jakarta.annotation.Resource;

@Service
public class UserService {

  @Resource
  private UserMapper userMapper;

  public Long createUser(String name, Long detailId) {
    User user = new User();
    user.setName(name);
    user.setDetailId(detailId);
    userMapper.insertUser(user);
    return user.getId();
  }

  public int updateUser(Long id, String name, Long detailId) {
    User user = new User();
    user.setId(id);
    user.setName(name);
    user.setDetailId(detailId);
    return userMapper.updateUser(user);
  }

  public int deleteUser(Long id) {
    return userMapper.deleteUser(id);
  }

  public User getUserWithDetail(Long id) {
    return userMapper.selectUserWithDetail(id);
  }

  public User getUserWithOrders(Long id) {
    return userMapper.selectUserWithOrders(id);
  }

  public User getUserFull(Long id) {
    return userMapper.selectUserFull(id);
  }
}

