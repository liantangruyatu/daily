# MyBatis + Spring Boot 示例（个性化命名：2313040137）

示例展示：
- 一对一（nested result）：`User2313040137` -> `Profile2313040137`
- 一对多（nested select）：`Department2313040137` -> `Employee2313040137`

运行步骤（Windows PowerShell）：

```powershell
cd 'd:/课设/SpringMVC/Mybatis/1'
mvn clean package
mvn spring-boot:run
```

访问示例：
- GET http://localhost:8080/api/2313040137/user/1
- GET http://localhost:8080/api/2313040137/department/10

H2 控制台： http://localhost:8080/h2-console  JDBC URL: `jdbc:h2:mem:db2313040137`
