<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${pageTitle} - 2313040137 姚森宝</title>
    <style>
        /* 样式代码类似之前的文件 */
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${pageTitle}</h1>
            <h2>Spring MVC入门程序</h2>
        </div>
        
        <div class="content">
            <div class="card">
                <h3>项目简介</h3>
                <p>${description}</p>
                
                <h3>学生信息</h3>
                <div class="info-grid">
                    <div class="info-item">
                        <span class="info-label">学号：</span>
                        <span class="info-value">2313040137</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">姓名：</span>
                        <span class="info-value">姚森宝</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">英文名：</span>
                        <span class="info-value">YaoSenbao</span>
                    </div>
                </div>
            </div>
            
            <div class="card">
                <h3>项目特点</h3>
                <ul>
                    <c:forEach var="feature" items="${features}">
                        <li>${feature}</li>
                    </c:forEach>
                </ul>
                
                <h3>技术栈</h3>
                <div class="tech-stack">
                    <span class="tech-item">Spring MVC 5.3</span>
                    <span class="tech-item">JSP 2.3</span>
                    <span class="tech-item">Tomcat 9</span>
                    <span class="tech-item">Maven 3.6</span>
                    <span class="tech-item">Java 8</span>
                </div>
            </div>
        </div>
        
        <div class="card">
            <h3>项目结构</h3>
            <pre style="background: #f5f5f5; padding: 20px; border-radius: 10px; overflow-x: auto;">
2313040137-姚森宝-SpringMVC-YaoSenbao/
├── src/main/java/com/2313040137/yaosenbao/
│   ├── controller/      # 控制器层
│   │   ├── HomeController.java
│   │   └── UserController.java
│   ├── service/         # 服务层
│   │   └── UserService.java
│   ├── entity/          # 实体层
│   │   └── User.java
│   └── util/            # 工具类
│       └── DateUtil.java
├── src/main/webapp/WEB-INF/
│   ├── views/           # 视图层
│   │   ├── home.jsp
│   │   ├── about.jsp
│   │   └── user/
│   │       ├── list.jsp
│   │       ├── detail.jsp
│   │       └── form.jsp
│   ├── springmvc-servlet.xml  # Spring配置
│   └── web.xml          # Web配置
└── pom.xml              # Maven配置</pre>
        </div>
        
        <div class="btn-group">
            <a href="${pageContext.request.contextPath}/yaosenbao/home" class="btn">
                返回首页
            </a>
            <a href="${pageContext.request.contextPath}/yaosenbao/users" class="btn btn-success">
                用户管理
            </a>
        </div>
    </div>
</body>
</html>