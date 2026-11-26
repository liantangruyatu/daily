import javax.swing.*;
import javax.swing.tree.DefaultMutableTreeNode;
import javax.swing.tree.TreeSelectionModel;
import java.awt.*;

public class MainFrame extends JFrame {
    private String userRole;
    private JMenuBar menuBar;
    private JToolBar toolBar;
    private JTree navigationTree;
    private JPanel contentPanel;
    private JLabel statusLabel;
    private CardLayout cardLayout;

    public MainFrame(String role) {
        this.userRole = role;
        initializeComponents();
        setupLayout();
        setupEventHandlers();
    }

    private void initializeComponents() {
        setTitle("图书管理系统 - " + (userRole.equals("管理员") ? "管理员模式" : "操作员模式"));
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(1000, 700);
        setLocationRelativeTo(null);
        
        // 创建菜单栏
        createMenuBar();
        
        // 创建工具栏
        createToolBar();
        
        // 创建导航树
        createNavigationTree();
        
        // 创建内容面板
        contentPanel = new JPanel();
        cardLayout = new CardLayout();
        contentPanel.setLayout(cardLayout);
        
        // 添加图书管理面板
        BookManagementPanel bookPanel = new BookManagementPanel();
        contentPanel.add(bookPanel, "book");
        
        // 添加状态栏
        statusLabel = new JLabel("就绪 - 用户角色: " + userRole, JLabel.LEFT);
        statusLabel.setBorder(BorderFactory.createLoweredBevelBorder());
    }

    private void createMenuBar() {
        menuBar = new JMenuBar();
        
        // 文件菜单
        JMenu fileMenu = new JMenu("文件");
        JMenuItem exitItem = new JMenuItem("退出");
        exitItem.addActionListener(e -> System.exit(0));
        fileMenu.add(exitItem);
        menuBar.add(fileMenu);
        
        // 编辑菜单
        JMenu editMenu = new JMenu("编辑");
        JMenuItem addBookItem = new JMenuItem("添加图书");
        addBookItem.addActionListener(e -> showBookManagementPanel());
        editMenu.add(addBookItem);
        menuBar.add(editMenu);
        
        // 查看菜单
        JMenu viewMenu = new JMenu("查看");
        JMenuItem refreshItem = new JMenuItem("刷新");
        refreshItem.addActionListener(e -> refreshCurrentView());
        viewMenu.add(refreshItem);
        menuBar.add(viewMenu);
        
        // 用户菜单
        JMenu userMenu = new JMenu("用户");
        JMenuItem logoutItem = new JMenuItem("注销");
        logoutItem.addActionListener(e -> logout());
        userMenu.add(logoutItem);
        menuBar.add(userMenu);
    }

    private void createToolBar() {
        toolBar = new JToolBar();
        toolBar.setFloatable(false);
        
        JButton addBookButton = new JButton("添加图书");
        addBookButton.addActionListener(e -> showBookManagementPanel());
        toolBar.add(addBookButton);
        
        toolBar.addSeparator();
        
        JButton deleteBookButton = new JButton("删除图书");
        deleteBookButton.addActionListener(e -> {
            // 在图书管理面板中处理删除操作
            showBookManagementPanel();
        });
        toolBar.add(deleteBookButton);
        
        toolBar.addSeparator();
        
        JButton refreshButton = new JButton("刷新");
        refreshButton.addActionListener(e -> refreshCurrentView());
        toolBar.add(refreshButton);
    }

    private void createNavigationTree() {
        DefaultMutableTreeNode root = new DefaultMutableTreeNode("图书管理系统");
        
        DefaultMutableTreeNode bookNode = new DefaultMutableTreeNode("图书管理");
        bookNode.add(new DefaultMutableTreeNode("全部图书"));
        bookNode.add(new DefaultMutableTreeNode("添加图书"));
        bookNode.add(new DefaultMutableTreeNode("搜索图书"));
        
        DefaultMutableTreeNode userNode = new DefaultMutableTreeNode("用户管理");
        userNode.add(new DefaultMutableTreeNode("用户列表"));
        userNode.add(new DefaultMutableTreeNode("权限设置"));
        
        DefaultMutableTreeNode reportNode = new DefaultMutableTreeNode("报表");
        reportNode.add(new DefaultMutableTreeNode("借阅报表"));
        reportNode.add(new DefaultMutableTreeNode("库存报表"));
        
        root.add(bookNode);
        if (userRole.equals("管理员")) {
            root.add(userNode);
        }
        root.add(reportNode);
        
        navigationTree = new JTree(root);
        navigationTree.getSelectionModel().setSelectionMode(TreeSelectionModel.SINGLE_TREE_SELECTION);
    }

    private void setupLayout() {
        setJMenuBar(menuBar);
        add(toolBar, BorderLayout.NORTH);
        
        JSplitPane splitPane = new JSplitPane(JSplitPane.HORIZONTAL_SPLIT);
        splitPane.setDividerLocation(200);
        
        JScrollPane treeScrollPane = new JScrollPane(navigationTree);
        splitPane.setLeftComponent(treeScrollPane);
        
        splitPane.setRightComponent(contentPanel);
        
        add(splitPane, BorderLayout.CENTER);
        add(statusLabel, BorderLayout.SOUTH);
    }

    private void setupEventHandlers() {
        navigationTree.addTreeSelectionListener(e -> {
            DefaultMutableTreeNode selectedNode = (DefaultMutableTreeNode) navigationTree.getLastSelectedPathComponent();
            if (selectedNode != null) {
                String nodeText = selectedNode.getUserObject().toString();
                
                switch (nodeText) {
                    case "图书管理":
                    case "全部图书":
                        showBookManagementPanel();
                        break;
                    case "添加图书":
                        showBookManagementPanel();
                        break;
                    case "搜索图书":
                        showBookManagementPanel();
                        break;
                    case "用户列表":
                    case "权限设置":
                        if (userRole.equals("管理员")) {
                            statusLabel.setText("功能仅管理员可用: " + nodeText);
                        } else {
                            JOptionPane.showMessageDialog(this, "此功能需要管理员权限！", "权限不足", JOptionPane.WARNING_MESSAGE);
                        }
                        break;
                    case "借阅报表":
                    case "库存报表":
                        statusLabel.setText("报表功能: " + nodeText);
                        break;
                    default:
                        statusLabel.setText("选择: " + nodeText);
                }
            }
        });
    }

    private void showBookManagementPanel() {
        cardLayout.show(contentPanel, "book");
        statusLabel.setText("图书管理 - 就绪");
    }

    private void refreshCurrentView() {
        statusLabel.setText("视图已刷新 - " + java.time.LocalTime.now().toString().substring(0, 8));
    }

    private void logout() {
        int result = JOptionPane.showConfirmDialog(this, 
            "确定要注销吗？", 
            "确认注销", 
            JOptionPane.YES_NO_OPTION);
        
        if (result == JOptionPane.YES_OPTION) {
            dispose();
            SwingUtilities.invokeLater(() -> {
                new LoginFrame().setVisible(true);
            });
        }
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            try {
                UIManager.setLookAndFeel(UIManager.getSystemLookAndFeelClassName());
            } catch (Exception e) {
                e.printStackTrace();
            }
            new MainFrame("管理员").setVisible(true);
        });
    }
}