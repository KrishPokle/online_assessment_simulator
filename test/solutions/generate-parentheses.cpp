#include <bits/stdc++.h>
using namespace std;

vector<string> generateParenthesis(int n) {
    vector<string> r;
    function<void(string, int, int)> go = [&](string s, int o, int c) { if ((int)s.size() == 2 * n) { r.push_back(s); return; } if (o < n) go(s + "(", o + 1, c); if (c < o) go(s + ")", o, c + 1); };
    go("", 0, 0);
    return r;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<string> result = generateParenthesis(n);
    for (auto& s : result) cout << s << "\n";
    return 0;
}
