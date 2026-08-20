import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Card, CardContent, CardHeader, CardTitle, Button, Input, Loading, Tabs, Badge, Modal,
  Table, TableHeader, TableRow, TableHead, TableBody, TableCell, EmptyState,
} from '../../components/ui';
import { visitRuleApi, visiteeApi } from '../../api';
import type { VisitRule } from '@shared/visit-rule';
import type { Visitee } from '@shared/visitee';

export default function Settings() {
  const [loading, setLoading] = useState(true);
  const [rule, setRule] = useState<VisitRule | null>(null);
  const [saving, setSaving] = useState(false);
  const [visitees, setVisitees] = useState<Visitee[]>([]);
  const [visiteeLoading, setVisiteeLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Visitee | null>(null);
  const [form, setForm] = useState({ name: '', department: '', phone: '' });

  const loadRule = () => {
    visitRuleApi.getAdmin()
      .then((res) => setRule(res))
      .catch(() => toast.error('加载规则失败'))
      .finally(() => setLoading(false));
  };

  const loadVisitees = () => {
    setVisiteeLoading(true);
    visiteeApi.getList(1, 100)
      .then((res) => setVisitees(res.items || []))
      .catch(() => {})
      .finally(() => setVisiteeLoading(false));
  };

  useEffect(() => {
    loadRule();
    loadVisitees();
  }, []);

  const handleSaveRule = async () => {
    if (!rule) return;
    setSaving(true);
    try {
      await visitRuleApi.update({
        dailyMaxVisitors: Number(rule.dailyMaxVisitors),
        visitStartTime: rule.visitStartTime,
        visitEndTime: rule.visitEndTime,
        maxCompanions: Number(rule.maxCompanions),
        maxAdvanceDays: Number(rule.maxAdvanceDays),
      });
      toast.success('保存成功');
    } catch {
      toast.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', department: '', phone: '' });
    setModalOpen(true);
  };

  const openEdit = (v: Visitee) => {
    setEditing(v);
    setForm({ name: v.name, department: v.department, phone: v.phone });
    setModalOpen(true);
  };

  const handleSaveVisitee = async () => {
    if (!form.name.trim() || !form.department.trim() || !form.phone.trim()) {
      toast.error('请填写姓名、部门和电话');
      return;
    }
    try {
      if (editing) {
        await visiteeApi.update(editing.id, form);
        toast.success('更新成功');
      } else {
        await visiteeApi.create(form);
        toast.success('添加成功');
      }
      setModalOpen(false);
      loadVisitees();
    } catch {
      toast.error('保存失败');
    }
  };

  const handleDelete = async (v: Visitee) => {
    if (!confirm(`确定删除被访人「${v.name}」吗？`)) return;
    try {
      await visiteeApi.delete(v.id);
      toast.success('删除成功');
      loadVisitees();
    } catch {
      toast.error('删除失败');
    }
  };

  const handleToggleStatus = async (v: Visitee) => {
    try {
      await visiteeApi.update(v.id, { status: v.status === 'active' ? 'inactive' : 'active' });
      toast.success('状态已更新');
      loadVisitees();
    } catch {
      toast.error('操作失败');
    }
  };

  if (loading) return <Loading message="加载配置..." />;

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-4">系统设置</h2>

      <Tabs
        tabs={[
          {
            key: 'rule',
            label: '访问规则',
            content: rule && (
              <Card>
                <CardHeader>
                  <CardTitle>访问规则配置</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-w-xl">
                    <div className="grid grid-cols-2 gap-4">
                      <Input label="每日最大访客数" type="number" min={1} value={rule.dailyMaxVisitors} onChange={(e) => setRule({ ...rule, dailyMaxVisitors: Number(e.target.value) })} />
                      <Input label="最多随行人数" type="number" min={0} value={rule.maxCompanions} onChange={(e) => setRule({ ...rule, maxCompanions: Number(e.target.value) })} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Input label="访问开始时间" type="time" value={rule.visitStartTime} onChange={(e) => setRule({ ...rule, visitStartTime: e.target.value })} />
                      <Input label="访问结束时间" type="time" value={rule.visitEndTime} onChange={(e) => setRule({ ...rule, visitEndTime: e.target.value })} />
                    </div>
                    <Input label="最多可提前预约天数" type="number" min={1} value={rule.maxAdvanceDays} onChange={(e) => setRule({ ...rule, maxAdvanceDays: Number(e.target.value) })} />
                    <Button onClick={handleSaveRule} loading={saving}>保存规则</Button>
                  </div>
                </CardContent>
              </Card>
            ),
          },
          {
            key: 'visitee',
            label: '被访人管理',
            content: (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>被访人列表</CardTitle>
                  <Button size="sm" onClick={openAdd}>+ 添加被访人</Button>
                </CardHeader>
                <CardContent className="p-0">
                  {visiteeLoading ? (
                    <Loading />
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>姓名</TableHead>
                          <TableHead>部门</TableHead>
                          <TableHead>电话</TableHead>
                          <TableHead>状态</TableHead>
                          <TableHead className="text-right">操作</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {visitees.length === 0 ? (
                          <EmptyState message="暂无被访人" colSpan={5} />
                        ) : (
                          visitees.map((v) => (
                            <TableRow key={v.id}>
                              <TableCell className="font-medium">{v.name}</TableCell>
                              <TableCell>{v.department}</TableCell>
                              <TableCell className="text-gray-500">{v.phone}</TableCell>
                              <TableCell>
                                <button onClick={() => handleToggleStatus(v)}>
                                  <Badge variant={v.status === 'active' ? 'success' : 'default'}>
                                    {v.status === 'active' ? '启用' : '停用'}
                                  </Badge>
                                </button>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button size="sm" variant="outline" onClick={() => openEdit(v)}>编辑</Button>
                                  <Button size="sm" variant="danger" onClick={() => handleDelete(v)}>删除</Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            ),
          },
        ]}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? '编辑被访人' : '添加被访人'} width="max-w-md">
        <div className="space-y-4">
          <Input label="姓名" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="请输入姓名" />
          <Input label="部门" required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="请输入部门" />
          <Input label="电话" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="请输入联系电话" />
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="outline" onClick={() => setModalOpen(false)}>取消</Button>
          <Button onClick={handleSaveVisitee}>{editing ? '保存' : '添加'}</Button>
        </div>
      </Modal>
    </div>
  );
}
