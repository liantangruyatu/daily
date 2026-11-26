package com.market.dao;

import java.util.ArrayList;
import java.util.List;

public class CartDAO {
	public static Object[] columnNames = new Object[] { "商品编号", "商品名", "单价", "数量" };
	// 存储数据，用于模拟数据库中的表
	public static final List<Object[]> data = new ArrayList<>();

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
	 * 根据主键查询
	 * 
	 * @param id
	 * @return
	 */
	public static Object[] findById(int id) {
		for (Object[] d : data) {
			if ((int) d[0] == id) {
				return d;
			}
		}
		return null;
	}

	/**
	 * 添加数据
	 * 
	 * @param obj
	 */
	public static void add(Object[] obj) {
		data.add(obj);
	}

	/**
	 * 修改数据
	 * 
	 * @param id
	 * @param obj
	 */
	public static void update(int id, Object[] obj) {
		for (int i = 0; i < data.size(); i++) {
			if ((int) data.get(i)[0] == id) {
				if ((int) obj[3] > 0) {
					data.set(i, obj);
				} else {
					data.remove(i);
				}
				break;
			}
		}
	}

	/**
	 * 删除数据
	 * 
	 * @param id
	 */
	public static void remove(int id) {
		for (int i = 0; i < data.size(); i++) {
			if ((int) data.get(i)[0] == id) {
				data.remove(i);
				break;
			}
		}
	}

	
}
