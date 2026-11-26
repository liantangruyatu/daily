package nuc.ss.chap08.frame;


import nuc.ss.chap08.Books.Book;
import nuc.ss.chap08.pojo.Comment;
import nuc.ss.chap08.manager.CommentManager;

import javax.swing.*;
import javax.swing.filechooser.FileNameExtensionFilter;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.io.File;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.List;

public class CommentFrame extends JDialog {
    private Book book;
    private String userName;
    private JTextArea commentArea;
    private JComboBox<String> ratingBox;
    private JPanel imagePanel;
    private List<String> imagePaths;
    private JButton addImageButton;
    private JButton submitButton;
    private JButton cancelButton;
    private JPanel commentsListPanel;

    public CommentFrame(JFrame parent, Book book, String userName) {
        super(parent, "商品评论 - " + book.getName(), true);
        this.book = book;
        this.userName = userName;
        this.imagePaths = new ArrayList<>();
        setSize(800, 650);
        setLocationRelativeTo(parent);
        init();
        setVisible(true);
    }

    private void init() {
        setLayout(new BorderLayout(10, 10));

        JPanel topPanel = new JPanel();
        topPanel.setBackground(new Color(100, 149, 237));
        JLabel titleLabel = new JLabel("📝 评论《" + book.getName() + "》");
        titleLabel.setFont(new Font("微软雅黑", Font.BOLD, 20));
        titleLabel.setForeground(Color.WHITE);
        topPanel.add(titleLabel);
        add(topPanel, BorderLayout.NORTH);

        JTabbedPane tabbedPane = new JTabbedPane();

        JPanel writePanel = createWritePanel();
        tabbedPane.addTab("写评论", writePanel);

        JPanel viewPanel = createViewPanel();
        tabbedPane.addTab("查看评论", viewPanel);

        add(tabbedPane, BorderLayout.CENTER);
    }

    private JPanel createWritePanel() {
        JPanel panel = new JPanel(new BorderLayout(10, 10));
        panel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        JPanel formPanel = new JPanel(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);
        gbc.fill = GridBagConstraints.HORIZONTAL;

        gbc.gridx = 0;
        gbc.gridy = 0;
        formPanel.add(new JLabel("评分："), gbc);

        gbc.gridx = 1;
        ratingBox = new JComboBox<>(new String[]{"5星 - 非常好", "4星 - 好", "3星 - 一般", "2星 - 差", "1星 - 非常差"});
        formPanel.add(ratingBox, gbc);

        gbc.gridx = 0;
        gbc.gridy = 1;
        formPanel.add(new JLabel("评论内容："), gbc);

        gbc.gridx = 1;
        gbc.gridy = 2;
        gbc.gridwidth = 2;
        commentArea = new JTextArea(6, 40);
        commentArea.setLineWrap(true);
        commentArea.setWrapStyleWord(true);
        commentArea.setBorder(BorderFactory.createLineBorder(Color.GRAY));
        JScrollPane scrollPane = new JScrollPane(commentArea);
        formPanel.add(scrollPane, gbc);

        gbc.gridy = 3;
        gbc.gridwidth = 1;
        addImageButton = new JButton("📷 添加图片");
        addImageButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                addImage();
            }
        });
        formPanel.add(addImageButton, gbc);

        gbc.gridy = 4;
        gbc.gridwidth = 2;
        imagePanel = new JPanel(new FlowLayout(FlowLayout.LEFT));
        imagePanel.setBorder(BorderFactory.createTitledBorder("已选择的图片"));
        imagePanel.setPreferredSize(new Dimension(500, 120));
        JScrollPane imageScrollPane = new JScrollPane(imagePanel);
        formPanel.add(imageScrollPane, gbc);

        panel.add(formPanel, BorderLayout.CENTER);

        JPanel buttonPanel = new JPanel(new FlowLayout(FlowLayout.RIGHT));
        submitButton = new JButton("提交评论");
        submitButton.setFont(new Font("微软雅黑", Font.BOLD, 14));
        submitButton.setBackground(new Color(46, 204, 113));
        submitButton.setForeground(Color.WHITE);
        submitButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                submitComment();
            }
        });

        cancelButton = new JButton("取消");
        cancelButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                dispose();
            }
        });

        buttonPanel.add(submitButton);
        buttonPanel.add(cancelButton);
        panel.add(buttonPanel, BorderLayout.SOUTH);

        return panel;
    }

    private JPanel createViewPanel() {
        JPanel panel = new JPanel(new BorderLayout(10, 10));
        panel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        CommentManager manager = CommentManager.getInstance();
        List<Comment> comments = manager.getComments(book.getId());
        double avgRating = manager.getAverageRating(book.getId());

        JPanel headerPanel = new JPanel(new FlowLayout(FlowLayout.LEFT));
        JLabel statsLabel = new JLabel(String.format("共 %d 条评论 | 平均评分: %.1f 星",
                comments.size(), avgRating));
        statsLabel.setFont(new Font("微软雅黑", Font.BOLD, 14));
        headerPanel.add(statsLabel);
        panel.add(headerPanel, BorderLayout.NORTH);

        commentsListPanel = new JPanel();
        commentsListPanel.setLayout(new BoxLayout(commentsListPanel, BoxLayout.Y_AXIS));

        for (Comment comment : comments) {
            commentsListPanel.add(createCommentCard(comment));
        }

        JScrollPane scrollPane = new JScrollPane(commentsListPanel);
        panel.add(scrollPane, BorderLayout.CENTER);

        return panel;
    }

    // ... existing code ...
    private JPanel createCommentCard(Comment comment) {
        JPanel card = new JPanel(new BorderLayout(5, 5));
        card.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(Color.LIGHT_GRAY),
                BorderFactory.createEmptyBorder(10, 10, 10, 10)
        ));
        card.setMaximumSize(new Dimension(700, 200));

        JPanel headerPanel = new JPanel(new FlowLayout(FlowLayout.LEFT));
        JLabel userLabel = new JLabel("👤 " + comment.getUserName());
        userLabel.setFont(new Font("微软雅黑", Font.BOLD, 12));

        StringBuilder starsBuilder = new StringBuilder();
        for (int i = 0; i < comment.getRating(); i++) {
            starsBuilder.append("⭐");
        }
        JLabel ratingLabel = new JLabel(starsBuilder.toString());

        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd HH:mm");
        JLabel timeLabel = new JLabel(sdf.format(comment.getCreateTime()));
        timeLabel.setForeground(Color.GRAY);

        headerPanel.add(userLabel);
        headerPanel.add(Box.createHorizontalStrut(20));
        headerPanel.add(ratingLabel);
        headerPanel.add(Box.createHorizontalStrut(20));
        headerPanel.add(timeLabel);

        card.add(headerPanel, BorderLayout.NORTH);

        JTextArea contentArea = new JTextArea(comment.getContent());
        contentArea.setEditable(false);
        contentArea.setLineWrap(true);
        contentArea.setWrapStyleWord(true);
        contentArea.setBackground(card.getBackground());
        card.add(contentArea, BorderLayout.CENTER);

        if (!comment.getImagePaths().isEmpty()) {
            JPanel imagesPanel = new JPanel(new FlowLayout(FlowLayout.LEFT));
            for (String path : comment.getImagePaths()) {
                JLabel imageLabel = new JLabel("🖼️ " + new File(path).getName());
                imagesPanel.add(imageLabel);
            }
            card.add(imagesPanel, BorderLayout.SOUTH);
        }

        return card;
    }
// ... existing code ...

    private void addImage() {
        if (imagePaths.size() >= 6) {
            JOptionPane.showMessageDialog(this, "最多只能添加6张图片！");
            return;
        }

        JFileChooser fileChooser = new JFileChooser();
        fileChooser.setFileFilter(new FileNameExtensionFilter(
                "图片文件 (*.jpg, *.png, *.gif)", "jpg", "png", "gif", "jpeg"));

        int result = fileChooser.showOpenDialog(this);
        if (result == JFileChooser.APPROVE_OPTION) {
            File selectedFile = fileChooser.getSelectedFile();
            imagePaths.add(selectedFile.getAbsolutePath());
            updateImagePanel();
        }
    }

    private void updateImagePanel() {
        imagePanel.removeAll();
        for (int i = 0; i < imagePaths.size(); i++) {
            final int index = i;
            String fileName = new File(imagePaths.get(i)).getName();

            JPanel imgCard = new JPanel(new BorderLayout());
            imgCard.setBorder(BorderFactory.createLineBorder(Color.GRAY));
            imgCard.setPreferredSize(new Dimension(100, 80));

            JLabel nameLabel = new JLabel(fileName.length() > 12 ?
                    fileName.substring(0, 9) + "..." : fileName, JLabel.CENTER);
            nameLabel.setFont(new Font("微软雅黑", Font.PLAIN, 10));

            JButton removeBtn = new JButton("×");
            removeBtn.setPreferredSize(new Dimension(20, 20));
            removeBtn.addActionListener(new ActionListener() {
                @Override
                public void actionPerformed(ActionEvent e) {
                    imagePaths.remove(index);
                    updateImagePanel();
                }
            });

            imgCard.add(nameLabel, BorderLayout.CENTER);
            imgCard.add(removeBtn, BorderLayout.NORTH);
            imagePanel.add(imgCard);
        }
        imagePanel.revalidate();
        imagePanel.repaint();
    }

    private void submitComment() {
        String content = commentArea.getText().trim();
        if (content.isEmpty()) {
            JOptionPane.showMessageDialog(this, "请输入评论内容！");
            return;
        }

        int rating = 5 - ratingBox.getSelectedIndex();
        Comment comment = new Comment(book.getId(), userName, content, rating);

        for (String path : imagePaths) {
            comment.addImagePath(path);
        }

        CommentManager.getInstance().addComment(comment);
        JOptionPane.showMessageDialog(this, "评论提交成功！");

        commentArea.setText("");
        imagePaths.clear();
        updateImagePanel();
        ratingBox.setSelectedIndex(0);
    }
}