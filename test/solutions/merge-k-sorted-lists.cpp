#include <bits/stdc++.h>
using namespace std;

vector<int> mergeKLists(vector<vector<int>>& lists) {
    vector<int> r;
    for (auto& l : lists) r.insert(r.end(), l.begin(), l.end());
    sort(r.begin(), r.end());
    return r;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int listsN;
    cin >> listsN;
    vector<vector<int>> lists(listsN);
    for (auto& l : lists) {
        int len;
        cin >> len;
        l.resize(len);
        for (auto& x : l) cin >> x;
    }
    vector<int> result = mergeKLists(lists);
    for (size_t i = 0; i < result.size(); i++) cout << (i ? " " : "") << result[i];
    cout << "\n";
    return 0;
}
