package nuc.ss.chap08.Books;

public class Book {
    private String id;
    private String name;
    private String author;
    private float price;
    private int number;

    public Book(String id, String name, String author, float price, int number) {
        this.id = id;
        this.name = name;
        this.author = author;
        this.price = price;
        this.number = number;
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getAuthor() {
        return author;
    }

    public float getPrice() {
        return price;
    }

    public int getNumber() {
        return number;
    }
}