import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.List;

public class DormitoryBuildingPanel extends JPanel {
    private JTable buildingTable;
    private DefaultTableModel tableModel;
    private JTextField buildingNumberField;
    private JTextField floorCountField;
    private JTextField totalRoomsField;
    
    public DormitoryBuildingPanel() {
        initializeComponents();
        loadData();
    }
    
    private void initializeComponents() {
        setLayout(new BorderLayout());
        
        // 创建表格
        String[] columnNames = {"楼号", "楼层数", "房间总数"};
        tableModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // 表格不可编辑
            }
        };
        buildingTable = new JTable(tableModel);
        JScrollPane scrollPane = new JScrollPane(buildingTable);
        
        // 创建输入面板
        JPanel inputPanel = new JPanel(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);
        
        gbc.gridx = 0; gbc.gridy = 0;
        inputPanel.add(new JLabel("楼号:"), gbc);
        buildingNumberField = new JTextField(10);
        gbc.gridx = 1;
        inputPanel.add(buildingNumberField, gbc);
        
        gbc.gridx = 2; gbc.gridy = 0;
        inputPanel.add(new JLabel("楼层数:"), gbc);
        floorCountField = new JTextField(10);
        gbc.gridx = 3;
        inputPanel.add(floorCountField, gbc);
        
        gbc.gridx = 4; gbc.gridy = 0;
        inputPanel.add(new JLabel("房间总数:"), gbc);
        totalRoomsField = new JTextField(10);
        gbc.gridx = 5;
        inputPanel.add(totalRoomsField, gbc);
        
        // 创建按钮面板
        JPanel buttonPanel = new JPanel();
        JButton addButton = new JButton("添加");
        JButton updateButton = new JButton("修改");
        JButton deleteButton = new JButton("删除");
        JButton refreshButton = new JButton("刷新");
        
        addButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                addBuilding();
            }
        });
        
        updateButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                updateBuilding();
            }
        });
        
        deleteButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                deleteBuilding();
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
        List<DormitoryBuilding> buildings = DataManager.getInstance().getDormitoryBuildings();
        for (DormitoryBuilding building : buildings) {
            Object[] row = {
                building.getBuildingNumber(),
                building.getFloorCount(),
                building.getTotalRooms()
            };
            tableModel.addRow(row);
        }
    }
    
    private void addBuilding() {
        String buildingNumber = buildingNumberField.getText().trim();
        String floorCountStr = floorCountField.getText().trim();
        String totalRoomsStr = totalRoomsField.getText().trim();
        
        if (buildingNumber.isEmpty() || floorCountStr.isEmpty() || totalRoomsStr.isEmpty()) {
            JOptionPane.showMessageDialog(this, "请填写所有字段！", "错误", JOptionPane.ERROR_MESSAGE);
            return;
        }
        
        try {
            int floorCount = Integer.parseInt(floorCountStr);
            int totalRooms = Integer.parseInt(totalRoomsStr);
            
            DormitoryBuilding building = new DormitoryBuilding(buildingNumber, floorCount, totalRooms);
            DataManager.getInstance().addDormitoryBuilding(building);
            
            loadData();
            
            // 清空输入框
            buildingNumberField.setText("");
            floorCountField.setText("");
            totalRoomsField.setText("");
            
            JOptionPane.showMessageDialog(this, "宿舍楼添加成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        } catch (NumberFormatException e) {
            JOptionPane.showMessageDialog(this, "楼层数和房间总数必须是数字！", "错误", JOptionPane.ERROR_MESSAGE);
        }
    }
    
    private void updateBuilding() {
        int selectedRow = buildingTable.getSelectedRow();
        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, "请选择要修改的宿舍楼！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }
        
        String buildingNumber = buildingNumberField.getText().trim();
        String floorCountStr = floorCountField.getText().trim();
        String totalRoomsStr = totalRoomsField.getText().trim();
        
        if (buildingNumber.isEmpty() || floorCountStr.isEmpty() || totalRoomsStr.isEmpty()) {
            JOptionPane.showMessageDialog(this, "请填写所有字段！", "错误", JOptionPane.ERROR_MESSAGE);
            return;
        }
        
        try {
            int floorCount = Integer.parseInt(floorCountStr);
            int totalRooms = Integer.parseInt(totalRoomsStr);
            
            // 从表格中获取原楼号
            String originalBuildingNumber = (String) tableModel.getValueAt(selectedRow, 0);
            
            // 先删除再添加（实际应用中可能需要更复杂的数据更新逻辑）
            DataManager.getInstance().removeDormitoryBuilding(originalBuildingNumber);
            DormitoryBuilding building = new DormitoryBuilding(buildingNumber, floorCount, totalRooms);
            DataManager.getInstance().addDormitoryBuilding(building);
            
            loadData();
            
            // 清空输入框
            buildingNumberField.setText("");
            floorCountField.setText("");
            totalRoomsField.setText("");
            
            JOptionPane.showMessageDialog(this, "宿舍楼信息修改成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        } catch (NumberFormatException e) {
            JOptionPane.showMessageDialog(this, "楼层数和房间总数必须是数字！", "错误", JOptionPane.ERROR_MESSAGE);
        }
    }
    
    private void deleteBuilding() {
        int selectedRow = buildingTable.getSelectedRow();
        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, "请选择要删除的宿舍楼！", "提示", JOptionPane.WARNING_MESSAGE);
            return;
        }
        
        String buildingNumber = (String) tableModel.getValueAt(selectedRow, 0);
        
        int result = JOptionPane.showConfirmDialog(this, 
            "确定要删除宿舍楼 " + buildingNumber + " 吗？", 
            "确认删除", 
            JOptionPane.YES_NO_OPTION);
        
        if (result == JOptionPane.YES_OPTION) {
            DataManager.getInstance().removeDormitoryBuilding(buildingNumber);
            loadData();
            JOptionPane.showMessageDialog(this, "宿舍楼删除成功！", "成功", JOptionPane.INFORMATION_MESSAGE);
        }
    }
}