public class Payment {
    public enum PaymentMethod {
        CASH("现金"),
        WECHAT("微信"),
        ALIPAY("支付宝"),
        BANK_CARD("银行卡");

        private final String displayName;

        PaymentMethod(String displayName) {
            this.displayName = displayName;
        }

        public String getDisplayName() {
            return displayName;
        }
    }

    private PaymentMethod method;
    private double amount;
    private double cashTendered; // 现金支付时的实收金额
    private double change; // 找零

    public Payment(PaymentMethod method, double amount) {
        this.method = method;
        this.amount = amount;
        this.cashTendered = 0;
        this.change = 0;
    }

    public PaymentMethod getMethod() {
        return method;
    }

    public void setMethod(PaymentMethod method) {
        this.method = method;
    }

    public double getAmount() {
        return amount;
    }

    public void setAmount(double amount) {
        this.amount = amount;
    }

    public double getCashTendered() {
        return cashTendered;
    }

    public void setCashTendered(double cashTendered) {
        this.cashTendered = cashTendered;
        this.change = cashTendered - amount;
    }

    public double getChange() {
        return change;
    }

    public boolean isCashPayment() {
        return method == PaymentMethod.CASH;
    }
}