package ui;

import model.Employee;
import data.EmployeeData;

import javax.swing.*;
import java.awt.*;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

public class EmployeeEditDialog extends JDialog {
    private JTextField employeeIdField;
    private JTextField nameField;
    private JComboBox<String> genderComboBox;
    private JComboBox<String> departmentComboBox;
    private JTextField positionField;
    private JTextField hireDateField;
    private JTextField salaryField;
    
    private Employee employee;
    private boolean confirmed = false;

    public EmployeeEditDialog(Frame parent, Employee employee) {
        super(parent, "编辑员工信息", true);
        this.employee = employee;
        initializeComponents();
        layoutComponents();
        setupEventHandlers();
        loadData();
        
        setDefaultCloseOperation(DISPOSE_ON_CLOSE);
        setSize(400, 350);
        setLocationRelativeTo(parent);
        setResizable(false);
    }

    private void initializeComponents() {
        employeeIdField = new JTextField(15);
        nameField = new JTextField(15);
        genderComboBox = new JComboBox<>(new String[]{"男", "女"});
        departmentComboBox = new JComboBox<>();
        
        // 填充部门下拉框
        for (String dept : new String[]{"技术部", "人力资源部", "销售部", "财务部"}) {
            departmentComboBox.addItem(dept);
        }
        
        positionField = new JTextField(15);
        hireDateField = new JTextField(15);
        salaryField = new JTextField(15);
    }

    private void layoutComponents() {
        setLayout(new BorderLayout());
        
        // 创建输入面板
        JPanel inputPanel = new JPanel(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);
        
        // 工号
        gbc.gridx = 0; gbc.gridy = 0; gbc.anchor = GridBagConstraints.WEST;
        inputPanel.add(new JLabel("工号:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        inputPanel.add(employeeIdField, gbc);
        
        // 姓名
        gbc.gridx = 0; gbc.gridy = 1; gbc.fill = GridBagConstraints.NONE; gbc.anchor = GridBagConstraints.WEST;
        inputPanel.add(new JLabel("姓名:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        inputPanel.add(nameField, gbc);
        
        // 性别
        gbc.gridx = 0; gbc.gridy = 2; gbc.fill = GridBagConstraints.NONE; gbc.anchor = GridBagConstraints.WEST;
        inputPanel.add(new JLabel("性别:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        inputPanel.add(genderComboBox, gbc);
        
        // 部门
        gbc.gridx = 0; gbc.gridy = 3; gbc.fill = GridBagConstraints.NONE; gbc.anchor = GridBagConstraints.WEST;
        inputPanel.add(new JLabel("部门:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        inputPanel.add(departmentComboBox, gbc);
        
        // 职位
        gbc.gridx = 0; gbc.gridy = 4; gbc.fill = GridBagConstraints.NONE; gbc.anchor = GridBagConstraints.WEST;
        inputPanel.add(new JLabel("职位:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        inputPanel.add(positionField, gbc);
        
        // 入职日期
        gbc.gridx = 0; gbc.gridy = 5; gbc.fill = GridBagConstraints.NONE; gbc.anchor = GridBagConstraints.WEST;
        inputPanel.add(new JLabel("入职日期(yyyy-MM-dd):"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        inputPanel.add(hireDateField, gbc);
        
        // 薪资
        gbc.gridx = 0; gbc.gridy = 6; gbc.fill = GridBagConstraints.NONE; gbc.anchor = GridBagConstraints.WEST;
        inputPanel.add(new JLabel("薪资:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        inputPanel.add(salaryField, gbc);
        
        // 按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton okButton = new JButton("确定");
        JButton cancelButton = new JButton("取消");
        
        okButton.addActionListener(e -> okButtonClicked());
        cancelButton.addActionListener(e -> cancelButtonClicked());
        
        buttonPanel.add(okButton);
        buttonPanel.add(cancelButton);
        
        add(inputPanel, BorderLayout.CENTER);
        add(buttonPanel, BorderLayout.SOUTH);
    }

    private void setupEventHandlers() {
        // 可以在这里添加额外的事件处理器
    }

    private void loadData() {
        if (employee != null) {
            employeeIdField.setText(employee.getEmployeeId());
            employeeIdField.setEditable(false); // 已存在的员工工号不可编辑
            nameField.setText(employee.getName());
            genderComboBox.setSelectedItem(employee.getGender());
            departmentComboBox.setSelectedItem(employee.getDepartment());
            positionField.setText(employee.getPosition());
            hireDateField.setText(employee.getHireDate().format(DateTimeFormatter.ofPattern("yyyy-MM-dd")));
            salaryField.setText(String.valueOf(employee.getSalary()));
        } else {
            employeeIdField.setEditable(true);
        }
    }

    private void okButtonClicked() {
        if (validateInput()) {
            if (employee == null) {
                employee = new Employee();
            }
            
            employee.setEmployeeId(employeeIdField.getText().trim());
            employee.setName(nameField.getText().trim());
            employee.setGender((String) genderComboBox.getSelectedItem());
            employee.setDepartment((String) departmentComboBox.getSelectedItem());
            employee.setPosition(positionField.getText().trim());
            
            try {
                LocalDate hireDate = LocalDate.parse(hireDateField.getText().trim(), 
                    DateTimeFormatter.ofPattern("yyyy-MM-dd"));
                employee.setHireDate(hireDate);
            } catch (DateTimeParseException e) {
                JOptionPane.showMessageDialog(this, "日期格式不正确，请使用yyyy-MM-dd格式", "错误", JOptionPane.ERROR_MESSAGE);
                return;
            }
            
            try {
                employee.setSalary(Double.parseDouble(salaryField.getText().trim()));
            } catch (NumberFormatException e) {
                JOptionPane.showMessageDialog(this, "薪资必须是数字", "错误", JOptionPane.ERROR_MESSAGE);
                return;
            }
            
            confirmed = true;
            dispose();
        }
    }

    private void cancelButtonClicked() {
        confirmed = false;
        dispose();
    }

    private boolean validateInput() {
        if (employeeIdField.getText().trim().isEmpty()) {
            JOptionPane.showMessageDialog(this, "请输入工号", "错误", JOptionPane.ERROR_MESSAGE);
            return false;
        }
        
        if (nameField.getText().trim().isEmpty()) {
            JOptionPane.showMessageDialog(this, "请输入姓名", "错误", JOptionPane.ERROR_MESSAGE);
            return false;
        }
        
        if (positionField.getText().trim().isEmpty()) {
            JOptionPane.showMessageDialog(this, "请输入职位", "错误", JOptionPane.ERROR_MESSAGE);
            return false;
        }
        
        if (hireDateField.getText().trim().isEmpty()) {
            JOptionPane.showMessageDialog(this, "请输入入职日期", "错误", JOptionPane.ERROR_MESSAGE);
            return false;
        }
        
        if (salaryField.getText().trim().isEmpty()) {
            JOptionPane.showMessageDialog(this, "请输入薪资", "错误", JOptionPane.ERROR_MESSAGE);
            return false;
        }
        
        try {
            Double.parseDouble(salaryField.getText().trim());
        } catch (NumberFormatException e) {
            JOptionPane.showMessageDialog(this, "薪资必须是数字", "错误", JOptionPane.ERROR_MESSAGE);
            return false;
        }
        
        return true;
    }

    public boolean isConfirmed() {
        return confirmed;
    }

    public Employee getEmployee() {
        return employee;
    }
}