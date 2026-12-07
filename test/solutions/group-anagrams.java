import java.io.*;
import java.util.*;

public class Main {
    static List<List<String>> groupAnagrams(String[] words) {
        TreeMap<String, List<String>> m = new TreeMap<>();
        for (String w : words) { char[] c = w.toCharArray(); Arrays.sort(c); m.computeIfAbsent(new String(c), k -> new ArrayList<>()).add(w); }
        List<List<String>> res = new ArrayList<>();
        for (List<String> g : m.values()) { Collections.sort(g); res.add(g); }
        res.sort((a, b) -> a.get(0).compareTo(b.get(0)));
        return res;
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
        List<List<String>> result = groupAnagrams(words);
        StringBuilder sb = new StringBuilder();
        for (List<String> row : result) sb.append(String.join(" ", row)).append('\n');
        System.out.print(sb);
    }
}
