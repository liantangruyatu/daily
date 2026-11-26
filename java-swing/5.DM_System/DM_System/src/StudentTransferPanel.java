import entity.Room;

import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.List;

public class StudentTransferPanel extends JPanel {
    private JComboBox<String> currentRoomComboBox;
    private JComboBox<String> newRoomComboBox;
    private JTextArea applicationReasonArea;
    private JTextField studentIdField;
    
    public StudentTransferPanel() {
        initializeComponents();
    }
    
    private void initializeComponents() {
        setLayout(new BorderLayout());
        
        // 创建表单面板
        JPanel formPanel = new JPanel(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(10, 10, 10, 10);
        
        // 学号输入
        gbc.gridx = 0; gbc.gridy = 0;
        formPanel.add(new JLabel("学号:"), gbc);
        
        studentIdField = new JTextField(15);
        gbc.gridx = 1;
        formPanel.add(studentIdField, gbc);
        
        // 当前房间
        gbc.gridx = 2; gbc.gridy = 0;
        formPanel.add(new JLabel("当前房间:"), gbc);
        
        currentRoomComboBox = new JComboBox<>();
        gbc.gridx = 3;
        formPanel.add(currentRoomComboBox, gbc);
        
        // 新房间选择
        gbc.gridx = 4; gbc.gridy = 0;
        formPanel.add(new JLabel("申请房间:"), gbc);
        
        newRoomComboBox = new JComboBox<>();
        updateRoomList();
        gbc.gridx = 5;
        formPanel.add(newRoomComboBox, gbc);
        
        // 申请原因
        gbc.gridx = 0; gbc.gridy = 1; gbc.gridwidth = 6;
        formPanel.add(new JLabel("申请原因:"), gbc);
        
        gbc.gridx = 0; gbc.gridy = 2; gbc.gridwidth = 6;
        applicationReasonArea = new JTextArea(4, 50);
        JScrollPane scrollPane = new JScrollPane(applicationReasonArea);
        formPanel.add(scrollPane, gbc);
        
        gbc.gridwidth = 1;
        
        // 按钮面板
        JPanel buttonPanel = new JPanel();
        JButton submitButton = new JButton("提交申请");
        JButton refreshButton = new JButton("刷新");
        
        submitButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                submitTransferRequest();
            }
        });
        
        refreshButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                updateRoomList();
            }
        });
        
        buttonPanel.add(submitButton);
        buttonPanel.add(refreshButton);
        
        add(formPanel, BorderLayout.CENTER);
        add(buttonPanel, BorderLayout.SOUTH);
    }
    
    private void updateRoomList() {
        newRoomComboBox.removeAllItems();
        List<Room> availableRooms = DataManager.getInstance().getAvailableRooms();
        for (Room room : availableRooms) {
            newRoomComboBox.addItem(room.getRoomNumber() + " (剩余床位: " + (room.getBedCount() - room.getOccupants().size()) + ")");
        }
    }
    
    private void submitTransferRequest() {
        String studentId = studentIdField.getText().trim();
        String newRoomInfo = (String) newRoomComboBox.getSelectedItem();
        String reason = applicationReasonArea.getText().trim();
        
        if (studentId.isEmpty() || newRoomInfo == null || reason.isEmpty()) {
            JOptionPane.showMessageDialog(this, "请填写所有字段！", "错误", JOptionPane.ERROR_MESSAGE);
            return;
        }
        
        // 提取新房间号
        String newRoomNumber = newRoomInfo.split(" ")[0];
        
        // 这里简化处理，实际应用中可能需要将申请存储到申请列表中等待管理员审批
        JOptionPane.showMessageDialog(this, 
            "调宿申请已提交！\n学生: " + studentId + 
            "\n申请房间: " + newRoomNumber + 
            "\n申请原因: " + reason + 
            "\n请等待管理员审批。", 
            "申请提交成功", 
            JOptionPane.INFORMATION_MESSAGE);
        
        // 清空表单
        studentIdField.setText("");
        applicationReasonArea.setText("");
    }
}