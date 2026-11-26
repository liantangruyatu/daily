import entity.Room;
import entity.Student;

import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.List;

public class CheckInPanel extends JPanel {
    private JComboBox<String> studentComboBox;
    private JComboBox<String> roomComboBox;
    private JTextField checkInDateField;
    
    public CheckInPanel() {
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
        formPanel.add(new JLabel("选择学生:"), gbc);
        
        studentComboBox = new JComboBox<>();
        updateStudentList();
        gbc.gridx = 1;
        formPanel.add(studentComboBox, gbc);
        
        // 房间选择
        gbc.gridx = 2; gbc.gridy = 0;
        formPanel.add(new JLabel("选择房间:"), gbc);
        
        roomComboBox = new JComboBox<>();
        updateRoomList();
        gbc.gridx = 3;
        formPanel.add(roomComboBox, gbc);
        
        // 入住日期
        gbc.gridx = 4; gbc.gridy = 0;
        formPanel.add(new JLabel("入住日期(YYYY-MM-DD):"), gbc);
        
        checkInDateField = new JTextField(10);
        gbc.gridx = 5;
        formPanel.add(checkInDateField, gbc);
        
        // 按钮面板
        JPanel buttonPanel = new JPanel();
        JButton assignButton = new JButton("分配宿舍");
        JButton refreshButton = new JButton("刷新");
        
        assignButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                assignRoom();
            }
        });
        
        refreshButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                updateStudentList();
                updateRoomList();
            }
        });
        
        buttonPanel.add(assignButton);
        buttonPanel.add(refreshButton);
        
        add(formPanel, BorderLayout.CENTER);
        add(buttonPanel, BorderLayout.SOUTH);
    }
    
    private void updateStudentList() {
        studentComboBox.removeAllItems();
        List<Student> students = DataManager.getInstance().getStudents();
        for (Student student : students) {
            // 只显示未入住的学生
            if (student.getDormitoryNumber().isEmpty()) {
                studentComboBox.addItem(student.getStudentId() + " - " + student.getName());
            }
        }
    }
    
    private void updateRoomList() {
        roomComboBox.removeAllItems();
        List<Room> availableRooms = DataManager.getInstance().getAvailableRooms();
        for (Room room : availableRooms) {
            roomComboBox.addItem(room.getRoomNumber() + " (剩余床位: " + (room.getBedCount() - room.getOccupants().size()) + ")");
        }
    }
    
    private void assignRoom() {
        if (studentComboBox.getItemCount() == 0) {
            JOptionPane.showMessageDialog(this, "没有可分配的学生！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }
        
        if (roomComboBox.getItemCount() == 0) {
            JOptionPane.showMessageDialog(this, "没有可用的房间！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }
        
        String selectedStudentInfo = (String) studentComboBox.getSelectedItem();
        String selectedRoomInfo = (String) roomComboBox.getSelectedItem();
        String checkInDate = checkInDateField.getText().trim();
        
        if (selectedStudentInfo == null || selectedRoomInfo == null || checkInDate.isEmpty()) {
            JOptionPane.showMessageDialog(this, "请填写所有字段！", "错误", JOptionPane.ERROR_MESSAGE);
            return;
        }
        
        // 提取学号和房间号
        String studentId = selectedStudentInfo.split(" - ")[0];
        String roomNumber = selectedRoomInfo.split(" ")[0]; // 房间号在第一个空格前
        
        boolean success = DataManager.getInstance().assignRoomToStudent(studentId, roomNumber);
        if (success) {
            // 更新入住日期
            Student student = DataManager.getInstance().findStudent(studentId);
            if (student != null) {
                student.setCheckInDate(checkInDate);
            }
            
            JOptionPane.showMessageDialog(this, "宿舍分配成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
            updateStudentList();
            updateRoomList();
            checkInDateField.setText("");
        } else {
            JOptionPane.showMessageDialog(this, "宿舍分配失败！", "错误", JOptionPane.ERROR_MESSAGE);
        }
    }
}