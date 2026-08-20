import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Loading, Badge } from '../../components/ui';
import { statisticsApi } from '../../api';
import type { StatisticsOverview, TrendItem, PurposeDistributionItem, TopVisiteeItem } from '@shared/statistics';

export default function Statistics() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<StatisticsOverview | null>(null);
  const [trend, setTrend] = useState<TrendItem[]>([]);
  const [purpose, setPurpose] = useState<PurposeDistributionItem[]>([]);
  const [topVisitees, setTopVisitees] = useState<TopVisiteeItem[]>([]);

  useEffect(() => {
    Promise.all([
      statisticsApi.getOverview(),
      statisticsApi.getVisitTrend('day'),
      statisticsApi.getPurposeDistribution(),
      statisticsApi.getTopVisitees(),
    ])
      .then(([ov, tr, pu, tv]) => {
        setOverview(ov);
        setTrend(tr.items || []);
        setPurpose(pu.items || []);
        setTopVisitees(tv.items || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading message="加载统计数据..." />;

  const maxTrend = Math.max(...trend.map((t) => t.count), 1);
  const maxPurpose = Math.max(...purpose.map((p) => p.count), 1);

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-4">数据统计</h2>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="今日访问" value={overview?.todayVisits || 0} color="blue" />
        <StatCard label="本月访问" value={overview?.monthVisits || 0} color="green" />
        <StatCard label="审批通过率" value={`${overview?.approvalRate || 0}%`} color="amber" />
        <StatCard label="平均访问时长" value={`${overview?.averageVisitDurationMinutes || 0}分钟`} color="purple" />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>近7天访问趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between h-48 gap-2">
              {trend.length === 0 ? (
                <p className="text-sm text-gray-400 text-center w-full py-8">暂无数据</p>
              ) : (
                trend.map((item) => (
                  <div key={item.date} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-xs text-gray-500">{item.count}</span>
                    <div
                      className="w-full bg-blue-500 rounded-t transition-all"
                      style={{ height: `${(item.count / maxTrend) * 100}%`, minHeight: '4px' }}
                    />
                    <span className="text-xs text-gray-400">{item.date.slice(5)}</span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>来访事由分布</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {purpose.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">暂无数据</p>
              ) : (
                purpose.map((item, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600 truncate max-w-[70%]" title={item.purpose}>{item.purpose}</span>
                      <span className="text-gray-400">{item.count} 次</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500 rounded-full transition-all"
                        style={{ width: `${(item.count / maxPurpose) * 100}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>被访人排行 TOP 10</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {topVisitees.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">暂无数据</p>
            ) : (
              topVisitees.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    idx < 3 ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {idx + 1}
                  </span>
                  <div className="flex-1">
                    <span className="text-sm font-medium text-gray-800">{item.visiteeName}</span>
                    <span className="text-xs text-gray-400 ml-2">{item.department}</span>
                  </div>
                  <Badge variant="info">{item.count} 次</Badge>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number | string; color: string }) {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
    green: 'bg-green-50 text-green-700 border-green-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    purple: 'bg-purple-50 text-purple-700 border-purple-100',
  };
  return (
    <Card className={`border ${colorMap[color]}`}>
      <CardContent className="py-5">
        <p className="text-sm opacity-80">{label}</p>
        <p className="text-2xl font-bold mt-1">{value}</p>
      </CardContent>
    </Card>
  );
}
