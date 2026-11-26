import entity.Room;

import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.List;

public class RoomPanel extends JPanel {
    private JTable roomTable;
    private DefaultTableModel tableModel;
    private JTextField roomNumberField;
    private JTextField bedCountField;
    private JTextField facilitiesField;
    
    public RoomPanel() {
        initializeComponents();
        loadData();
    }
    
    private void initializeComponents() {
        setLayout(new BorderLayout());
        
        // 创建表格
        String[] columnNames = {"房间号", "床位数量", "入住状态", "设施信息", "入住人数"};
        tableModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // 表格不可编辑
            }
        };
        roomTable = new JTable(tableModel);
        JScrollPane scrollPane = new JScrollPane(roomTable);
        
        // 创建输入面板
        JPanel inputPanel = new JPanel(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);
        
        gbc.gridx = 0; gbc.gridy = 0;
        inputPanel.add(new JLabel("房间号:"), gbc);
        roomNumberField = new JTextField(10);
        gbc.gridx = 1;
        inputPanel.add(roomNumberField, gbc);
        
        gbc.gridx = 2; gbc.gridy = 0;
        inputPanel.add(new JLabel("床位数量:"), gbc);
        bedCountField = new JTextField(10);
        gbc.gridx = 3;
        inputPanel.add(bedCountField, gbc);
        
        gbc.gridx = 4; gbc.gridy = 0;
        inputPanel.add(new JLabel("设施信息:"), gbc);
        facilitiesField = new JTextField(20);
        gbc.gridx = 5;
        inputPanel.add(facilitiesField, gbc);
        
        // 创建按钮面板
        JPanel buttonPanel = new JPanel();
        JButton addButton = new JButton("添加");
        JButton updateButton = new JButton("修改");
        JButton deleteButton = new JButton("删除");
        JButton refreshButton = new JButton("刷新");
        
        addButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                addRoom();
            }
        });
        
        updateButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                updateRoom();
            }
        });
        
        deleteButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                deleteRoom();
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
        List<Room> rooms = DataManager.getInstance().getRooms();
        for (Room room : rooms) {
            Object[] row = {
                room.getRoomNumber(),
                room.getBedCount(),
                room.isOccupied() ? "已入住" : "空闲",
                room.getFacilities(),
                room.getOccupants().size()
            };
            tableModel.addRow(row);
        }
    }
    
    private void addRoom() {
        String roomNumber = roomNumberField.getText().trim();
        String bedCountStr = bedCountField.getText().trim();
        String facilities = facilitiesField.getText().trim();
        
        if (roomNumber.isEmpty() || bedCountStr.isEmpty() || facilities.isEmpty()) {
            JOptionPane.showMessageDialog(this, "请填写所有字段！", "错误", JOptionPane.ERROR_MESSAGE);
            return;
        }
        
        try {
            int bedCount = Integer.parseInt(bedCountStr);
            
            Room room = new Room(roomNumber, bedCount, facilities);
            DataManager.getInstance().addRoom(room);
            
            loadData();
            
            // 清空输入框
            roomNumberField.setText("");
            bedCountField.setText("");
            facilitiesField.setText("");
            
            JOptionPane.showMessageDialog(this, "房间添加成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        } catch (NumberFormatException e) {
            JOptionPane.showMessageDialog(this, "床位数量必须是数字！", "错误", JOptionPane.ERROR_MESSAGE);
        }
    }
    
    private void updateRoom() {
        int selectedRow = roomTable.getSelectedRow();
        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, "请选择要修改的房间！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }
        
        String roomNumber = roomNumberField.getText().trim();
        String bedCountStr = bedCountField.getText().trim();
        String facilities = facilitiesField.getText().trim();
        
        if (roomNumber.isEmpty() || bedCountStr.isEmpty() || facilities.isEmpty()) {
            JOptionPane.showMessageDialog(this, "请填写所有字段！", "错误", JOptionPane.ERROR_MESSAGE);
            return;
        }
        
        try {
            int bedCount = Integer.parseInt(bedCountStr);
            
            // 从表格中获取原房间号
            String originalRoomNumber = (String) tableModel.getValueAt(selectedRow, 0);
            
            // 先删除再添加（实际应用中可能需要更复杂的数据更新逻辑）
            DataManager.getInstance().removeRoom(originalRoomNumber);
            Room room = new Room(roomNumber, bedCount, facilities);
            DataManager.getInstance().addRoom(room);
            
            loadData();
            
            // 清空输入框
            roomNumberField.setText("");
            bedCountField.setText("");
            facilitiesField.setText("");
            
            JOptionPane.showMessageDialog(this, "房间信息修改成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        } catch (NumberFormatException e) {
            JOptionPane.showMessageDialog(this, "床位数量必须是数字！", "错误", JOptionPane.ERROR_MESSAGE);
        }
    }
    
    private void deleteRoom() {
        int selectedRow = roomTable.getSelectedRow();
        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, "请选择要删除的房间！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }
        
        String roomNumber = (String) tableModel.getValueAt(selectedRow, 0);
        
        int result = JOptionPane.showConfirmDialog(this, 
            "确定要删除房间 " + roomNumber + " 吗？", 
            "确认删除", 
            JOptionPane.YES_NO_OPTION);
        
        if (result == JOptionPane.YES_OPTION) {
            DataManager.getInstance().removeRoom(roomNumber);
            loadData();
            JOptionPane.showMessageDialog(this, "房间删除成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        }
    }
}