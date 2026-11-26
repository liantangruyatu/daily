import entity.Student;

import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.List;

public class StudentPanel extends JPanel {
    private JTable studentTable;
    private DefaultTableModel tableModel;
    private JTextField studentIdField;
    private JTextField nameField;
    private JTextField classField;
    
    public StudentPanel() {
        initializeComponents();
        loadData();
    }
    
    private void initializeComponents() {
        setLayout(new BorderLayout());
        
        // 创建表格
        String[] columnNames = {"学号", "姓名", "班级", "入住宿舍", "床位信息", "入住日期"};
        tableModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // 表格不可编辑
            }
        };
        studentTable = new JTable(tableModel);
        JScrollPane scrollPane = new JScrollPane(studentTable);
        
        // 创建输入面板
        JPanel inputPanel = new JPanel(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);
        
        gbc.gridx = 0; gbc.gridy = 0;
        inputPanel.add(new JLabel("学号:"), gbc);
        studentIdField = new JTextField(10);
        gbc.gridx = 1;
        inputPanel.add(studentIdField, gbc);
        
        gbc.gridx = 2; gbc.gridy = 0;
        inputPanel.add(new JLabel("姓名:"), gbc);
        nameField = new JTextField(10);
        gbc.gridx = 3;
        inputPanel.add(nameField, gbc);
        
        gbc.gridx = 4; gbc.gridy = 0;
        inputPanel.add(new JLabel("班级:"), gbc);
        classField = new JTextField(10);
        gbc.gridx = 5;
        inputPanel.add(classField, gbc);
        
        // 创建按钮面板
        JPanel buttonPanel = new JPanel();
        JButton addButton = new JButton("添加");
        JButton updateButton = new JButton("修改");
        JButton deleteButton = new JButton("删除");
        JButton refreshButton = new JButton("刷新");
        
        addButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                addStudent();
            }
        });
        
        updateButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                updateStudent();
            }
        });
        
        deleteButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                deleteStudent();
            }
        });
        
        refreshButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                loadData();
            }
        });
        
        buttonPanel.add(addButton);
        buttonPanel.add(updateButton);
        buttonPanel.add(deleteButton);
        buttonPanel.add(refreshButton);
        
        // 组合面板
        JPanel formPanel = new JPanel(new BorderLayout());
        formPanel.add(inputPanel, BorderLayout.NORTH);
        formPanel.add(buttonPanel, BorderLayout.SOUTH);
        
        add(formPanel, BorderLayout.NORTH);
        add(scrollPane, BorderLayout.CENTER);
    }
    
    private void loadData() {
        // 清空表格
        tableModel.setRowCount(0);
        
        // 添加数据
        List<Student> students = DataManager.getInstance().getStudents();
        for (Student student : students) {
            Object[] row = {
                student.getStudentId(),
                student.getName(),
                student.getClassName(),
                student.getDormitoryNumber(),
                student.getBedNumber(),
                student.getCheckInDate()
            };
            tableModel.addRow(row);
        }
    }
    
    private void addStudent() {
        String studentId = studentIdField.getText().trim();
        String name = nameField.getText().trim();
        String className = classField.getText().trim();
        
        if (studentId.isEmpty() || name.isEmpty() || className.isEmpty()) {
            JOptionPane.showMessageDialog(this, "请填写所有字段！", "错误", JOptionPane.ERROR_MESSAGE);
            return;
        }
        
        Student student = new Student(studentId, name, className);
        DataManager.getInstance().addStudent(student);
        
        loadData();
        
        // 清空输入框
        studentIdField.setText("");
        nameField.setText("");
        classField.setText("");
        
        JOptionPane.showMessageDialog(this, "学生信息添加成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
    }
    
    private void updateStudent() {
        int selectedRow = studentTable.getSelectedRow();
        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, "请选择要修改的学生！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }
        
        String studentId = studentIdField.getText().trim();
        String name = nameField.getText().trim();
        String className = classField.getText().trim();
        
        if (studentId.isEmpty() || name.isEmpty() || className.isEmpty()) {
            JOptionPane.showMessageDialog(this, "请填写所有字段！", "错误", JOptionPane.ERROR_MESSAGE);
            return;
        }
        
        // 从表格中获取原学号
        String originalStudentId = (String) tableModel.getValueAt(selectedRow, 0);
        
        // 先删除再添加（实际应用中可能需要更复杂的数据更新逻辑）
        DataManager.getInstance().removeStudent(originalStudentId);
        Student student = new Student(studentId, name, className);
        // 保留原有的住宿信息
        Student originalStudent = DataManager.getInstance().findStudent(originalStudentId);
        if (originalStudent != null) {
            student.setDormitoryNumber(originalStudent.getDormitoryNumber());
            student.setBedNumber(originalStudent.getBedNumber());
            student.setCheckInDate(originalStudent.getCheckInDate());
        }
        DataManager.getInstance().addStudent(student);
        
        loadData();
        
        // 清空输入框
        studentIdField.setText("");
        nameField.setText("");
        classField.setText("");
        
        JOptionPane.showMessageDialog(this, "学生信息修改成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
    }
    
    private void deleteStudent() {
        int selectedRow = studentTable.getSelectedRow();
        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, "请选择要删除的学生！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }
        
        String studentId = (String) tableModel.getValueAt(selectedRow, 0);
        
        int result = JOptionPane.showConfirmDialog(this, 
            "确定要删除学生 " + studentId + " 吗？", 
            "确认删除", 
            JOptionPane.YES_NO_OPTION);
        
        if (result == JOptionPane.YES_OPTION) {
            DataManager.getInstance().removeStudent(studentId);
            loadData();
            JOptionPane.showMessageDialog(this, "学生信息删除成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        }
    }
}