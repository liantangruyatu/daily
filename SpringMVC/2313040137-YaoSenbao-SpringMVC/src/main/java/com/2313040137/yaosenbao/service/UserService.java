package com.yaosenbao.service;

import com.yaosenbao.entity.User;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;

@Service
public class UserService {
    
    private Map<Integer, User> userMap = new HashMap<>();
    
    public UserService() {
        User myInfo = new User();
        myInfo.setId(1);
        myInfo.setName("姚森宝");
        myInfo.setAge(22);
        myInfo.setStudentId("2313040137");
        myInfo.setEmail("2313040137@example.com");
        myInfo.setMajor("计算机科学与技术");
        userMap.put(1, myInfo);
    }
    
    public User getMyInfo() {
        return userMap.get(1);
    }
}