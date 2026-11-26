package manager;

import entity.Order;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class OrderManager {
    private List<Order> orders;

    public OrderManager() {
        this.orders = new ArrayList<>();
        // 初始化一些示例数据
        orders.add(new Order("ORD001", "CS2021-1", "978-7-111-22334-5", 40, "班级订购", "已确认", null));
        orders.add(new Order("ORD002", "CS2021-2", "978-7-121-33445-6", 38, "班级订购", "已确认", null));
    }

    public String generateOrderId() {
        return "ORD" + String.format("%03d", orders.size() + 1);
    }

    public void addOrder(Order order) {
        orders.add(order);
    }

    public void removeOrder(String orderId) {
        orders.removeIf(order -> order.getOrderId().equals(orderId));
    }

    public void updateOrder(Order updatedOrder) {
        for (int i = 0; i < orders.size(); i++) {
            if (orders.get(i).getOrderId().equals(updatedOrder.getOrderId())) {
                orders.set(i, updatedOrder);
                break;
            }
        }
    }

    public Order findOrderByOrderId(String orderId) {
        for (Order order : orders) {
            if (order.getOrderId().equals(orderId)) {
                return order;
            }
        }
        return null;
    }

    public List<Order> getAllOrders() {
        return new ArrayList<>(orders);
    }

    public List<Order> getOrdersByClassId(String classId) {
        List<Order> result = new ArrayList<>();
        for (Order order : orders) {
            if (order.getClassId().equals(classId)) {
                result.add(order);
            }
        }
        return result;
    }

    public List<Order> getOrdersByIsbn(String isbn) {
        List<Order> result = new ArrayList<>();
        for (Order order : orders) {
            if (order.getIsbn().equals(isbn)) {
                result.add(order);
            }
        }
        return result;
    }

    public void cancelOrder(String orderId) {
        Order order = findOrderByOrderId(orderId);
        if (order != null) {
            order.setStatus("已取消");
        }
    }

    public void confirmOrder(String orderId) {
        Order order = findOrderByOrderId(orderId);
        if (order != null) {
            order.setStatus("已确认");
        }
    }

    public int getTotalOrderedQuantityByIsbn(String isbn) {
        int total = 0;
        for (Order order : orders) {
            if (order.getIsbn().equals(isbn) && !"已取消".equals(order.getStatus())) {
                total += order.getQuantity();
            }
        }
        return total;
    }
}