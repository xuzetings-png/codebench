import java.io.*;
import java.util.*;

class Driver {
    public static void main(String[] argv) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String line;
        while ((line = in.readLine()) != null) {
            StringTokenizer tokens = new StringTokenizer(line, "[],");
            int n = Integer.parseInt(tokens.nextToken());
            INPUT
            try {
                long start = System.nanoTime();
                long answer = Solution.CALL;
                long elapsed = System.nanoTime() - start;
                System.out.println(answer + " " + elapsed);
            } catch (Exception ex) {
                System.out.println("error " + ex.getClass().getSimpleName());
            }
        }
    }
}
