package com.market.frame;

import com.market.dao.CustomerDAO;
import com.market.util.SystemConstants;

import javax.swing.*;
import java.awt.*;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;

/**
 * 添加和修改数据的表单页
 *
 */
public class CustomerEditPanel extends JInternalFrame {

	public CustomerEditPanel(Object selectedId) {
		super("编辑会员", true, true, true, true);
		this.setSize(SystemConstants.FRAME_WIDTH - 20, SystemConstants.FRAME_HEIGHT - 50);
		// 创建内容面板
		JPanel panel = new JPanel();
		panel.setLayout(new FlowLayout());
		// 设置内部窗口的内容面板
		this.setContentPane(panel);
		Box boxBase = Box.createHorizontalBox();
		Box boxLeft = Box.createVerticalBox();
		// 左边的部分，把要编辑的字段依次添加进来，有几个就写几个
		boxLeft.add(new JLabel("手机号"));
		boxLeft.add(Box.createVerticalStrut(8));
		boxLeft.add(new JLabel("姓名"));
		boxLeft.add(Box.createVerticalStrut(30));
		// 右边的部分，是文本框，和上面boxLeft的内容顺序对应
		// 如果不允许修改，就把JTextField换成JLabel
		Box boxRight = Box.createVerticalBox();
		JTextField field1 = new JTextField(10);
		boxRight.add(field1);
		boxRight.add(Box.createVerticalStrut(5));
		JTextField field2 = new JTextField(10);
		boxRight.add(field2);
		boxRight.add(Box.createVerticalStrut(5));
		// 获取选中的id，当前页面是从列表页过来的，如果id是空的或者是-1代表点的添加按钮，否则是修改按钮
		int id = (int) selectedId;
		JButton btn = new JButton("提交");
		btn.addMouseListener(new MouseAdapter() {
			@Override
			public void mouseClicked(MouseEvent e) {
				if (CustomerDAO.findByMobile(field1.getText()) != null) {
					JOptionPane.showMessageDialog(btn.getParent(), "手机号已存在", "系统提示", JOptionPane.WARNING_MESSAGE);
					return;
				}
				// 读取表单中的数据，封装对象，字段顺序必须和DAO中的columnNames对应，积分默认是0
				Object[] data = new Object[] { id, field1.getText(), field2.getText(), 0 };
				CustomerDAO.add(data);
				// 回到列表页
				AdminPanel.setContent(new CustomerTablePanel());
			}
		});
		boxRight.add(btn);
		boxBase.add(boxLeft);
		boxBase.add(Box.createHorizontalStrut(8));
		boxBase.add(boxRight);
		panel.add(boxBase);
		// 显示内部窗口
		this.setVisible(true);
	}
}
