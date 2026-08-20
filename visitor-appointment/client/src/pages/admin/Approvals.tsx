import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import {
  Card, CardContent, Button, Badge, Modal, Textarea,
  Table, TableHeader, TableRow, TableHead, TableBody, TableCell, EmptyState, Pagination, Loading,
} from '../../components/ui';
import { adminAppointmentApi } from '../../api';
import type { Appointment, AppointmentStatus } from '@shared/appointment';

const statusMap: Record<AppointmentStatus, { label: string; variant: 'warning' | 'success' | 'danger' | 'info' | 'default' }> = {
  pending: { label: '待审核', variant: 'warning' },
  approved: { label: '已通过', variant: 'success' },
  rejected: { label: '已拒绝', variant: 'danger' },
  checked_in: { label: '已到访', variant: 'info' },
  checked_out: { label: '已离开', variant: 'default' },
  cancelled: { label: '已取消', variant: 'default' },
};

export default function Approvals() {
  const [loading, setLoading] = useState(true);
  const [list, setList] = useState<Appointment[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 10;
  const [detail, setDetail] = useState<Appointment | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminAppointmentApi.getList({ page, pageSize, status: 'pending' });
      setList(res.items || []);
      setTotal(res.total || 0);
    } catch {
      toast.error('加载失败');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchList(); }, [fetchList]);

  const handleApprove = async (item: Appointment) => {
    setActionLoading(true);
    try {
      await adminAppointmentApi.approve(item.id, { approved: true });
      toast.success('已通过');
      fetchList();
    } catch {
      toast.error('操作失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!detail) return;
    if (!rejectReason.trim()) {
      toast.error('请填写拒绝原因');
      return;
    }
    setActionLoading(true);
    try {
      await adminAppointmentApi.approve(detail.id, { approved: false, rejectReason: rejectReason.trim() });
      toast.success('已拒绝');
      setRejectOpen(false);
      setRejectReason('');
      setDetail(null);
      fetchList();
    } catch {
      toast.error('操作失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckIn = async (item: Appointment) => {
    setActionLoading(true);
    try {
      await adminAppointmentApi.checkIn(item.id);
      toast.success('已签到');
      fetchList();
    } catch {
      toast.error('操作失败');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900">预约审批</h2>
        <Badge variant="warning">待审核 {total} 条</Badge>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <Loading />
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>预约编号</TableHead>
                    <TableHead>访客</TableHead>
                    <TableHead>被访人</TableHead>
                    <TableHead>预计来访</TableHead>
                    <TableHead>事由</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {list.length === 0 ? (
                    <EmptyState message="暂无待审核预约" colSpan={7} />
                  ) : (
                    list.map((item) => {
                      const st = statusMap[item.status];
                      return (
                        <TableRow key={item.id}>
                          <TableCell className="font-mono text-xs">{item.appointmentNo}</TableCell>
                          <TableCell>
                            <div className="font-medium">{item.visitorName}</div>
                            <div className="text-xs text-gray-400">{item.phone}</div>
                          </TableCell>
                          <TableCell>{item.visiteeName}</TableCell>
                          <TableCell className="text-xs">
                            {item.expectedVisitTime ? new Date(item.expectedVisitTime).toLocaleString('zh-CN') : '-'}
                          </TableCell>
                          <TableCell className="text-xs max-w-[150px] truncate" title={item.purpose}>{item.purpose}</TableCell>
                          <TableCell><Badge variant={st.variant}>{st.label}</Badge></TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button size="sm" variant="outline" onClick={() => setDetail(item)}>详情</Button>
                              {item.status === 'pending' && (
                                <>
                                  <Button size="sm" onClick={() => handleApprove(item)} loading={actionLoading}>通过</Button>
                                  <Button size="sm" variant="danger" onClick={() => { setDetail(item); setRejectOpen(true); }}>拒绝</Button>
                                </>
                              )}
                              {item.status === 'approved' && (
                                <Button size="sm" variant="outline" onClick={() => handleCheckIn(item)}>签到</Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
              <Pagination currentPage={page} totalPages={Math.ceil(total / pageSize)} totalItems={total} pageSize={pageSize} onPageChange={setPage} />
            </>
          )}
        </CardContent>
      </Card>

      <Modal open={!!detail && !rejectOpen} onClose={() => setDetail(null)} title="预约详情" width="max-w-xl">
        {detail && (
          <div className="space-y-3">
            <DetailRow label="预约编号" value={detail.appointmentNo} />
            <DetailRow label="访客姓名" value={detail.visitorName} />
            <DetailRow label="手机号" value={detail.phone} />
            {detail.idCard && <DetailRow label="身份证号" value={detail.idCard} />}
            <DetailRow label="被访人" value={`${detail.visiteeName}（${detail.visiteeDepartment}）`} />
            <DetailRow label="预计来访时间" value={detail.expectedVisitTime ? new Date(detail.expectedVisitTime).toLocaleString('zh-CN') : '-'} />
            <DetailRow label="来访事由" value={detail.purpose} />
            <DetailRow label="随行人数" value={`${detail.companionCount} 人`} />
            {detail.actualArrivalTime && <DetailRow label="实际到访" value={new Date(detail.actualArrivalTime).toLocaleString('zh-CN')} />}
            {detail.actualLeaveTime && <DetailRow label="实际离开" value={new Date(detail.actualLeaveTime).toLocaleString('zh-CN')} />}
            {detail.rejectReason && <DetailRow label="拒绝原因" value={detail.rejectReason} />}
          </div>
        )}
      </Modal>

      <Modal open={rejectOpen} onClose={() => { setRejectOpen(false); setRejectReason(''); }} title="拒绝预约" width="max-w-md">
        <Textarea label="拒绝原因" required value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="请填写拒绝原因" rows={3} />
        <div className="flex justify-end gap-3 mt-4">
          <Button variant="outline" onClick={() => { setRejectOpen(false); setRejectReason(''); }}>取消</Button>
          <Button variant="danger" onClick={handleReject} loading={actionLoading}>确认拒绝</Button>
        </div>
      </Modal>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-100">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-900 text-right max-w-[60%]">{value}</span>
    </div>
  );
}
