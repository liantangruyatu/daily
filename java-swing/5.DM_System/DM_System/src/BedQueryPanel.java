import entity.Room;

import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.util.List;

public class BedQueryPanel extends JPanel {
    private JTable roomTable;
    private DefaultTableModel tableModel;
    
    public BedQueryPanel() {
        initializeComponents();
        loadData();
    }
    
    private void initializeComponents() {
        setLayout(new BorderLayout());
        
        // 创建表格
        String[] columnNames = {"房间号", "床位数量", "已住人数", "剩余床位", "设施信息", "入住状态"};
        tableModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // 表格不可编辑
            }
        };
        roomTable = new JTable(tableModel);
        JScrollPane scrollPane = new JScrollPane(roomTable);
        
        // 添加标题
        JLabel titleLabel = new JLabel("床位查询", JLabel.CENTER);
        titleLabel.setFont(new Font("微软雅黑", Font.BOLD, 16));
        titleLabel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
        
        // 刷新按钮
        JPanel buttonPanel = new JPanel();
        JButton refreshButton = new JButton("刷新");
        refreshButton.addActionListener(e -> loadData());
        buttonPanel.add(refreshButton);
        
        add(titleLabel, BorderLayout.NORTH);
        add(scrollPane, BorderLayout.CENTER);
        add(buttonPanel, BorderLayout.SOUTH);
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
                room.getOccupants().size(),
                room.getBedCount() - room.getOccupants().size(),
                room.getFacilities(),
                room.isOccupied() ? "已满" : "有空位"
            };
            tableModel.addRow(row);
        }
    }
}