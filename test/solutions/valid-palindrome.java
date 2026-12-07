import java.io.*;
import java.util.*;

public class Main {
    static boolean isPalindrome(String s) {
        String t = s.toLowerCase().replaceAll("[^a-z0-9]", "");
        return new StringBuilder(t).reverse().toString().equals(t);
    }

    // ---- input / output (already done for you) ----
    static BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
    static StringTokenizer st;

    static String next() throws IOException {
        while (st == null || !st.hasMoreTokens()) {
            String l = br.readLine();
            if (l == null) return "";
            st = new StringTokenizer(l);
        }
        return st.nextToken();
    }
    static int nextInt() throws IOException { return Integer.parseInt(next()); }
    static long nextLong() throws IOException { return Long.parseLong(next()); }
    static String nextLine() throws IOException {
        st = null;
        String l = br.readLine();
        return l == null ? "" : l;
    }

    public static void main(String[] args) throws IOException {
        String s = nextLine();
        boolean result = isPalindrome(s);
        System.out.println(result ? "true" : "false");
    }
}
