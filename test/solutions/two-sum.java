import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        long t = Long.parseLong(br.readLine().trim());
        HashMap<Long, Integer> seen = new HashMap<>();
        for (int j = 0; j < n; j++) {
            long v = Long.parseLong(st.nextToken());
            Integer i = seen.get(t - v);
            if (i != null) { System.out.println(i + " " + j); return; }
            seen.putIfAbsent(v, j);
        }
    }
}
