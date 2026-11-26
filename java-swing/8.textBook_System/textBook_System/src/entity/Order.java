package entity;

public class Order {
    private String orderId;
    private String classId; // 班级编号
    private String isbn; // 教材ISBN
    private int quantity; // 订购数量
    private String orderType; // 订单类型：班级订购、个人订购
    private String status; // 订单状态：待处理、已确认、已取消
    private String studentId; // 学生ID（个人订购时使用）

    public Order(String orderId, String classId, String isbn, int quantity, String orderType, String status, String studentId) {
        this.orderId = orderId;
        this.classId = classId;
        this.isbn = isbn;
        this.quantity = quantity;
        this.orderType = orderType;
        this.status = status;
        this.studentId = studentId;
    }

    // Getters and Setters
    public String getOrderId() {
        return orderId;
    }

    public void setOrderId(String orderId) {
        this.orderId = orderId;
    }

    public String getClassId() {
        return classId;
    }

    public void setClassId(String classId) {
        this.classId = classId;
    }

    public String getIsbn() {
        return isbn;
    }

    public void setIsbn(String isbn) {
        this.isbn = isbn;
    }

    public int getQuantity() {
        return quantity;
    }

    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    public String getOrderType() {
        return orderType;
    }

    public void setOrderType(String orderType) {
        this.orderType = orderType;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getStudentId() {
        return studentId;
    }

    public void setStudentId(String studentId) {
        this.studentId = studentId;
    }

    @Override
    public String toString() {
        return "Order{" +
                "orderId='" + orderId + '\'' +
                ", classId='" + classId + '\'' +
                ", isbn='" + isbn + '\'' +
                ", quantity=" + quantity +
                ", orderType='" + orderType + '\'' +
                ", status='" + status + '\'' +
                ", studentId='" + studentId + '\'' +
                '}';
    }
}