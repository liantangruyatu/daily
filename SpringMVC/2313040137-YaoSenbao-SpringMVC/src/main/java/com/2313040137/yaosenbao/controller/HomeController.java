package com.yaosenbao.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
@RequestMapping("/yaosenbao")
public class HomeController {
    
    @GetMapping("/home")
    public String home(Model model) {
        model.addAttribute("title", "Spring MVC入门程序");
        model.addAttribute("studentId", "2313040137");
        model.addAttribute("studentName", "姚森宝");
        model.addAttribute("englishName", "YaoSenbao");
        return "home";
    }
}