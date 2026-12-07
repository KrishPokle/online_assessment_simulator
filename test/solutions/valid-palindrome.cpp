#include <bits/stdc++.h>
using namespace std;

bool isPalindrome(string& s) {
    string t;
    for (char c : s) if (isalnum((unsigned char)c)) t += tolower(c);
    return t == string(t.rbegin(), t.rend());
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    getline(cin, s);
    if (!s.empty() && s.back() == '\r') s.pop_back();
    bool result = isPalindrome(s);
    cout << (result ? "true" : "false") << "\n";
    return 0;
}
