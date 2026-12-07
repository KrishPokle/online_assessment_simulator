import java.io.*;
import java.util.*;

public class Main {
    static String longestCommonPrefix(String[] words) {
        String p = words[0];
        for (String w : words) while (!w.startsWith(p)) p = p.substring(0, p.length() - 1);
        return p;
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
        String[] words = new String[nextInt()];
        for (int i = 0; i < words.length; i++) words[i] = next();
        String result = longestCommonPrefix(words);
        System.out.println(result);
    }
}
