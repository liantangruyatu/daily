package com.yaosenbao.controller;

import com.yaosenbao.entity.User;
import com.yaosenbao.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Controller
@RequestMapping("/yaosenbao/users")
public class UserController {
    
    @Autowired
    private UserService userService;
    
    @GetMapping("/me")
    public String getMyInfo(Model model) {
        User myInfo = userService.getMyInfo();
        model.addAttribute("user", myInfo);
        model.addAttribute("title", "我的信息 - " + myInfo.getName());
        model.addAttribute("studentId", "2313040137");
        model.addAttribute("studentName", "姚森宝");
        return "user/detail";
    }
    
    @GetMapping("/hello")
    public String hello(Model model) {
        model.addAttribute("message", "欢迎来到我的Spring MVC项目");
        model.addAttribute("studentId", "2313040137");
        model.addAttribute("studentName", "姚森宝");
        return "hello";
    }
}