import entity.Student;

import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.List;

public class CheckOutPanel extends JPanel {
    private JComboBox<String> studentComboBox;
    
    public CheckOutPanel() {
        initializeComponents();
    }
    
    private void initializeComponents() {
        setLayout(new BorderLayout());
        
        // 创建表单面板
        JPanel formPanel = new JPanel(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(10, 10, 10, 10);
        
        // 学生选择
        gbc.gridx = 0; gbc.gridy = 0;
        formPanel.add(new JLabel("选择要退宿的学生:"), gbc);
        
        studentComboBox = new JComboBox<>();
        updateStudentList();
        gbc.gridx = 1;
        formPanel.add(studentComboBox, gbc);
        
        // 按钮面板
        JPanel buttonPanel = new JPanel();
        JButton checkOutButton = new JButton("办理退宿");
        JButton refreshButton = new JButton("刷新");
        
        checkOutButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                checkOutStudent();
            }
        });
        
        refreshButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                updateStudentList();
            }
        });
        
        buttonPanel.add(checkOutButton);
        buttonPanel.add(refreshButton);
        
        add(formPanel, BorderLayout.CENTER);
        add(buttonPanel, BorderLayout.SOUTH);
    }
    
    private void updateStudentList() {
        studentComboBox.removeAllItems();
        List<Student> students = DataManager.getInstance().getStudents();
        for (Student student : students) {
            // 只显示已入住的学生
            if (!student.getDormitoryNumber().isEmpty()) {
                studentComboBox.addItem(student.getStudentId() + " - " + student.getName() + 
                                      " (宿舍: " + student.getDormitoryNumber() + 
                                      ", 床位: " + student.getBedNumber() + ")");
            }
        }
    }
    
    private void checkOutStudent() {
        if (studentComboBox.getItemCount() == 0) {
            JOptionPane.showMessageDialog(this, "没有已入住的学生！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }
        
        String selectedStudentInfo = (String) studentComboBox.getSelectedItem();
        if (selectedStudentInfo == null) {
            JOptionPane.showMessageDialog(this, "请选择要退宿的学生！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }
        
        // 提取学号
        String studentId = selectedStudentInfo.split(" - ")[0];
        
        int result = JOptionPane.showConfirmDialog(this, 
            "确定要为学生 " + studentId + " 办理退宿吗？", 
            "确认退宿", 
            JOptionPane.YES_NO_OPTION);
        
        if (result == JOptionPane.YES_OPTION) {
            boolean success = DataManager.getInstance().checkOutStudent(studentId);
            if (success) {
                JOptionPane.showMessageDialog(this, "退宿办理成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
                updateStudentList();
            } else {
                JOptionPane.showMessageDialog(this, "退宿办理失败！", "错误", JOptionPane.ERROR_MESSAGE);
            }
        }
    }
}