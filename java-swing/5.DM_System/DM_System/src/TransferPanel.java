import entity.Room;
import entity.Student;

import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.List;

public class TransferPanel extends JPanel {
    private JComboBox<String> studentComboBox;
    private JComboBox<String> newRoomComboBox;
    private JTextArea applicationReasonArea;
    
    public TransferPanel() {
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
        gbc.gridx = 1; gbc.gridwidth = 2;
        formPanel.add(studentComboBox, gbc);
        
        gbc.gridwidth = 1;
        
        // 新房间选择
        gbc.gridx = 3; gbc.gridy = 0;
        formPanel.add(new JLabel("选择新房间:"), gbc);
        
        newRoomComboBox = new JComboBox<>();
        updateRoomList();
        gbc.gridx = 4; gbc.gridwidth = 2;
        formPanel.add(newRoomComboBox, gbc);
        
        gbc.gridwidth = 1;
        
        // 申请原因
        gbc.gridx = 0; gbc.gridy = 1;
        formPanel.add(new JLabel("申请原因:"), gbc);
        
        applicationReasonArea = new JTextArea(3, 20);
        JScrollPane scrollPane = new JScrollPane(applicationReasonArea);
        gbc.gridx = 1; gbc.gridwidth = 5; gbc.fill = GridBagConstraints.HORIZONTAL;
        formPanel.add(scrollPane, gbc);
        
        gbc.fill = GridBagConstraints.NONE;
        gbc.gridwidth = 1;
        
        // 按钮面板
        JPanel buttonPanel = new JPanel();
        JButton approveButton = new JButton("批准调宿");
        JButton rejectButton = new JButton("拒绝调宿");
        JButton refreshButton = new JButton("刷新");
        
        approveButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                approveTransfer();
            }
        });
        
        rejectButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                rejectTransfer();
            }
        });
        
        refreshButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                updateStudentList();
                updateRoomList();
            }
        });
        
        buttonPanel.add(approveButton);
        buttonPanel.add(rejectButton);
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
                                      " (当前宿舍: " + student.getDormitoryNumber() + 
                                      ", 床位: " + student.getBedNumber() + ")");
            }
        }
    }
    
    private void updateRoomList() {
        newRoomComboBox.removeAllItems();
        List<Room> availableRooms = DataManager.getInstance().getAvailableRooms();
        for (Room room : availableRooms) {
            newRoomComboBox.addItem(room.getRoomNumber() + " (剩余床位: " + (room.getBedCount() - room.getOccupants().size()) + ")");
        }
    }
    
    private void approveTransfer() {
        if (studentComboBox.getItemCount() == 0) {
            JOptionPane.showMessageDialog(this, "没有可调宿的学生！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }
        
        if (newRoomComboBox.getItemCount() == 0) {
            JOptionPane.showMessageDialog(this, "没有可用的房间！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }
        
        String selectedStudentInfo = (String) studentComboBox.getSelectedItem();
        String selectedRoomInfo = (String) newRoomComboBox.getSelectedItem();
        
        if (selectedStudentInfo == null || selectedRoomInfo == null) {
            JOptionPane.showMessageDialog(this, "请选择学生和房间！", "错误", JOptionPane.ERROR_MESSAGE);
            return;
        }
        
        // 提取学号和房间号
        String studentId = selectedStudentInfo.split(" - ")[0];
        String newRoomNumber = selectedRoomInfo.split(" ")[0]; // 房间号在第一个空格前
        
        // 先办理退宿
        boolean checkOutSuccess = DataManager.getInstance().checkOutStudent(studentId);
        if (!checkOutSuccess) {
            JOptionPane.showMessageDialog(this, "原宿舍退宿失败！", "错误", JOptionPane.ERROR_MESSAGE);
            return;
        }
        
        // 再办理入住
        boolean checkInSuccess = DataManager.getInstance().assignRoomToStudent(studentId, newRoomNumber);
        if (checkInSuccess) {
            // 更新入住日期为当前日期
            Student student = DataManager.getInstance().findStudent(studentId);
            if (student != null) {
                student.setCheckInDate(java.time.LocalDate.now().toString());
            }
            
            JOptionPane.showMessageDialog(this, "调宿批准成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
            updateStudentList();
            updateRoomList();
            applicationReasonArea.setText("");
        } else {
            // 如果入住失败，需要将学生恢复到原宿舍（这里简化处理）
            JOptionPane.showMessageDialog(this, "新宿舍入住失败！", "错误", JOptionPane.ERROR_MESSAGE);
        }
    }
    
    private void rejectTransfer() {
        JOptionPane.showMessageDialog(this, "调宿申请已拒绝！", "提示", JOptionPane.INFORMATION_MESSAGE);
        applicationReasonArea.setText("");
    }
}