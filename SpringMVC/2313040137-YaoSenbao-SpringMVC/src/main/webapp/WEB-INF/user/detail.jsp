<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title} - 2313040137 姚森宝</title>
    <style>
        /* 样式代码类似之前的文件，为了简洁省略 */
        /* 实际项目中请复制上面的样式并适当修改 */
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${title}</h1>
            <h2>用户详细信息</h2>
        </div>
        
        <div class="user-details">
            <div class="detail-card">
                <h3>基本信息</h3>
                <div class="info-grid">
                    <div class="info-item">
                        <span class="info-label">ID：</span>
                        <span class="info-value">${user.id}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">姓名：</span>
                        <span class="info-value highlight">${user.name}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">学号：</span>
                        <span class="info-value highlight">${user.studentId}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">年龄：</span>
                        <span class="info-value">${user.age}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">专业：</span>
                        <span class="info-value">${user.major}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">班级：</span>
                        <span class="info-value">${user.className}</span>
                    </div>
                </div>
            </div>
            
            <div class="detail-card">
                <h3>联系方式</h3>
                <div class="info-grid">
                    <div class="info-item">
                        <span class="info-label">邮箱：</span>
                        <span class="info-value">${user.email}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">电话：</span>
                        <span class="info-value">${user.phone}</span>
                    </div>
                </div>
            </div>
            
            <c:if test="${isMyInfo}">
                <div class="detail-card special">
                    <h3>📌 这是我的信息</h3>
                    <p>学号：2313040137 | 姓名：姚森宝 | 英文名：YaoSenbao</p>
                    <p>项目：2313040137-姚森宝-SpringMVC-YaoSenbao</p>
                    <p>包结构：com.2313040137.yaosenbao</p>
                </div>
            </c:if>
        </div>
        
        <div class="btn-group">
            <a href="${pageContext.request.contextPath}/yaosenbao/users" class="btn">
                返回列表
            </a>
            <a href="${pageContext.request.contextPath}/yaosenbao/users/edit/${user.id}" class="btn btn-success">
                编辑信息
            </a>
            <a href="${pageContext.request.contextPath}/yaosenbao/home" class="btn">
                返回首页
            </a>
            <c:if test="${user.id != 1}">
                <a href="${pageContext.request.contextPath}/yaosenbao/users/delete/${user.id}" 
                   class="btn btn-danger"
                   onclick="return confirm('确定要删除用户 ${user.name} 吗？')">
                    删除用户
                </a>
            </c:if>
        </div>
    </div>
</body>
</html>