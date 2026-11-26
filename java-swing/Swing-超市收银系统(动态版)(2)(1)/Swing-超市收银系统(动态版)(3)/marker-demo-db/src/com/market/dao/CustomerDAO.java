package com.market.dao;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.List;

import com.market.util.DbUtils;

public class CustomerDAO {
	// 表头列名，用于JTable中展示的表头，有多少列就写多少个字段在这里
	public static final Object[] columnNames = { "ID", "手机号", "姓名", "积分" };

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
		String sql = "select id,mobile,name,score from marker_customer where 1=1 ";
		List param = new ArrayList<>();
		if (text != null && text.trim().length() > 0) {
			if (col == 1) {
				sql += " and mobile=?";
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
				Object[] obj = new Object[] { rs.getInt("id"), rs.getString("mobile"), rs.getString("name"),
						rs.getInt("score") };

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
		String sql = "select id,mobile,name,score from marker_customer where id=? ";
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
				Object[] obj = new Object[] { rs.getInt("id"), rs.getString("phone"), rs.getString("name"),
						rs.getInt("score") };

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
	 * 根据手机号查询
	 * 
	 * @param mobile
	 * @return
	 */
	public static Object[] findByMobile(String mobile) {
		String sql = "select id,mobile,name,score from marker_customer where mobile=? ";
		List param = new ArrayList<>();
		param.add(mobile);

		Connection connection = null;
		PreparedStatement ps = null;
		ResultSet rs = null;
		try {
			connection = DbUtils.open();
			ps = DbUtils.preparedStatement(sql, param, connection);
			rs = ps.executeQuery();
			if (rs.next()) {
				Object[] obj = new Object[] { rs.getInt("id"), rs.getString("mobile"), rs.getString("name"),
						rs.getInt("score") };

				return obj;
			}
		} catch (Exception e) {
			e.printStackTrace();

		} finally {
			DbUtils.closeAll(connection, ps, rs);
		}
		return null;
	}

	/**
	 * 添加数据
	 * 
	 * @param obj
	 */
	public static void add(Object[] obj) {
		String sql = "insert into marker_customer(mobile,name,score) values(?,?,0) ";
		List param = new ArrayList<>();
		param.add(obj[1]);
		param.add(obj[2]);

		DbUtils.executeUpdate(sql, param);
	}

	/**
	 * 修改数据
	 * 
	 * @param id
	 * @param obj
	 */
	public static void update(int id, Object[] obj) {
		String sql = "update marker_customer set score=? where id=? ";
		List param = new ArrayList<>();
		param.add(obj[3]);
		param.add(obj[0]);
		DbUtils.executeUpdate(sql, param);
	}
}
