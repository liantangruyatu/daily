import java.time.LocalDate;

public class Product {
    private String barcode;
    private String name;
    private String category;
    private double price;
    private double costPrice; // 进价
    private double promoPrice; // 促销价
    private int stock;
    private LocalDate expiryDate;
    private boolean onPromotion;

    public Product(String barcode, String name, String category, double price, int stock) {
        this.barcode = barcode;
        this.name = name;
        this.category = category;
        this.price = price;
        this.costPrice = price * 0.8; // 默认进价为售价的80%
        this.promoPrice = price;
        this.stock = stock;
        this.onPromotion = false;
    }

    // Getters and Setters
    public String getBarcode() {
        return barcode;
    }

    public void setBarcode(String barcode) {
        this.barcode = barcode;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public double getPrice() {
        return onPromotion ? promoPrice : price;
    }

    public void setPrice(double price) {
        this.price = price;
    }

    public double getCostPrice() {
        return costPrice;
    }

    public void setCostPrice(double costPrice) {
        this.costPrice = costPrice;
    }

    public double getPromoPrice() {
        return promoPrice;
    }

    public void setPromoPrice(double promoPrice) {
        this.promoPrice = promoPrice;
    }

    public int getStock() {
        return stock;
    }

    public void setStock(int stock) {
        this.stock = stock;
    }

    public LocalDate getExpiryDate() {
        return expiryDate;
    }

    public void setExpiryDate(LocalDate expiryDate) {
        this.expiryDate = expiryDate;
    }

    public boolean isOnPromotion() {
        return onPromotion;
    }

    public void setOnPromotion(boolean onPromotion) {
        this.onPromotion = onPromotion;
    }

    @Override
    public String toString() {
        return String.format("%s - %s (¥%.2f)", barcode, name, getPrice());
    }
}