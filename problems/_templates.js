'use strict';

// Shared starter-code snippets.

const JAVA_READER = `    static BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
    static StringTokenizer st;

    static String next() throws IOException {
        while (st == null || !st.hasMoreTokens()) {
            String line = br.readLine();
            if (line == null) return null;
            st = new StringTokenizer(line);
        }
        return st.nextToken();
    }
    static int nextInt() throws IOException { return Integer.parseInt(next()); }
    static long nextLong() throws IOException { return Long.parseLong(next()); }`;

const JAVA_IMPORTS = 'import java.io.*;\nimport java.util.*;';

// Turns an array of numbers into a space-separated line.
const line = (arr) => arr.join(' ');

module.exports = { JAVA_READER, JAVA_IMPORTS, line };
