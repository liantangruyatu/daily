package nuc.ss.chap08.Books;

public class BookDataSet {

    private static nuc.ss.chap08.Books.Book[] books = new nuc.ss.chap08.Books.Book[4];
    static {
        books[0] = new nuc.ss.chap08.Books.Book("b001","程序设计","耿祥义",45.4f,12);
        books[1] = new nuc.ss.chap08.Books.Book( "b002","离散数学","柳林",47.4f,12);
        books[2] = new nuc.ss.chap08.Books.Book("b003","数据结构","严蔚敏",45.4f,12);
        books[3] = new nuc.ss.chap08.Books.Book("b004","红楼梦","曹雪芹",55.4f,15);
    }

    public static Book[] getBooks() {
        return books;
    }
}