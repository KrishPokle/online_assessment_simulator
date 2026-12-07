#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> threeSum(vector<int>& nums) {
    vector<int> a = nums; sort(a.begin(), a.end());
    vector<vector<int>> r; int n = a.size();
    for (int i = 0; i < n; i++) { if (i && a[i] == a[i-1]) continue; int l = i + 1, h = n - 1;
      while (l < h) { int s = a[i] + a[l] + a[h]; if (s < 0) l++; else if (s > 0) h--; else { r.push_back({a[i], a[l], a[h]}); while (l < h && a[l] == a[l+1]) l++; while (l < h && a[h] == a[h-1]) h--; l++; h--; } } }
    return r;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int numsN;
    cin >> numsN;
    vector<int> nums(numsN);
    for (auto& x : nums) cin >> x;
    vector<vector<int>> result = threeSum(nums);
    for (auto& row : result) {
        for (size_t i = 0; i < row.size(); i++) cout << (i ? " " : "") << row[i];
        cout << "\n";
    }
    return 0;
}
