import javax.swing.*;


public class MainFrame extends JFrame {
    private String userRole;
    
    public MainFrame(String role) {
        this.userRole = role;
        initializeComponents();
    }
    
    private void initializeComponents() {
        setTitle("宿舍管理系统 - " + userRole);
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(800, 600);
        setLocationRelativeTo(null);
        
        // 创建TabbedPane
        JTabbedPane tabbedPane = new JTabbedPane();
        
        if ("管理员".equals(userRole)) {
            // 管理员功能
            tabbedPane.addTab("宿舍楼管理", new DormitoryBuildingPanel());
            tabbedPane.addTab("房间管理", new RoomPanel());
            tabbedPane.addTab("学生管理", new StudentPanel());
            tabbedPane.addTab("入住登记", new CheckInPanel());
            tabbedPane.addTab("退宿办理", new CheckOutPanel());
            tabbedPane.addTab("调宿申请", new TransferPanel());
        } else {
            // 学生功能
            tabbedPane.addTab("床位查询", new BedQueryPanel());
            tabbedPane.addTab("调宿申请", new StudentTransferPanel());
        }
        
        add(tabbedPane);
    }
}