package ui;

import model.Employee;
import data.EmployeeData;

import javax.swing.*;
import javax.swing.table.TableRowSorter;
import java.awt.*;
import java.time.LocalDate;
import java.util.List;

public class MainFrame extends JFrame {
    private JTable employeeTable;
    private EmployeeTableModel tableModel;
    private TableRowSorter<EmployeeTableModel> sorter;
    
    private JTextField searchNameField;
    private JComboBox<String> searchDepartmentComboBox;
    private JTextField searchPositionField;
    
    public MainFrame() {
        initializeComponents();
        layoutComponents();
        setupEventHandlers();
        loadData();
        
        setTitle("员工信息管理系统");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(1000, 700);
        setLocationRelativeTo(null);
        setResizable(true);
    }

    private void initializeComponents() {
        // 初始化表格模型和表格
        List<Employee> employees = EmployeeData.getAllEmployees();
        tableModel = new EmployeeTableModel(employees);
        employeeTable = new JTable(tableModel);
        
        // 设置表格列宽
        employeeTable.getColumnModel().getColumn(0).setPreferredWidth(80);  // 工号
        employeeTable.getColumnModel().getColumn(1).setPreferredWidth(100); // 姓名
        employeeTable.getColumnModel().getColumn(2).setPreferredWidth(50);  // 性别
        employeeTable.getColumnModel().getColumn(3).setPreferredWidth(100); // 部门
        employeeTable.getColumnModel().getColumn(4).setPreferredWidth(120); // 职位
        employeeTable.getColumnModel().getColumn(5).setPreferredWidth(100); // 入职日期
        employeeTable.getColumnModel().getColumn(6).setPreferredWidth(80);  // 薪资
        
        // 设置行高
        employeeTable.setRowHeight(25);
        
        // 创建排序器
        sorter = new TableRowSorter<>(tableModel);
        employeeTable.setRowSorter(sorter);
        
        // 初始化搜索组件
        searchNameField = new JTextField(10);
        searchDepartmentComboBox = new JComboBox<>();
        searchDepartmentComboBox.addItem("全部");
        for (String dept : new String[]{"技术部", "人力资源部", "销售部", "财务部"}) {
            searchDepartmentComboBox.addItem(dept);
        }
        searchPositionField = new JTextField(10);
    }

    private void layoutComponents() {
        setLayout(new BorderLayout());
        
        // 创建菜单栏
        JMenuBar menuBar = new JMenuBar();
        JMenu employeeMenu = new JMenu("员工管理");
        JMenu departmentMenu = new JMenu("部门管理");
        JMenu reportMenu = new JMenu("统计报表");
        
        JMenuItem addEmployeeItem = new JMenuItem("新增员工");
        JMenuItem editEmployeeItem = new JMenuItem("编辑员工");
        JMenuItem deleteEmployeeItem = new JMenuItem("删除员工");
        JMenuItem refreshItem = new JMenuItem("刷新数据");
        
        addEmployeeItem.addActionListener(e -> addEmployee());
        editEmployeeItem.addActionListener(e -> editEmployee());
        deleteEmployeeItem.addActionListener(e -> deleteEmployee());
        refreshItem.addActionListener(e -> loadData());
        
        employeeMenu.add(addEmployeeItem);
        employeeMenu.add(editEmployeeItem);
        employeeMenu.add(deleteEmployeeItem);
        employeeMenu.addSeparator();
        employeeMenu.add(refreshItem);
        
        JMenuItem departmentManageItem = new JMenuItem("部门管理");
        departmentManageItem.addActionListener(e -> showDepartmentManagement());
        departmentMenu.add(departmentManageItem);
        
        JMenuItem reportItem = new JMenuItem("员工统计");
        reportItem.addActionListener(e -> showReport());
        reportMenu.add(reportItem);
        
        menuBar.add(employeeMenu);
        menuBar.add(departmentMenu);
        menuBar.add(reportMenu);
        
        setJMenuBar(menuBar);
        
        // 创建搜索面板
        JPanel searchPanel = new JPanel(new FlowLayout(FlowLayout.LEFT));
        searchPanel.add(new JLabel("姓名:"));
        searchPanel.add(searchNameField);
        searchPanel.add(new JLabel("部门:"));
        searchPanel.add(searchDepartmentComboBox);
        searchPanel.add(new JLabel("职位:"));
        searchPanel.add(searchPositionField);
        
        JButton searchButton = new JButton("搜索");
        JButton resetButton = new JButton("重置");
        searchButton.addActionListener(e -> performSearch());
        resetButton.addActionListener(e -> resetSearch());
        
        searchPanel.add(searchButton);
        searchPanel.add(resetButton);
        
        // 创建按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton addBtn = new JButton("新增");
        JButton editBtn = new JButton("编辑");
        JButton deleteBtn = new JButton("删除");
        JButton refreshBtn = new JButton("刷新");
        
        addBtn.addActionListener(e -> addEmployee());
        editBtn.addActionListener(e -> editEmployee());
        deleteBtn.addActionListener(e -> deleteEmployee());
        refreshBtn.addActionListener(e -> loadData());
        
        buttonPanel.add(addBtn);
        buttonPanel.add(editBtn);
        buttonPanel.add(deleteBtn);
        buttonPanel.add(refreshBtn);
        
        // 创建表格滚动面板
        JScrollPane scrollPane = new JScrollPane(employeeTable);
        
        // 将组件添加到主框架
        add(searchPanel, BorderLayout.NORTH);
        add(scrollPane, BorderLayout.CENTER);
        add(buttonPanel, BorderLayout.SOUTH);
    }

    private void setupEventHandlers() {
        // 添加回车键搜索功能
        searchNameField.addActionListener(e -> performSearch());
        searchPositionField.addActionListener(e -> performSearch());
        
        // 表格双击编辑功能
        employeeTable.addMouseListener(new java.awt.event.MouseAdapter() {
            public void mouseClicked(java.awt.event.MouseEvent evt) {
                if (evt.getClickCount() == 2) { // 双击
                    editEmployee();
                }
            }
        });
    }

    private void loadData() {
        List<Employee> employees = EmployeeData.getAllEmployees();
        tableModel.setData(employees);
    }

    private void performSearch() {
        String name = searchNameField.getText().trim();
        String department = searchDepartmentComboBox.getSelectedItem().toString();
        if ("全部".equals(department)) {
            department = "";
        }
        String position = searchPositionField.getText().trim();
        
        List<Employee> results = EmployeeData.searchEmployees(name, department, position);
        tableModel.setData(results);
    }

    private void resetSearch() {
        searchNameField.setText("");
        searchDepartmentComboBox.setSelectedIndex(0);
        searchPositionField.setText("");
        loadData();
    }

    private void addEmployee() {
        EmployeeEditDialog dialog = new EmployeeEditDialog(this, null);
        dialog.setVisible(true);
        
        if (dialog.isConfirmed()) {
            Employee newEmployee = dialog.getEmployee();
            EmployeeData.addEmployee(newEmployee);
            tableModel.addEmployee(newEmployee);
            JOptionPane.showMessageDialog(this, "员工添加成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        }
    }

    private void editEmployee() {
        int selectedRow = employeeTable.getSelectedRow();
        if (selectedRow < 0) {
            JOptionPane.showMessageDialog(this, "请选择要编辑的员工", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }
        
        // 获取原始行索引（考虑排序后的情况）
        int modelRow = employeeTable.convertRowIndexToModel(selectedRow);
        Employee originalEmployee = tableModel.getEmployeeAt(modelRow);
        
        EmployeeEditDialog dialog = new EmployeeEditDialog(this, originalEmployee);
        dialog.setVisible(true);
        
        if (dialog.isConfirmed()) {
            Employee updatedEmployee = dialog.getEmployee();
            EmployeeData.updateEmployee(updatedEmployee);
            
            // 更新表格显示
            tableModel.updateEmployee(modelRow, updatedEmployee);
            JOptionPane.showMessageDialog(this, "员工信息更新成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        }
    }

    private void deleteEmployee() {
        int selectedRow = employeeTable.getSelectedRow();
        if (selectedRow < 0) {
            JOptionPane.showMessageDialog(this, "请选择要删除的员工", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }
        
        int modelRow = employeeTable.convertRowIndexToModel(selectedRow);
        Employee employeeToDelete = tableModel.getEmployeeAt(modelRow);
        
        int result = JOptionPane.showConfirmDialog(
            this,
            "确定要删除员工 " + employeeToDelete.getName() + " 的信息吗？",
            "确认删除",
            JOptionPane.YES_NO_OPTION,
            JOptionPane.QUESTION_MESSAGE
        );
        
        if (result == JOptionPane.YES_OPTION) {
            EmployeeData.deleteEmployee(employeeToDelete.getEmployeeId());
            tableModel.removeEmployee(modelRow);
            JOptionPane.showMessageDialog(this, "员工信息删除成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        }
    }

    private void showDepartmentManagement() {
        DepartmentManagementDialog dialog = new DepartmentManagementDialog(this);
        dialog.setVisible(true);
    }

    private void showReport() {
        // 简单的统计信息
        List<Employee> allEmployees = EmployeeData.getAllEmployees();
        StringBuilder report = new StringBuilder();
        report.append("员工统计报表\n\n");
        report.append("总员工数: ").append(allEmployees.size()).append("\n\n");
        
        // 按部门统计
        report.append("按部门统计:\n");
        for (String dept : new String[]{"技术部", "人力资源部", "销售部", "财务部"}) {
            long count = allEmployees.stream()
                    .filter(emp -> emp.getDepartment().equals(dept))
                    .count();
            report.append(dept).append(": ").append(count).append("人\n");
        }
        
        // 平均薪资
        double avgSalary = allEmployees.stream()
                .mapToDouble(Employee::getSalary)
                .average()
                .orElse(0.0);
        report.append("\n平均薪资: ").append(String.format("%.2f", avgSalary)).append("元");
        
        JTextArea textArea = new JTextArea(report.toString());
        textArea.setEditable(false);
        JScrollPane scrollPane = new JScrollPane(textArea);
        scrollPane.setPreferredSize(new Dimension(400, 300));
        
        JOptionPane.showMessageDialog(this, scrollPane, "统计报表", JOptionPane.INFORMATION_MESSAGE);
    }
}