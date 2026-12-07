import java.io.*;
import java.util.*;

public class Main {
    static int[] mergeKLists(int[][] lists) {
        return Arrays.stream(lists).flatMapToInt(Arrays::stream).sorted().toArray();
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
        int[][] lists = new int[nextInt()][];
        for (int i = 0; i < lists.length; i++) {
            lists[i] = new int[nextInt()];
            for (int j = 0; j < lists[i].length; j++) lists[i][j] = nextInt();
        }
        int[] result = mergeKLists(lists);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < result.length; i++) sb.append(i > 0 ? " " : "").append(result[i]);
        System.out.println(sb);
    }
}
