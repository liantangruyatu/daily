<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>用户列表 - 2313040137 姚森宝</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Microsoft YaHei', Arial, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        
        .header {
            text-align: center;
            margin-bottom: 40px;
            padding: 30px;
            background: rgba(255, 255, 255, 0.95);
            border-radius: 20px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        }
        
        .header h1 {
            color: #333;
            font-size: 2.5em;
            margin-bottom: 10px;
        }
        
        .header h2 {
            color: #666;
            font-size: 1.5em;
            font-weight: normal;
        }
        
        .stats {
            display: flex;
            justify-content: space-around;
            margin: 20px 0;
            padding: 20px;
            background: rgba(255, 255, 255, 0.9);
            border-radius: 10px;
        }
        
        .stat-item {
            text-align: center;
        }
        
        .stat-value {
            font-size: 2em;
            color: #667eea;
            font-weight: bold;
        }
        
        .stat-label {
            color: #666;
            margin-top: 5px;
        }
        
        .table-container {
            background: rgba(255, 255, 255, 0.95);
            border-radius: 15px;
            padding: 30px;
            box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
            overflow-x: auto;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        
        th {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px;
            text-align: left;
        }
        
        td {
            padding: 15px;
            border-bottom: 1px solid #eee;
        }
        
        tr:hover {
            background: rgba(102, 126, 234, 0.1);
        }
        
        .btn-group {
            display: flex;
            gap: 10px;
            margin-top: 30px;
            justify-content: center;
        }
        
        .btn {
            display: inline-block;
            padding: 12px 24px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-decoration: none;
            border-radius: 50px;
            text-align: center;
            transition: all 0.3s ease;
            border: none;
            cursor: pointer;
        }
        
        .btn:hover {
            transform: scale(1.05);
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
        }
        
        .btn-small {
            padding: 6px 12px;
            font-size: 0.9em;
        }
        
        .btn-danger {
            background: linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%);
        }
        
        .btn-success {
            background: linear-gradient(135deg, #42e695 0%, #3bb2b8 100%);
        }
        
        .search-form {
            display: flex;
            gap: 10px;
            margin: 20px 0;
        }
        
        .search-input {
            flex: 1;
            padding: 12px;
            border: 2px solid #ddd;
            border-radius: 50px;
            font-size: 1em;
        }
        
        .search-input:focus {
            outline: none;
            border-color: #667eea;
        }
        
        .no-data {
            text-align: center;
            padding: 40px;
            color: #666;
            font-size: 1.2em;
        }
        
        .my-info {
            background: rgba(102, 126, 234, 0.1) !important;
            border-left: 5px solid #667eea;
        }
        
        .actions {
            display: flex;
            gap: 5px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>用户管理系统</h1>
            <h2>Spring MVC 用户管理示例</h2>
        </div>
        
        <div class="stats">
            <div class="stat-item">
                <div class="stat-value">${userCount}</div>
                <div class="stat-label">总用户数</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${studentId}</div>
                <div class="stat-label">您的学号</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">姚森宝</div>
                <div class="stat-label">学生姓名</div>
            </div>
        </div>
        
        <div class="btn-group">
            <a href="${pageContext.request.contextPath}/yaosenbao/home" class="btn">
                返回首页
            </a>
            <a href="${pageContext.request.contextPath}/yaosenbao/users/add" class="btn btn-success">
                添加新用户
            </a>
            <a href="${pageContext.request.contextPath}/yaosenbao/users/me" class="btn">
                查看我的信息
            </a>
        </div>
        
        <form action="${pageContext.request.contextPath}/yaosenbao/users/search" 
              method="get" 
              class="search-form">
            <input type="text" 
                   name="keyword" 
                   class="search-input" 
                   placeholder="搜索用户（姓名、学号、邮箱）" 
                   required>
            <button type="submit" class="btn">搜索</button>
        </form>
        
        <div class="table-container">
            <c:choose>
                <c:when test="${not empty users and userCount > 0}">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>姓名</th>
                                <th>学号</th>
                                <th>年龄</th>
                                <th>专业</th>
                                <th>班级</th>
                                <th>操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            <c:forEach var="user" items="${users}">
                                <tr class="${user.id == 1 ? 'my-info' : ''}">
                                    <td>${user.id}</td>
                                    <td>
                                        <c:if test="${user.id == 1}">
                                            <strong>${user.name}（我）</strong>
                                        </c:if>
                                        <c:if test="${user.id != 1}">
                                            ${user.name}
                                        </c:if>
                                    </td>
                                    <td>${user.studentId}</td>
                                    <td>${user.age}</td>
                                    <td>${user.major}</td>
                                    <td>${user.className}</td>
                                    <td>
                                        <div class="actions">
                                            <a href="${pageContext.request.contextPath}/yaosenbao/users/${user.id}" 
                                               class="btn btn-small">查看</a>
                                            <a href="${pageContext.request.contextPath}/yaosenbao/users/edit/${user.id}" 
                                               class="btn btn-small btn-success">编辑</a>
                                            <c:if test="${user.id != 1}">
                                                <a href="${pageContext.request.contextPath}/yaosenbao/users/delete/${user.id}" 
                                                   class="btn btn-small btn-danger"
                                                   onclick="return confirm('确定要删除用户 ${user.name} 吗？')">删除</a>
                                            </c:if>
                                        </div>
                                    </td>
                                </tr>
                            </c:forEach>
                        </tbody>
                    </table>
                </c:when>
                <c:otherwise>
                    <div class="no-data">
                        <p>暂无用户数据</p>
                        <a href="${pageContext.request.contextPath}/yaosenbao/users/add" class="btn">添加第一个用户</a>
                    </div>
                </c:otherwise>
            </c:choose>
        </div>
    </div>
</body>
</html>