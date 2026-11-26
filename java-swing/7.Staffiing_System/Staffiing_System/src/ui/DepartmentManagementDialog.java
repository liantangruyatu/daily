package ui;

import model.Department;
import data.EmployeeData;

import javax.swing.*;
import java.awt.*;

public class DepartmentManagementDialog extends JDialog {
    private JList<Department> departmentList;
    private DefaultListModel<Department> listModel;
    private JButton addButton;
    private JButton editButton;
    private JButton deleteButton;
    private JButton closeButton;

    public DepartmentManagementDialog(Frame parent) {
        super(parent, "部门管理", true);
        initializeComponents();
        layoutComponents();
        setupEventHandlers();
        loadData();
        
        setDefaultCloseOperation(DISPOSE_ON_CLOSE);
        setSize(500, 400);
        setLocationRelativeTo(parent);
        setResizable(true);
    }

    private void initializeComponents() {
        listModel = new DefaultListModel<>();
        departmentList = new JList<>(listModel);
        departmentList.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);
        
        addButton = new JButton("新增");
        editButton = new JButton("编辑");
        deleteButton = new JButton("删除");
        closeButton = new JButton("关闭");
    }

    private void layoutComponents() {
        setLayout(new BorderLayout());
        
        // 创建列表面板
        JScrollPane scrollPane = new JScrollPane(departmentList);
        add(scrollPane, BorderLayout.CENTER);
        
        // 创建按钮面板
        JPanel buttonPanel = new JPanel(new GridLayout(4, 1, 5, 5));
        buttonPanel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
        
        addButton.setPreferredSize(new Dimension(100, 30));
        editButton.setPreferredSize(new Dimension(100, 30));
        deleteButton.setPreferredSize(new Dimension(100, 30));
        closeButton.setPreferredSize(new Dimension(100, 30));
        
        buttonPanel.add(addButton);
        buttonPanel.add(editButton);
        buttonPanel.add(deleteButton);
        buttonPanel.add(closeButton);
        
        add(buttonPanel, BorderLayout.EAST);
    }

    private void setupEventHandlers() {
        addButton.addActionListener(e -> addDepartment());
        editButton.addActionListener(e -> editDepartment());
        deleteButton.addActionListener(e -> deleteDepartment());
        closeButton.addActionListener(e -> dispose());
        
        // 启用/禁用按钮根据选择状态
        departmentList.addListSelectionListener(e -> {
            boolean selected = departmentList.getSelectedIndex() >= 0;
            editButton.setEnabled(selected);
            deleteButton.setEnabled(selected);
        });
    }

    private void loadData() {
        listModel.clear();
        for (Department dept : EmployeeData.getAllDepartments()) {
            listModel.addElement(dept);
        }
    }

    private void addDepartment() {
        DepartmentEditDialog dialog = new DepartmentEditDialog((Frame) getParent(), null);
        dialog.setVisible(true);
        
        if (dialog.isConfirmed()) {
            Department newDept = dialog.getDepartment();
            EmployeeData.addDepartment(newDept);
            listModel.addElement(newDept);
            JOptionPane.showMessageDialog(this, "部门添加成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        }
    }

    private void editDepartment() {
        int selectedIndex = departmentList.getSelectedIndex();
        if (selectedIndex < 0) {
            JOptionPane.showMessageDialog(this, "请选择要编辑的部门", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }
        
        Department selectedDept = listModel.getElementAt(selectedIndex);
        DepartmentEditDialog dialog = new DepartmentEditDialog((Frame) getParent(), selectedDept);
        dialog.setVisible(true);
        
        if (dialog.isConfirmed()) {
            Department updatedDept = dialog.getDepartment();
            EmployeeData.updateDepartment(updatedDept);
            
            // 更新列表显示
            listModel.set(selectedIndex, updatedDept);
            JOptionPane.showMessageDialog(this, "部门信息更新成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        }
    }

    private void deleteDepartment() {
        int selectedIndex = departmentList.getSelectedIndex();
        if (selectedIndex < 0) {
            JOptionPane.showMessageDialog(this, "请选择要删除的部门", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }
        
        Department deptToDelete = listModel.getElementAt(selectedIndex);
        
        int result = JOptionPane.showConfirmDialog(
            this,
            "确定要删除部门 " + deptToDelete.getDeptName() + " 吗？\n注意：删除部门将影响相关员工信息！",
            "确认删除",
            JOptionPane.YES_NO_OPTION,
            JOptionPane.QUESTION_MESSAGE
        );
        
        if (result == JOptionPane.YES_OPTION) {
            EmployeeData.deleteDepartment(deptToDelete.getDeptId());
            listModel.remove(selectedIndex);
            JOptionPane.showMessageDialog(this, "部门删除成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        }
    }
}