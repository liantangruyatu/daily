<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title} - 2313040137 姚森宝</title>
    <style>
        /* 表单样式 */
        .form-container {
            background: rgba(255, 255, 255, 0.95);
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            max-width: 600px;
            margin: 0 auto;
        }
        
        .form-group {
            margin-bottom: 25px;
        }
        
        .form-label {
            display: block;
            margin-bottom: 8px;
            color: #333;
            font-weight: bold;
        }
        
        .form-control {
            width: 100%;
            padding: 12px 15px;
            border: 2px solid #ddd;
            border-radius: 8px;
            font-size: 1em;
            transition: border-color 0.3s ease;
        }
        
        .form-control:focus {
            outline: none;
            border-color: #667eea;
        }
        
        .form-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
        }
        
        .error-message {
            color: #ff416c;
            background: rgba(255, 65, 108, 0.1);
            padding: 10px;
            border-radius: 5px;
            margin-bottom: 20px;
            border-left: 4px solid #ff416c;
        }
        
        .success-message {
            color: #42e695;
            background: rgba(66, 230, 149, 0.1);
            padding: 10px;
            border-radius: 5px;
            margin-bottom: 20px;
            border-left: 4px solid #42e695;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${title}</h1>
            <h2>${action == 'add' ? '添加新用户' : '编辑用户信息'}</h2>
        </div>
        
        <c:if test="${not empty error}">
            <div class="error-message">${error}</div>
        </c:if>
        
        <c:if test="${not empty success}">
            <div class="success-message">${success}</div>
        </c:if>
        
        <div class="form-container">
            <form action="${pageContext.request.contextPath}/yaosenbao/users/${action}${user.id != null ? '/' : ''}${user.id}" 
                  method="post">
                
                <c:if test="${action == 'edit'}">
                    <input type="hidden" name="id" value="${user.id}">
                </c:if>
                
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label" for="name">姓名 *</label>
                        <input type="text" 
                               id="name" 
                               name="name" 
                               class="form-control" 
                               value="${user.name}" 
                               required 
                               placeholder="请输入姓名">
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label" for="age">年龄 *</label>
                        <input type="number" 
                               id="age" 
                               name="age" 
                               class="form-control" 
                               value="${user.age}" 
                               required 
                               min="1" max="100" 
                               placeholder="请输入年龄">
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label" for="studentId">学号 *</label>
                        <input type="text" 
                               id="studentId" 
                               name="studentId" 
                               class="form-control" 
                               value="${user.studentId}" 
                               required 
                               placeholder="请输入学号">
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label" for="major">专业</label>
                        <input type="text" 
                               id="major" 
                               name="major" 
                               class="form-control" 
                               value="${user.major}" 
                               placeholder="请输入专业">
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="className">班级</label>
                    <input type="text" 
                           id="className" 
                           name="className" 
                           class="form-control" 
                           value="${user.className}" 
                           placeholder="请输入班级">
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label" for="email">邮箱</label>
                        <input type="email" 
                               id="email" 
                               name="email" 
                               class="form-control" 
                               value="${user.email}" 
                               placeholder="请输入邮箱">
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label" for="phone">电话</label>
                        <input type="tel" 
                               id="phone" 
                               name="phone" 
                               class="form-control" 
                               value="${user.phone}" 
                               placeholder="请输入电话">
                    </div>
                </div>
                
                <div class="btn-group" style="margin-top: 30px;">
                    <button type="submit" class="btn btn-success">
                        ${action == 'add' ? '添加用户' : '保存修改'}
                    </button>
                    <a href="${pageContext.request.contextPath}/yaosenbao/users" class="btn">
                        取消
                    </a>
                </div>
            </form>
        </div>
    </div>
</body>
</html>