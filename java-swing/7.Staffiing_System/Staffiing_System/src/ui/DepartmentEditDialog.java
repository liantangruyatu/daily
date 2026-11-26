package ui;

import model.Department;
import data.EmployeeData;

import javax.swing.*;
import java.awt.*;

public class DepartmentEditDialog extends JDialog {
    private JTextField deptIdField;
    private JTextField deptNameField;
    private JComboBox<String> parentDeptComboBox;
    private JTextArea descriptionArea;
    
    private Department department;
    private boolean confirmed = false;

    public DepartmentEditDialog(Frame parent, Department department) {
        super(parent, "编辑部门信息", true);
        this.department = department;
        initializeComponents();
        layoutComponents();
        setupEventHandlers();
        loadData();
        
        setDefaultCloseOperation(DISPOSE_ON_CLOSE);
        setSize(400, 300);
        setLocationRelativeTo(parent);
        setResizable(false);
    }

    private void initializeComponents() {
        deptIdField = new JTextField(15);
        deptNameField = new JTextField(15);
        parentDeptComboBox = new JComboBox<>();
        parentDeptComboBox.addItem("无（顶级部门）");
        // 添加现有的上级部门选项
        for (String dept : new String[]{"技术部", "人力资源部", "销售部", "财务部"}) {
            parentDeptComboBox.addItem(dept);
        }
        descriptionArea = new JTextArea(3, 20);
        descriptionArea.setLineWrap(true);
        descriptionArea.setWrapStyleWord(true);
    }

    private void layoutComponents() {
        setLayout(new BorderLayout());
        
        // 创建输入面板
        JPanel inputPanel = new JPanel(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);
        
        // 部门编号
        gbc.gridx = 0; gbc.gridy = 0; gbc.anchor = GridBagConstraints.WEST;
        inputPanel.add(new JLabel("部门编号:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        inputPanel.add(deptIdField, gbc);
        
        // 部门名称
        gbc.gridx = 0; gbc.gridy = 1; gbc.fill = GridBagConstraints.NONE; gbc.anchor = GridBagConstraints.WEST;
        inputPanel.add(new JLabel("部门名称:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        inputPanel.add(deptNameField, gbc);
        
        // 上级部门
        gbc.gridx = 0; gbc.gridy = 2; gbc.fill = GridBagConstraints.NONE; gbc.anchor = GridBagConstraints.WEST;
        inputPanel.add(new JLabel("上级部门:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        inputPanel.add(parentDeptComboBox, gbc);
        
        // 描述
        gbc.gridx = 0; gbc.gridy = 3; gbc.fill = GridBagConstraints.NONE; gbc.anchor = GridBagConstraints.NORTHWEST;
        inputPanel.add(new JLabel("部门描述:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.BOTH;
        JScrollPane scrollPane = new JScrollPane(descriptionArea);
        inputPanel.add(scrollPane, gbc);
        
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
        if (department != null) {
            deptIdField.setText(department.getDeptId());
            deptIdField.setEditable(false); // 已存在的部门编号不可编辑
            deptNameField.setText(department.getDeptName());
            
            // 设置上级部门
            if (department.getParentDeptId() == null || department.getParentDeptId().isEmpty()) {
                parentDeptComboBox.setSelectedItem("无（顶级部门）");
            } else {
                // 这里需要根据实际的部门数据来设置
                parentDeptComboBox.setSelectedItem(department.getDeptName()); // 简化处理
            }
            
            descriptionArea.setText(department.getDescription());
        } else {
            deptIdField.setEditable(true);
        }
    }

    private void okButtonClicked() {
        if (validateInput()) {
            if (department == null) {
                department = new Department();
            }
            
            department.setDeptId(deptIdField.getText().trim());
            department.setDeptName(deptNameField.getText().trim());
            
            String selectedParent = (String) parentDeptComboBox.getSelectedItem();
            if ("无（顶级部门）".equals(selectedParent)) {
                department.setParentDeptId(null);
            } else {
                // 实际应用中需要存储部门ID而不是名称
                department.setParentDeptId(selectedParent); // 简化处理
            }
            
            department.setDescription(descriptionArea.getText().trim());
            
            confirmed = true;
            dispose();
        }
    }

    private void cancelButtonClicked() {
        confirmed = false;
        dispose();
    }

    private boolean validateInput() {
        if (deptIdField.getText().trim().isEmpty()) {
            JOptionPane.showMessageDialog(this, "请输入部门编号", "错误", JOptionPane.ERROR_MESSAGE);
            return false;
        }
        
        if (deptNameField.getText().trim().isEmpty()) {
            JOptionPane.showMessageDialog(this, "请输入部门名称", "错误", JOptionPane.ERROR_MESSAGE);
            return false;
        }
        
        return true;
    }

    public boolean isConfirmed() {
        return confirmed;
    }

    public Department getDepartment() {
        return department;
    }
}