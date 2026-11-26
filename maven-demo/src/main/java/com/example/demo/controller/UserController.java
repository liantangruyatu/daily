package com.example.demo.controller;

import com.example.demo.domain.User;
import com.example.demo.service.UserService;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.annotation.Resource;

@RestController
@RequestMapping("/users")
public class UserController {

  @Resource
  private UserService userService;

  @PostMapping
  public Long create(@RequestParam String name,
                     @RequestParam(required = false) Long detailId) {
    return userService.createUser(name, detailId);
  }

  @PutMapping("/{id}")
  public int update(@PathVariable Long id,
                    @RequestParam String name,
                    @RequestParam(required = false) Long detailId) {
    return userService.updateUser(id, name, detailId);
  }

  @DeleteMapping("/{id}")
  public int delete(@PathVariable Long id) {
    return userService.deleteUser(id);
  }

  @GetMapping("/{id}/detail")
  public User getWithDetail(@PathVariable Long id) {
    return userService.getUserWithDetail(id);
  }

  @GetMapping("/{id}/orders")
  public User getWithOrders(@PathVariable Long id) {
    return userService.getUserWithOrders(id);
  }

  @GetMapping("/{id}/full")
  public User getFull(@PathVariable Long id) {
    return userService.getUserFull(id);
  }
}

