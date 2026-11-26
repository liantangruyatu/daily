package ui;

import model.Employee;
import javax.swing.table.AbstractTableModel;
import java.time.format.DateTimeFormatter;
import java.util.List;

public class EmployeeTableModel extends AbstractTableModel {
    private List<Employee> employees;
    private String[] columnNames = {"工号", "姓名", "性别", "部门", "职位", "入职日期", "薪资"};

    public EmployeeTableModel(List<Employee> employees) {
        this.employees = employees;
    }

    @Override
    public int getRowCount() {
        return employees.size();
    }

    @Override
    public int getColumnCount() {
        return columnNames.length;
    }

    @Override
    public String getColumnName(int column) {
        return columnNames[column];
    }

    @Override
    public Object getValueAt(int rowIndex, int columnIndex) {
        Employee employee = employees.get(rowIndex);
        switch (columnIndex) {
            case 0: return employee.getEmployeeId();
            case 1: return employee.getName();
            case 2: return employee.getGender();
            case 3: return employee.getDepartment();
            case 4: return employee.getPosition();
            case 5: return employee.getHireDate().format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
            case 6: return employee.getSalary();
            default: return null;
        }
    }

    public Employee getEmployeeAt(int rowIndex) {
        return employees.get(rowIndex);
    }

    public void setData(List<Employee> employees) {
        this.employees = employees;
        fireTableDataChanged();
    }

    public void addEmployee(Employee employee) {
        employees.add(employee);
        fireTableRowsInserted(employees.size() - 1, employees.size() - 1);
    }

    public void updateEmployee(int rowIndex, Employee employee) {
        employees.set(rowIndex, employee);
        fireTableRowsUpdated(rowIndex, rowIndex);
    }

    public void removeEmployee(int rowIndex) {
        employees.remove(rowIndex);
        fireTableRowsDeleted(rowIndex, rowIndex);
    }
}