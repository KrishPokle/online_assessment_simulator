#include <bits/stdc++.h>
using namespace std;

int orangesRotting(vector<vector<int>>& grid) {
    int r = grid.size(), c = grid[0].size(), fresh = 0, mins = 0; vector<pair<int,int>> q;
    for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) { if (grid[i][j] == 2) q.push_back({i, j}); else if (grid[i][j] == 1) fresh++; }
    int dy[] = {1,-1,0,0}, dx[] = {0,0,1,-1};
    while (!q.empty() && fresh) { vector<pair<int,int>> nx; for (auto [i, j] : q) for (int d = 0; d < 4; d++) { int y = i + dy[d], x = j + dx[d];
        if (y >= 0 && x >= 0 && y < r && x < c && grid[y][x] == 1) { grid[y][x] = 2; fresh--; nx.push_back({y, x}); } } q = nx; mins++; }
    return fresh ? -1 : mins;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int r, c;
    cin >> r >> c;
    vector<vector<int>> grid(r, vector<int>(c));
    for (auto& row : grid) for (auto& x : row) cin >> x;
    int result = orangesRotting(grid);
    cout << result << "\n";
    return 0;
}
