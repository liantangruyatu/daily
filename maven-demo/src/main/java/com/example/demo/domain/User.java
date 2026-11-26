package com.example.demo.domain;

import java.util.List;

public class User {
  private Long id;
  private String name;
  private Long detailId;
  private UserDetail detail;
  private List<Order> orders;

  public Long getId() {
    return id;
  }

  public void setId(Long id) {
    this.id = id;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public Long getDetailId() {
    return detailId;
  }

  public void setDetailId(Long detailId) {
    this.detailId = detailId;
  }

  public UserDetail getDetail() {
    return detail;
  }

  public void setDetail(UserDetail detail) {
    this.detail = detail;
  }

  public List<Order> getOrders() {
    return orders;
  }

  public void setOrders(List<Order> orders) {
    this.orders = orders;
  }
}

