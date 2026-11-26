package com.market.dao;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.List;

import com.market.util.DbUtils;

/**
 * 模拟数据库的操作，每种实体一个DAO，相当于一个表
 * 
 * @author 专治八阿哥的孟老师
 */
public class GoodsDAO {
	// 表头列名，用于JTable中展示的表头，有多少列就写多少个字段在这里
	public static final Object[] columnNames = { "货号", "商品名", "价格", "库存" };

	/**
	 * 用于将数据封装成JTable展示的格式
	 * 
	 * @param list
	 * @return
	 */
	public static Object[][] toList(List<Object[]> list) {
		Object[][] result = new Object[list.size()][];
		for (int i = 0; i < list.size(); i++) {
			result[i] = list.get(i);
		}
		return result;
	}

	/**
	 * 单条件查询
	 * 
	 * @param col
	 *            要查询的列
	 * @param text
	 *            查询的内容
	 * @return
	 */
	public static Object[][] search(int col, String text) {
		List<Object[]> result = new ArrayList<>();
		String sql = "select id,name,price,stock from marker_goods where 1=1 ";
		List param = new ArrayList<>();
		if (text != null && text.trim().length() > 0) {
			if (col == 1) {
				sql += "and name like concat('%',?,'%')";
				param.add(text);
			}
		}

		Connection connection = null;
		PreparedStatement ps = null;
		ResultSet rs = null;
		try {
			connection = DbUtils.open();
			ps = DbUtils.preparedStatement(sql, param, connection);
			rs = ps.executeQuery();
			while (rs.next()) {
				Object[] obj = new Object[] { rs.getInt("id"), rs.getString("name"), rs.getDouble("price"),
						rs.getInt("stock") };

				result.add(obj);
			}

		} catch (Exception e) {
			e.printStackTrace();

		} finally {
			DbUtils.closeAll(connection, ps, rs);
		}
		return toList(result);
	}

	/**
	 * 根据主键查询
	 * 
	 * @param id
	 * @return
	 */
	public static Object[] findById(int id) {
		String sql = "select id,name,price,stock from marker_goods where id=? ";
		List param = new ArrayList<>();
		param.add(id);

		Connection connection = null;
		PreparedStatement ps = null;
		ResultSet rs = null;
		try {
			connection = DbUtils.open();
			ps = DbUtils.preparedStatement(sql, param, connection);
			rs = ps.executeQuery();
			if (rs.next()) {
				Object[] obj = new Object[] { rs.getInt("id"), rs.getString("name"), rs.getDouble("price"),
						rs.getInt("stock") };
				return obj;
			}

		} catch (Exception e) {
			e.printStackTrace();

		} finally {
			DbUtils.closeAll(connection, ps, rs);
		}
		return new Object[columnNames.length];
	}

	/**
	 * 添加数据
	 * 
	 * @param obj
	 */
	public static void add(Object[] obj) {
		String sql = "insert into marker_goods(name,price,stock) values(?,?,?) ";
		List param = new ArrayList<>();
		param.add(obj[1]);
		param.add(obj[2]);
		param.add(obj[3]);
		DbUtils.executeUpdate(sql, param);
	}

	/**
	 * 修改数据
	 * 
	 * @param id
	 * @param obj
	 */
	public static void update(int id, Object[] obj) {
		String sql = "update marker_goods set name=?,price=?,stock=? where id=? ";
		List param = new ArrayList<>();
		param.add(obj[1]);
		param.add(obj[2]);
		param.add(obj[3]);
		param.add(obj[0]);
		DbUtils.executeUpdate(sql, param);
	}
}
