import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, Badge, Button, Loading, Alert } from '../components/ui';
import { appointmentApi } from '../api';
import type { AppointmentStatus } from '@shared/appointment';

const statusMap: Record<AppointmentStatus, { label: string; variant: 'warning' | 'success' | 'danger' | 'info' | 'default' }> = {
  pending: { label: '待审核', variant: 'warning' },
  approved: { label: '已通过', variant: 'success' },
  rejected: { label: '已拒绝', variant: 'danger' },
  checked_in: { label: '已到访', variant: 'info' },
  checked_out: { label: '已离开', variant: 'default' },
  cancelled: { label: '已取消', variant: 'default' },
};

export default function Credential() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [credential, setCredential] = useState<any>(null);

  useEffect(() => {
    if (!id) return;
    appointmentApi.getCredential(id)
      .then((res) => setCredential(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading message="加载凭证..." />;
  if (!credential) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="py-12 text-center">
            <p className="text-gray-500 mb-4">未找到预约凭证</p>
            <Button onClick={() => navigate('/appointment')}>返回预约</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const status = statusMap[credential.status as AppointmentStatus] || statusMap.pending;
  const visitTime = credential.expectedVisitTime
    ? new Date(credential.expectedVisitTime).toLocaleString('zh-CN')
    : '-';

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">预约凭证</h1>
          <p className="text-sm text-gray-500 mt-1">请截图保存，到访时出示</p>
        </div>

        <Card className="border-2 border-blue-200">
          <CardHeader className="bg-blue-50 rounded-t-lg">
            <div className="flex items-center justify-between">
              <CardTitle>访客通行证</CardTitle>
              <Badge variant={status.variant}>{status.label}</Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="text-center mb-6">
              <div className="inline-block bg-gray-100 rounded-lg p-4">
                <div className="w-32 h-32 bg-white rounded flex items-center justify-center border-2 border-dashed border-gray-300">
                  <span className="text-4xl font-bold text-gray-400">QR</span>
                </div>
                <p className="text-xs text-gray-400 mt-2">预约二维码</p>
              </div>
            </div>

            <div className="space-y-3">
              <InfoRow label="预约编号" value={credential.appointmentNo} />
              <InfoRow label="访客姓名" value={credential.visitorName} />
              <InfoRow label="被访人" value={`${credential.visiteeName}（${credential.visiteeDepartment}）`} />
              <InfoRow label="预计来访时间" value={visitTime} />
              <InfoRow label="来访事由" value={credential.purpose} />
              <InfoRow label="随行人数" value={`${credential.companionCount} 人`} />
              {credential.actualArrivalTime && (
                <InfoRow label="实际到访" value={new Date(credential.actualArrivalTime).toLocaleString('zh-CN')} />
              )}
              {credential.actualLeaveTime && (
                <InfoRow label="实际离开" value={new Date(credential.actualLeaveTime).toLocaleString('zh-CN')} />
              )}
              {credential.rejectReason && (
                <Alert variant="error" title="拒绝原因">
                  {credential.rejectReason}
                </Alert>
              )}
            </div>

            <div className="mt-6 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => navigate('/appointment')}>
                继续预约
              </Button>
              <Button className="flex-1" onClick={() => window.print()}>
                打印凭证
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-900 text-right max-w-[60%]">{value}</span>
    </div>
  );
}
