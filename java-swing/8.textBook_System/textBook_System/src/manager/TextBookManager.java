package manager;

import entity.TextBook;

import java.util.ArrayList;
import java.util.List;

public class TextBookManager {
    private List<TextBook> textBooks;

    public TextBookManager() {
        this.textBooks = new ArrayList<>();
        // 初始化一些示例数据
        textBooks.add(new TextBook("978-7-111-22334-5", "Java程序设计", "张三", "机械工业出版社", "第3版", 59.0, 100));
        textBooks.add(new TextBook("978-7-121-33445-6", "数据结构与算法", "李四", "电子工业出版社", "第2版", 65.0, 80));
        textBooks.add(new TextBook("978-7-302-44556-7", "操作系统原理", "王五", "清华大学出版社", "第1版", 72.0, 60));
    }

    public void addTextBook(TextBook textBook) {
        textBooks.add(textBook);
    }

    public void removeTextBook(String isbn) {
        textBooks.removeIf(book -> book.getIsbn().equals(isbn));
    }

    public void updateTextBook(TextBook updatedBook) {
        for (int i = 0; i < textBooks.size(); i++) {
            if (textBooks.get(i).getIsbn().equals(updatedBook.getIsbn())) {
                textBooks.set(i, updatedBook);
                break;
            }
        }
    }

    public TextBook findTextBookByIsbn(String isbn) {
        for (TextBook book : textBooks) {
            if (book.getIsbn().equals(isbn)) {
                return book;
            }
        }
        return null;
    }

    public List<TextBook> getAllTextBooks() {
        return new ArrayList<>(textBooks);
    }

    public List<TextBook> searchTextBooks(String keyword) {
        List<TextBook> result = new ArrayList<>();
        for (TextBook book : textBooks) {
            if (book.getTitle().contains(keyword) || 
                book.getAuthor().contains(keyword) || 
                book.getPublisher().contains(keyword) ||
                book.getIsbn().contains(keyword)) {
                result.add(book);
            }
        }
        return result;
    }

    public void updateStock(String isbn, int newStock) {
        TextBook book = findTextBookByIsbn(isbn);
        if (book != null) {
            book.setStock(newStock);
        }
    }

    public void reduceStock(String isbn, int quantity) {
        TextBook book = findTextBookByIsbn(isbn);
        if (book != null) {
            int currentStock = book.getStock();
            if (currentStock >= quantity) {
                book.setStock(currentStock - quantity);
            }
        }
    }
}