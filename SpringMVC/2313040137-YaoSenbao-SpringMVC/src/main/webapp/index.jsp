<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Spring MVC入门程序 - 2313040137 姚森宝</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: 'Microsoft YaHei', Arial, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        
        .welcome-container {
            text-align: center;
            color: white;
            padding: 40px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 20px;
            backdrop-filter: blur(10px);
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            max-width: 800px;
        }
        
        h1 {
            font-size: 3em;
            margin-bottom: 20px;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        }
        
        h2 {
            font-size: 1.8em;
            margin-bottom: 30px;
            font-weight: normal;
        }
        
        .student-info {
            background: rgba(255, 255, 255, 0.2);
            padding: 20px;
            border-radius: 10px;
            margin: 20px 0;
        }
        
        .info-item {
            margin: 10px 0;
            font-size: 1.2em;
        }
        
        .start-btn {
            display: inline-block;
            margin-top: 30px;
            padding: 15px 40px;
            background: white;
            color: #667eea;
            text-decoration: none;
            border-radius: 50px;
            font-size: 1.2em;
            font-weight: bold;
            transition: all 0.3s ease;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        }
        
        .start-btn:hover {
            transform: scale(1.05);
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
            background: #f8f9fa;
        }
        
        .project-name {
            font-family: 'Courier New', monospace;
            background: rgba(0, 0, 0, 0.2);
            padding: 10px;
            border-radius: 5px;
            margin: 10px 0;
            font-size: 1.1em;
        }
    </style>
</head>
<body>
    <div class="welcome-container">
        <h1>🎉 Spring MVC 入门程序</h1>
        <h2>基于Spring MVC 5.3 + JSP 2.3</h2>
        
        <div class="student-info">
            <div class="info-item">
                <strong>学号：</strong> 2313040137
            </div>
            <div class="info-item">
                <strong>姓名：</strong> 姚森宝
            </div>
            <div class="info-item">
                <strong>英文名：</strong> YaoSenbao
            </div>
            <div class="info-item project-name">
                2313040137-姚森宝-SpringMVC-YaoSenbao
            </div>
            <div class="info-item">
                <strong>包结构：</strong> com.2313040137.yaosenbao
            </div>
        </div>
        
        <p style="font-size: 1.2em; margin: 20px 0;">
            这个项目演示了Spring MVC框架的基本使用，包括控制器、服务层、实体层和JSP视图。
        </p>
        
        <a href="${pageContext.request.contextPath}/yaosenbao/home" class="start-btn">
            进入系统 →
        </a>
        
        <div style="margin-top: 30px; font-size: 0.9em; opacity: 0.8;">
            <p>技术栈：Spring MVC 5.3 | JSP | Tomcat 9 | Maven | Java 8</p>
            <p>© 2024 2313040137 姚森宝 - Spring MVC学习项目</p>
        </div>
    </div>
    
    <script>
        // 显示当前时间
        function updateTime() {
            const now = new Date();
            const timeStr = now.toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
            
            const timeElement = document.createElement('div');
            timeElement.style.cssText = `
                position: fixed;
                bottom: 20px;
                right: 20px;
                color: white;
                background: rgba(0,0,0,0.3);
                padding: 10px 15px;
                border-radius: 10px;
                font-size: 0.9em;
            `;
            timeElement.textContent = '当前时间：' + timeStr;
            document.body.appendChild(timeElement);
        }
        
        updateTime();
        setInterval(updateTime, 1000);
    </script>
</body>
</html>