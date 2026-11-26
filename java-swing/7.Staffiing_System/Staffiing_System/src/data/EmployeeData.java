package data;

import model.Employee;
import model.Department;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public class EmployeeData {
    private static List<Employee> employees = new ArrayList<>();
    private static List<Department> departments = new ArrayList<>();

    static {
        // 初始化一些示例数据
        departments.add(new Department("D001", "人力资源部", null, "负责公司人力资源管理"));
        departments.add(new Department("D002", "技术部", null, "负责公司技术开发"));
        departments.add(new Department("D003", "销售部", null, "负责公司销售业务"));
        departments.add(new Department("D004", "财务部", null, "负责公司财务工作"));

        employees.add(new Employee("E001", "张三", "男", "技术部", "高级工程师", LocalDate.of(2020, 5, 15), 12000));
        employees.add(new Employee("E002", "李四", "女", "人力资源部", "人事专员", LocalDate.of(2021, 3, 10), 8000));
        employees.add(new Employee("E003", "王五", "男", "销售部", "销售经理", LocalDate.of(2019, 8, 20), 10000));
        employees.add(new Employee("E004", "赵六", "女", "财务部", "会计", LocalDate.of(2022, 1, 5), 9000));
        employees.add(new Employee("E005", "钱七", "男", "技术部", "项目经理", LocalDate.of(2018, 11, 12), 15000));
    }

    // 员工相关方法
    public static List<Employee> getAllEmployees() {
        return new ArrayList<>(employees);
    }

    public static void addEmployee(Employee employee) {
        employees.add(employee);
    }

    public static void updateEmployee(Employee employee) {
        for (int i = 0; i < employees.size(); i++) {
            if (employees.get(i).getEmployeeId().equals(employee.getEmployeeId())) {
                employees.set(i, employee);
                break;
            }
        }
    }

    public static void deleteEmployee(String employeeId) {
        employees.removeIf(emp -> emp.getEmployeeId().equals(employeeId));
    }

    public static Employee getEmployeeById(String employeeId) {
        return employees.stream()
                .filter(emp -> emp.getEmployeeId().equals(employeeId))
                .findFirst()
                .orElse(null);
    }

    public static List<Employee> searchEmployees(String name, String department, String position) {
        return employees.stream()
                .filter(emp -> (name == null || name.isEmpty() || emp.getName().toLowerCase().contains(name.toLowerCase())) &&
                              (department == null || department.isEmpty() || emp.getDepartment().toLowerCase().contains(department.toLowerCase())) &&
                              (position == null || position.isEmpty() || emp.getPosition().toLowerCase().contains(position.toLowerCase())))
                .collect(Collectors.toList());
    }

    // 部门相关方法
    public static List<Department> getAllDepartments() {
        return new ArrayList<>(departments);
    }

    public static void addDepartment(Department department) {
        departments.add(department);
    }

    public static void updateDepartment(Department department) {
        for (int i = 0; i < departments.size(); i++) {
            if (departments.get(i).getDeptId().equals(department.getDeptId())) {
                departments.set(i, department);
                break;
            }
        }
    }

    public static void deleteDepartment(String deptId) {
        departments.removeIf(dept -> dept.getDeptId().equals(deptId));
    }

    public static Department getDepartmentById(String deptId) {
        return departments.stream()
                .filter(dept -> dept.getDeptId().equals(deptId))
                .findFirst()
                .orElse(null);
    }
}