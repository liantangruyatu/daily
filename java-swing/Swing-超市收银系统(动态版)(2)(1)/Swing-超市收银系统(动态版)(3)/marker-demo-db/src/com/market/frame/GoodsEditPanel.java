package com.market.frame;


import com.market.dao.GoodsDAO;
import com.market.util.SystemConstants;

import javax.swing.*;
import java.awt.*;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;

/**
 * 添加和修改数据的表单页
 *
 */
public class GoodsEditPanel extends JInternalFrame {

    public GoodsEditPanel(Object selectedId) {
        super("编辑数据", true, true, true, true);
        this.setSize(SystemConstants.FRAME_WIDTH - 20, SystemConstants.FRAME_HEIGHT - 50);
        // 创建内容面板
        JPanel panel = new JPanel();
        panel.setLayout(new FlowLayout());
        // 设置内部窗口的内容面板
        this.setContentPane(panel);
        Box boxBase = Box.createHorizontalBox();
        Box boxLeft = Box.createVerticalBox();
        //左边的部分，把要编辑的字段依次添加进来，有几个就写几个
        //"货号", "商品名", "价格", "库存" 
        boxLeft.add(new JLabel("商品名"));
        boxLeft.add(Box.createVerticalStrut(8));
        boxLeft.add(new JLabel("价格"));
        boxLeft.add(Box.createVerticalStrut(8));
        boxLeft.add(new JLabel("库存"));
        boxLeft.add(Box.createVerticalStrut(30));
        //右边的部分，是文本框，和上面boxLeft的内容顺序对应
        // 如果不允许修改，就把JTextField换成JLabel
        Box boxRight = Box.createVerticalBox();
        JTextField field1 = new JTextField(10);
        boxRight.add(field1);
        boxRight.add(Box.createVerticalStrut(5));
        JTextField field2 = new JTextField(10);
        boxRight.add(field2);
        boxRight.add(Box.createVerticalStrut(5));
        JTextField field3 = new JTextField(10);
        boxRight.add(field3);
        boxRight.add(Box.createVerticalStrut(5));
        //获取选中的id，当前页面是从列表页过来的，如果id是空的或者是-1代表点的添加按钮，否则是修改按钮
        int id = (int) selectedId;
        //如果是修改功能，需要把原数据的内容回填到表单中
        if (id > -1) {
            Object[] data = GoodsDAO.findById(id);
            field1.setText(data[1].toString());
            field2.setText(data[2].toString());
            field3.setText(data[3].toString());
        }
        JButton btn = new JButton("提交");
        btn.addMouseListener(new MouseAdapter() {
            @Override
            public void mouseClicked(MouseEvent e) {
                //读取表单中的数据，封装对象，字段顺序必须和DAO中的columnNames对应
                Object[] data = new Object[]{id, field1.getText(), Double.parseDouble(field2.getText()), Integer.parseInt(field3.getText())};

                if (id > -1) {//修改
                	GoodsDAO.update(id, data);
                } else {//添加
                	GoodsDAO.add(data);
                }
                //回到列表页
                AdminPanel.setContent(new GoodsTablePanel());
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
