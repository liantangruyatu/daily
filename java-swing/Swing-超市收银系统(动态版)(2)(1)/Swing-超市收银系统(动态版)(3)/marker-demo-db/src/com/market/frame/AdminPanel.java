package com.market.frame;

import com.market.util.SystemConstants;

import javax.swing.*;
import java.awt.*;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;

/**
 * 管理员登录后的界面
 *
 */
public class AdminPanel extends JPanel {
	private static JDesktopPane contentPanel = new JDesktopPane();// 主面板，比如表格之类的都在这里

	public AdminPanel() {
		this.setBounds(0, 0, SystemConstants.FRAME_WIDTH, SystemConstants.FRAME_HEIGHT);
		contentPanel.setBounds(0, 20, SystemConstants.FRAME_WIDTH, SystemConstants.FRAME_HEIGHT - 50);
		this.add(contentPanel, BorderLayout.CENTER);// 中间

		JMenuBar menuBar = new JMenuBar();// 菜单栏的容器

		JMenu paymentMenu = new JMenu("结账");// 一级菜单
		JMenu customerMenu = new JMenu("会员管理");// 一级菜单
		JMenu goodsMenu = new JMenu("商品管理");// 一级菜单
		JMenu recordMenu = new JMenu("消费记录");// 一级菜单
		JMenu systemMenu = new JMenu("退出登录");// 一级菜单
		menuBar.add(paymentMenu);
		menuBar.add(customerMenu);
		menuBar.add(goodsMenu);
		menuBar.add(recordMenu);
		menuBar.add(systemMenu);

		paymentMenu.addMouseListener(new MouseAdapter() {
			@Override
			public void mousePressed(MouseEvent e) {
				setContent(new PaymentPanel());
			}
		});
		customerMenu.addMouseListener(new MouseAdapter() {
			@Override
			public void mousePressed(MouseEvent e) {
				setContent(new CustomerTablePanel());
			}
		});
		goodsMenu.addMouseListener(new MouseAdapter() {
			@Override
			public void mousePressed(MouseEvent e) {
				setContent(new GoodsTablePanel());
			}
		});
		recordMenu.addMouseListener(new MouseAdapter() {
			@Override
			public void mousePressed(MouseEvent e) {
				setContent(new RecordTablePanel(null));
			}
		});
		systemMenu.addMouseListener(new MouseAdapter() {
			@Override
			public void mousePressed(MouseEvent e) {
				contentPanel.removeAll();// 重新绘制窗口
				contentPanel.repaint();
				MainFrame.setContent(new LoginPanel());
			}
		});

		this.setLayout(new BorderLayout());
		menuBar.setBounds(0, 0, SystemConstants.FRAME_WIDTH, 50);// 菜单栏
		this.add(menuBar, BorderLayout.NORTH);// 上(北)
	}

	public static void setContent(JInternalFrame internalFrame) {
		internalFrame.setSize(SystemConstants.FRAME_WIDTH - 100, SystemConstants.FRAME_HEIGHT - 100);
		// 显示内部窗口
		internalFrame.setVisible(true);
		contentPanel.removeAll();// 重新绘制窗口
		contentPanel.repaint();
		contentPanel.add(internalFrame);
	}
}
