import java.io.*;
import java.util.*;

public class Main {
    static List<List<Integer>> threeSum(int[] nums) {
        int[] a = nums.clone(); Arrays.sort(a); int n = a.length;
        List<List<Integer>> r = new ArrayList<>();
        for (int i = 0; i < n; i++) { if (i > 0 && a[i] == a[i-1]) continue; int l = i + 1, h = n - 1;
          while (l < h) { int s = a[i] + a[l] + a[h]; if (s < 0) l++; else if (s > 0) h--; else { r.add(Arrays.asList(a[i], a[l], a[h])); while (l < h && a[l] == a[l+1]) l++; while (l < h && a[h] == a[h-1]) h--; l++; h--; } } }
        return r;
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
        int[] nums = new int[nextInt()];
        for (int i = 0; i < nums.length; i++) nums[i] = nextInt();
        List<List<Integer>> result = threeSum(nums);
        StringBuilder sb = new StringBuilder();
        for (List<Integer> row : result) {
            for (int i = 0; i < row.size(); i++) sb.append(i > 0 ? " " : "").append(row.get(i));
            sb.append('\n');
        }
        System.out.print(sb);
    }
}
