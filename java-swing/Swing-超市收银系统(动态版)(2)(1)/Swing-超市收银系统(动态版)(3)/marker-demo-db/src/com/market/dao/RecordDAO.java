package com.market.dao;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

import com.market.util.DbUtils;

public class RecordDAO {
	// 表头列名，用于JTable中展示的表头，有多少列就写多少个字段在这里
	public static final Object[] columnNames = { "ID", "手机号", "姓名", "日期", "金额" };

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
		String sql = "select id,mobile,customer_name,created_time,amount from marker_record where 1=1 ";
		List param = new ArrayList<>();
		if (text != null && text.trim().length() > 0) {
			if (col == 1) {
				sql += "and mobile=?";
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
				Object[] obj = new Object[] { rs.getInt("id"), rs.getString("mobile"), rs.getString("customer_name"),
						rs.getString("created_time"), rs.getDouble("amount") };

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
	 * 添加数据
	 * 
	 * @param obj
	 */
	public static void add(Object[] obj) {
		String sql = "insert into marker_record(mobile,customer_name,created_time,amount) values(?,?,?,?) ";
		List param = new ArrayList<>();
		param.add(obj[1]);
		param.add(obj[2]);
		param.add(obj[3]);
		param.add(obj[4]);
		Connection connection = null;
		PreparedStatement ps = null;
		ResultSet rs = null;
		try {
			connection = DbUtils.open();
			ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
			if (param != null) {
				for (int i = 0; i < param.size(); i++) {
					ps.setObject(i + 1, param.get(i));
				}
			}
			ps.executeUpdate();
			rs = ps.getGeneratedKeys();
			if (rs.next()) {
				String sql2 = "insert into marker_record_detail(record_id,goods_id,goods_name,price,num) values(?,?,?,?,?) ";
				int recordId = rs.getInt(1);
				for (Object[] detail : CartDAO.data) {
					List param2 = new ArrayList<>();
					param2.add(recordId);
					param2.add(detail[0]);
					param2.add(detail[1]);
					param2.add(detail[2]);
					param2.add(detail[3]);
					DbUtils.executeUpdate(sql2, param2);
				}
			}
		} catch (Exception e) {
			e.printStackTrace();

		} finally {
			DbUtils.closeAll(connection, ps, rs);
		}

	}

	public static List<Object[]> getDetailList(int id) {
		List<Object[]> result = new ArrayList<>();
		String sql = "select goods_id,goods_name,price,num from marker_record_detail where record_id=? ";
		List param = new ArrayList<>();
		param.add(id);

		Connection connection = null;
		PreparedStatement ps = null;
		ResultSet rs = null;
		try {
			connection = DbUtils.open();
			ps = DbUtils.preparedStatement(sql, param, connection);
			rs = ps.executeQuery();
			while (rs.next()) {
				Object[] obj = new Object[] { rs.getInt("goods_id"), rs.getString("goods_name"), rs.getDouble("price"),
						rs.getInt("num") };

				result.add(obj);
			}

		} catch (Exception e) {
			e.printStackTrace();

		} finally {
			DbUtils.closeAll(connection, ps, rs);
		}
		return result;
	}

}
