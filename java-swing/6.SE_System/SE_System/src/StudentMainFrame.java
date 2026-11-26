import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;

public class StudentMainFrame extends JFrame {
    private User currentUser;
    private JTabbedPane tabbedPane;
    
    public StudentMainFrame(User user) {
        this.currentUser = user;
        initializeComponents();
        setupLayout();
        setupEventHandlers();
    }
    
    private void initializeComponents() {
        setTitle("学生界面 - " + currentUser.getName());
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(800, 600);
        setLocationRelativeTo(null);
        
        tabbedPane = new JTabbedPane();
    }
    
    private void setupLayout() {
        setLayout(new BorderLayout());
        
        // 创建各个功能面板
        JPanel examPanel = createExamPanel();
        JPanel resultPanel = createResultPanel();
        JPanel profilePanel = createProfilePanel();
        
        // 添加标签页
        tabbedPane.addTab("参加考试", examPanel);
        tabbedPane.addTab("我的成绩", resultPanel);
        tabbedPane.addTab("个人信息", profilePanel);
        
        add(tabbedPane, BorderLayout.CENTER);
        
        // 创建菜单栏
        JMenuBar menuBar = new JMenuBar();
        JMenu accountMenu = new JMenu("账户");
        JMenuItem logoutItem = new JMenuItem("退出登录");
        JMenuItem changePasswordItem = new JMenuItem("修改密码");
        
        logoutItem.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                int result = JOptionPane.showConfirmDialog(StudentMainFrame.this, 
                    "确定要退出登录吗？", "确认退出", JOptionPane.YES_NO_OPTION);
                if (result == JOptionPane.YES_OPTION) {
                    new LoginFrame().setVisible(true);
                    StudentMainFrame.this.dispose();
                }
            }
        });
        
        changePasswordItem.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                showChangePasswordDialog();
            }
        });
        
        accountMenu.add(changePasswordItem);
        accountMenu.addSeparator();
        accountMenu.add(logoutItem);
        menuBar.add(accountMenu);
        
        setJMenuBar(menuBar);
    }
    
    private void setupEventHandlers() {
        // 窗口关闭事件
        setDefaultCloseOperation(JFrame.DO_NOTHING_ON_CLOSE);
        addWindowListener(new java.awt.event.WindowAdapter() {
            @Override
            public void windowClosing(java.awt.event.WindowEvent windowEvent) {
                int result = JOptionPane.showConfirmDialog(StudentMainFrame.this, 
                    "确定要退出系统吗？", "确认退出", JOptionPane.YES_NO_OPTION);
                if (result == JOptionPane.YES_OPTION) {
                    System.exit(0);
                }
            }
        });
    }
    
    private JPanel createExamPanel() {
        JPanel panel = new JPanel(new BorderLayout());
        
        // 可参加的考试列表
        JPanel listPanel = new JPanel(new BorderLayout());
        listPanel.setBorder(BorderFactory.createTitledBorder("可参加的考试"));
        
        String[] columnNames = {"考试ID", "考试名称", "科目", "时长(分钟)", "开始时间", "结束时间", "操作"};
        DefaultTableModel model = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // 不可编辑
            }
        };
        
        JTable examTable = new JTable(model);
        JScrollPane scrollPane = new JScrollPane(examTable);
        listPanel.add(scrollPane, BorderLayout.CENTER);
        
        // 刷新考试列表
        refreshExamList(model);
        
        // 操作按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton refreshButton = new JButton("刷新");
        refreshButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                refreshExamList(model);
            }
        });
        buttonPanel.add(refreshButton);
        
        listPanel.add(buttonPanel, BorderLayout.SOUTH);
        
        panel.add(listPanel, BorderLayout.CENTER);
        
        return panel;
    }
    
    private void refreshExamList(DefaultTableModel model) {
        // 清空现有数据
        model.setRowCount(0);
        
        // 获取所有考试
        for (ExamPaper paper : DataManager.getAllExamPapers()) {
            // 检查是否是该学生可参加的考试
            if (paper.getParticipants() == null || paper.getParticipants().contains(currentUser.getUsername())) {
                Object[] row = {
                    paper.getId(),
                    paper.getTitle(),
                    paper.getSubject(),
                    paper.getDuration(),
                    paper.getStartTime(),
                    paper.getEndTime(),
                    "参加考试"
                };
                model.addRow(row);
            }
        }
    }
    
    private JPanel createResultPanel() {
        JPanel panel = new JPanel(new BorderLayout());
        
        // 成绩列表
        JPanel listPanel = new JPanel(new BorderLayout());
        listPanel.setBorder(BorderFactory.createTitledBorder("我的考试成绩"));
        
        String[] columnNames = {"考试ID", "考试名称", "得分", "提交时间", "详情"};
        DefaultTableModel model = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // 不可编辑
            }
        };
        
        JTable resultTable = new JTable(model);
        JScrollPane scrollPane = new JScrollPane(resultTable);
        listPanel.add(scrollPane, BorderLayout.CENTER);
        
        // 刷新成绩列表
        refreshResultList(model);
        
        // 操作按钮面板
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton refreshButton = new JButton("刷新");
        refreshButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                refreshResultList(model);
            }
        });
        buttonPanel.add(refreshButton);
        
        listPanel.add(buttonPanel, BorderLayout.SOUTH);
        
        panel.add(listPanel, BorderLayout.CENTER);
        
        return panel;
    }
    
    private void refreshResultList(DefaultTableModel model) {
        // 清空现有数据
        model.setRowCount(0);
        
        // 获取该学生的所有成绩
        for (ExamResult result : DataManager.getExamResultsByStudent(currentUser.getUsername())) {
            Object[] row = {
                result.getExamPaperId(),
                result.getExamPaperTitle(),
                result.getScore(),
                result.getSubmitTime(),
                "查看错题"
            };
            model.addRow(row);
        }
    }
    
    private JPanel createProfilePanel() {
        JPanel panel = new JPanel(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(10, 10, 10, 10);
        
        gbc.gridx = 0; gbc.gridy = 0;
        panel.add(new JLabel("用户名:"), gbc);
        gbc.gridx = 1;
        JLabel usernameLabel = new JLabel(currentUser.getUsername());
        panel.add(usernameLabel, gbc);
        
        gbc.gridx = 0; gbc.gridy = 1;
        panel.add(new JLabel("姓名:"), gbc);
        gbc.gridx = 1;
        JTextField nameField = new JTextField(currentUser.getName(), 15);
        panel.add(nameField, gbc);
        
        gbc.gridx = 0; gbc.gridy = 2;
        panel.add(new JLabel("角色:"), gbc);
        gbc.gridx = 1;
        JLabel roleLabel = new JLabel(currentUser.getRole().getDisplayName());
        panel.add(roleLabel, gbc);
        
        gbc.gridx = 0; gbc.gridy = 3;
        JButton saveButton = new JButton("保存信息");
        saveButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                currentUser.setName(nameField.getText());
                DataManager.updateUser(currentUser);
                JOptionPane.showMessageDialog(StudentMainFrame.this, "信息保存成功！");
            }
        });
        panel.add(saveButton, gbc);
        
        gbc.gridx = 1; gbc.gridy = 3;
        JButton changePasswordButton = new JButton("修改密码");
        changePasswordButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                showChangePasswordDialog();
            }
        });
        panel.add(changePasswordButton, gbc);
        
        panel.setBorder(BorderFactory.createTitledBorder("个人信息"));
        
        return panel;
    }
    
    private void showChangePasswordDialog() {
        JDialog dialog = new JDialog(this, "修改密码", true);
        dialog.setSize(300, 200);
        dialog.setLocationRelativeTo(this);
        
        JPanel panel = new JPanel(new GridLayout(4, 2, 5, 5));
        panel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
        
        panel.add(new JLabel("当前密码:"));
        JPasswordField currentPasswordField = new JPasswordField();
        panel.add(currentPasswordField);
        
        panel.add(new JLabel("新密码:"));
        JPasswordField newPasswordField = new JPasswordField();
        panel.add(newPasswordField);
        
        panel.add(new JLabel("确认新密码:"));
        JPasswordField confirmNewPasswordField = new JPasswordField();
        panel.add(confirmNewPasswordField);
        
        JPanel buttonPanel = new JPanel(new FlowLayout());
        JButton okButton = new JButton("确定");
        JButton cancelButton = new JButton("取消");
        
        okButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                char[] currentPasswordChars = currentPasswordField.getPassword();
                char[] newPasswordChars = newPasswordField.getPassword();
                char[] confirmNewPasswordChars = confirmNewPasswordField.getPassword();
                
                String currentPassword = new String(currentPasswordChars);
                String newPassword = new String(newPasswordChars);
                String confirmNewPassword = new String(confirmNewPasswordChars);
                
                if (!currentPassword.equals(currentUser.getPassword())) {
                    JOptionPane.showMessageDialog(dialog, "当前密码错误！", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                if (newPassword.length() < 6) {
                    JOptionPane.showMessageDialog(dialog, "新密码长度不能少于6位！", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                if (!newPassword.equals(confirmNewPassword)) {
                    JOptionPane.showMessageDialog(dialog, "两次输入的新密码不一致！", "错误", JOptionPane.ERROR_MESSAGE);
                    return;
                }
                
                currentUser.setPassword(newPassword);
                DataManager.updateUser(currentUser);
                JOptionPane.showMessageDialog(dialog, "密码修改成功！");
                dialog.dispose();
            }
        });
        
        cancelButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                dialog.dispose();
            }
        });
        
        buttonPanel.add(okButton);
        buttonPanel.add(cancelButton);
        
        dialog.setLayout(new BorderLayout());
        dialog.add(panel, BorderLayout.CENTER);
        dialog.add(buttonPanel, BorderLayout.SOUTH);
        
        dialog.setVisible(true);
    }
}