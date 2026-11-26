package nuc.ss.chap08.frame;

import nuc.ss.chap08.pojo.ShoppingCart;

import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.Random;

public class LotteryFrame extends JDialog {
    private JLabel resultLabel;
    private JButton lotteryButton;
    private JButton closeButton;
    private ShoppingCartFrame parentFrame;
    private boolean hasDrawn = false;
    private JProgressBar progressBar;

    public LotteryFrame(ShoppingCartFrame parent) {
        super(parent, "🎉 幸运抽奖", true);
        this.parentFrame = parent;
        setSize(500, 450);
        setLocationRelativeTo(parent);
        init();
        setVisible(true);
    }

    private void init() {
        setLayout(new BorderLayout(15, 15));
        ((JPanel)getContentPane()).setBorder(BorderFactory.createEmptyBorder(15, 15, 15, 15));

        JPanel topPanel = new JPanel();
        topPanel.setBackground(new Color(255, 215, 0));
        topPanel.setBorder(BorderFactory.createEmptyBorder(15, 10, 15, 10));
        JLabel titleLabel = new JLabel("🎊 幸运大转盘 🎊");
        titleLabel.setFont(new Font("微软雅黑", Font.BOLD, 28));
        titleLabel.setForeground(new Color(178, 34, 34));
        topPanel.add(titleLabel);
        add(topPanel, BorderLayout.NORTH);

        JPanel centerPanel = new JPanel();
        centerPanel.setLayout(new BorderLayout(15, 15));
        centerPanel.setBackground(new Color(255, 250, 240));

        JLabel infoLabel = new JLabel("<html><center><b>点击下方按钮参与抽奖</b><br><br>" +
                "有机会获得购物折扣！<br><br>" +
                "奖项设置：<br>" +
                "🏆 5折优惠 (5%概率)<br>" +
                "🥈 6折优惠 (10%概率)<br>" +
                "🥉 7折优惠 (15%概率)<br>" +
                "⭐ 8折优惠 (20%概率)<br>" +
                "✨ 9折优惠 (20%概率)<br>" +
                "😊 谢谢参与 (30%概率)</center></html>");
        infoLabel.setFont(new Font("微软雅黑", Font.PLAIN, 14));
        infoLabel.setHorizontalAlignment(JLabel.CENTER);
        centerPanel.add(infoLabel, BorderLayout.NORTH);

        progressBar = new JProgressBar();
        progressBar.setVisible(false);
        progressBar.setIndeterminate(true);
        progressBar.setString("抽奖中...");
        progressBar.setStringPainted(true);
        centerPanel.add(progressBar, BorderLayout.CENTER);

        resultLabel = new JLabel("");
        resultLabel.setFont(new Font("微软雅黑", Font.BOLD, 20));
        resultLabel.setHorizontalAlignment(JLabel.CENTER);
        resultLabel.setForeground(Color.RED);
        centerPanel.add(resultLabel, BorderLayout.SOUTH);

        add(centerPanel, BorderLayout.CENTER);

        JPanel bottomPanel = new JPanel(new GridLayout(1, 2, 15, 10));
        bottomPanel.setBackground(new Color(255, 250, 240));

        lotteryButton = new JButton("🎰 开始抽奖");
        lotteryButton.setFont(new Font("微软雅黑", Font.BOLD, 18));
        lotteryButton.setBackground(new Color(255, 140, 0));
        lotteryButton.setForeground(Color.WHITE);
        lotteryButton.setFocusPainted(false);

        closeButton = new JButton("关闭");
        closeButton.setFont(new Font("微软雅黑", Font.PLAIN, 15));
        closeButton.setBackground(new Color(108, 122, 137));
        closeButton.setForeground(Color.WHITE);
        closeButton.setFocusPainted(false);

        bottomPanel.add(lotteryButton);
        bottomPanel.add(closeButton);
        add(bottomPanel, BorderLayout.SOUTH);

        lotteryButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                if (!hasDrawn) {
                    performLottery();
                    hasDrawn = true;
                    lotteryButton.setEnabled(false);
                    lotteryButton.setText("已抽奖");
                } else {
                    JOptionPane.showMessageDialog(LotteryFrame.this,
                            "您已经抽过奖了！\n每次只能抽一次哦~",
                            "提示",
                            JOptionPane.INFORMATION_MESSAGE);
                }
            }
        });

        closeButton.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                dispose();
            }
        });
    }

    private void performLottery() {
        lotteryButton.setEnabled(false);
        progressBar.setVisible(true);
        resultLabel.setText("");

        Timer timer = new Timer(2000, new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                Random random = new Random();
                int luck = random.nextInt(100);

                ShoppingCart cart = ShoppingCart.getInstance();
                String result = "";
                String message = "";

                if (luck < 5) {
                    cart.setDiscount(0.5f);
                    result = "<html><center>🎊🎊🎊 恭喜您！🎊🎊🎊<br><br>" +
                            "<font size='6' color='red'><b>获得5折优惠券！</b></font></center></html>";
                    message = "太幸运了！您获得了超级大奖：5折优惠！";
                } else if (luck < 15) {
                    cart.setDiscount(0.6f);
                    result = "<html><center>🎉🎉 恭喜您！🎉🎉<br><br>" +
                            "<font size='5' color='orange'><b>获得6折优惠券！</b></font></center></html>";
                    message = "恭喜！您获得了6折优惠券！";
                } else if (luck < 30) {
                    cart.setDiscount(0.7f);
                    result = "<html><center>🎁 恭喜您！🎁<br><br>" +
                            "<font size='5' color='blue'><b>获得7折优惠券！</b></font></center></html>";
                    message = "不错！您获得了7折优惠券！";
                } else if (luck < 50) {
                    cart.setDiscount(0.8f);
                    result = "<html><center>✨ 恭喜您！✨<br><br>" +
                            "<font size='4' color='green'><b>获得8折优惠券！</b></font></center></html>";
                    message = "恭喜！您获得了8折优惠券！";
                } else if (luck < 70) {
                    cart.setDiscount(0.9f);
                    result = "<html><center>🌟 恭喜您！🌟<br><br>" +
                            "<font size='4' color='purple'><b>获得9折优惠券！</b></font></center></html>";
                    message = "恭喜！您获得了9折优惠券！";
                } else {
                    result = "<html><center>😊 很遗憾<br><br>" +
                            "<font size='4' color='gray'>未中奖，下次再来！</font></center></html>";
                    message = "很遗憾，未中奖。不要气馁，下次再试试吧！";
                }

                progressBar.setVisible(false);
                resultLabel.setText(result);

                if (parentFrame != null) {
                    parentFrame.refreshCart();
                }

                JOptionPane.showMessageDialog(LotteryFrame.this,
                        message + "\n" + (cart.getDiscount() < 1.0f ? "折扣已自动应用到购物车！" : ""),
                        "抽奖结果",
                        JOptionPane.INFORMATION_MESSAGE);
            }
        });
        timer.setRepeats(false);
        timer.start();
    }
}