import javax.swing.*;

public class BookManagementSystem {
    public static void main(String[] args) {
        // 设置系统外观
        SwingUtilities.invokeLater(() -> {
            try {
                UIManager.setLookAndFeel(UIManager.getSystemLookAndFeelClassName());
            } catch (Exception e) {
                e.printStackTrace();
            }
            
            // 启动登录界面
            new LoginFrame().setVisible(true);
        });
    }
}