import java.io.*;
import java.util.*;

public class Main {
    static boolean canFinish(int numCourses, int[][] prerequisites) {
        List<List<Integer>> adj = new ArrayList<>(); int[] deg = new int[numCourses];
        for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
        for (int[] p : prerequisites) { adj.get(p[1]).add(p[0]); deg[p[0]]++; }
        ArrayDeque<Integer> q = new ArrayDeque<>(); for (int i = 0; i < numCourses; i++) if (deg[i] == 0) q.add(i);
        int seen = 0; while (!q.isEmpty()) { int u = q.poll(); seen++; for (int v : adj.get(u)) if (--deg[v] == 0) q.add(v); }
        return seen == numCourses;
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
        int numCourses = nextInt();
        int[][] prerequisites = new int[nextInt()][2];
        for (int[] p : prerequisites) { p[0] = nextInt(); p[1] = nextInt(); }
        boolean result = canFinish(numCourses, prerequisites);
        System.out.println(result ? "true" : "false");
    }
}
