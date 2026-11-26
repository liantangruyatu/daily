<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<html>
<head>
    <title>${title}</title>
</head>
<body>
    <h1>${title}</h1>
    <h2>学生信息</h2>
    <p>学号：${studentId}</p>
    <p>姓名：${studentName}</p>
    <p>英文名：${englishName}</p>
    <p>项目：2313040137-姚森宝-SpringMVC-YaoSenbao</p>
    <p>包结构：com.yaosenbao</p>
    <a href="${pageContext.request.contextPath}/yaosenbao/users/me">查看我的信息</a>
</body>
</html>