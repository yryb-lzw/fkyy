import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button, Input, Select, Textarea, Card, CardContent, CardHeader, CardTitle, Alert, Loading } from '../components/ui';
import { appointmentApi, visiteeApi, visitRuleApi } from '../api';
import type { VisiteeOption } from '@shared/visitee';
import type { VisitRule } from '@shared/visit-rule';

export default function Appointment() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [visitees, setVisitees] = useState<VisiteeOption[]>([]);
  const [rule, setRule] = useState<VisitRule | null>(null);
  const [form, setForm] = useState({
    visitorName: '',
    idCard: '',
    phone: '',
    visiteeId: '',
    purpose: '',
    visitDate: '',
    visitTime: '',
    companionCount: 0,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    Promise.all([visiteeApi.getOptions(), visitRuleApi.get()])
      .then(([visiteeRes, ruleRes]) => {
        setVisitees(visiteeRes.data || []);
        setRule(ruleRes);
      })
      .catch(() => toast.error('加载配置失败'))
      .finally(() => setLoading(false));
  }, []);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.visitorName.trim()) newErrors.visitorName = '请输入访客姓名';
    if (!form.idCard.trim()) newErrors.idCard = '请输入身份证号';
    else if (!/^\d{17}[\dXx]$/.test(form.idCard.trim())) newErrors.idCard = '身份证号格式不正确';
    if (!form.phone.trim()) newErrors.phone = '请输入手机号';
    else if (!/^1[3-9]\d{9}$/.test(form.phone.trim())) newErrors.phone = '手机号格式不正确';
    if (!form.visiteeId) newErrors.visiteeId = '请选择被访人';
    if (!form.purpose.trim()) newErrors.purpose = '请填写来访事由';
    if (!form.visitDate) newErrors.visitDate = '请选择来访日期';
    if (!form.visitTime) newErrors.visitTime = '请选择来访时间';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const expectedVisitTime = `${form.visitDate}T${form.visitTime}:00`;
      const res = await appointmentApi.create({
        visitorName: form.visitorName.trim(),
        idCard: form.idCard.trim(),
        phone: form.phone.trim(),
        visiteeId: form.visiteeId,
        purpose: form.purpose.trim(),
        expectedVisitTime,
        companionCount: Number(form.companionCount) || 0,
      });
      toast.success('预约提交成功');
      navigate(`/credential/${res.id}`);
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || '提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading message="加载中..." />;

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">外来人员访问预约</h1>
          <p className="text-sm text-gray-500 mt-1">请如实填写预约信息，提交后等待审核</p>
        </div>

        {rule && (
          <Alert variant="info" className="mb-4">
            <div className="text-xs space-y-1">
              <p>访问时间：{rule.visitStartTime} - {rule.visitEndTime}</p>
              <p>每日最多 {rule.dailyMaxVisitors} 人，最多可提前 {rule.maxAdvanceDays} 天预约</p>
              <p>随行人数最多 {rule.maxCompanions} 人，需携带有效身份证件</p>
            </div>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>预约信息</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="访客姓名"
                  required
                  value={form.visitorName}
                  onChange={(e) => setForm({ ...form, visitorName: e.target.value })}
                  error={errors.visitorName}
                  placeholder="请输入姓名"
                />
                <Input
                  label="手机号"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  error={errors.phone}
                  placeholder="请输入手机号"
                  maxLength={11}
                />
              </div>

              <Input
                label="身份证号"
                required
                value={form.idCard}
                onChange={(e) => setForm({ ...form, idCard: e.target.value })}
                error={errors.idCard}
                placeholder="请输入18位身份证号"
                maxLength={18}
              />

              <div className="grid grid-cols-2 gap-4">
                <Select
                  label="被访人"
                  required
                  value={form.visiteeId}
                  onChange={(e) => setForm({ ...form, visiteeId: e.target.value })}
                  error={errors.visiteeId}
                  options={visitees.map((v) => ({ value: v.id, label: `${v.name} - ${v.department}` }))}
                  placeholder="请选择被访人"
                />
                <Input
                  label="随行人数"
                  type="number"
                  min={0}
                  value={form.companionCount}
                  onChange={(e) => setForm({ ...form, companionCount: Number(e.target.value) })}
                  placeholder="不含本人"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="来访日期"
                  required
                  type="date"
                  value={form.visitDate}
                  onChange={(e) => setForm({ ...form, visitDate: e.target.value })}
                  error={errors.visitDate}
                />
                <Input
                  label="来访时间"
                  required
                  type="time"
                  value={form.visitTime}
                  onChange={(e) => setForm({ ...form, visitTime: e.target.value })}
                  error={errors.visitTime}
                />
              </div>

              <Textarea
                label="来访事由"
                required
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                error={errors.purpose}
                placeholder="请详细说明来访事由"
                rows={3}
              />

              <div className="flex gap-3 pt-2">
                <Button type="submit" loading={submitting} className="flex-1">
                  提交预约
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate('/admin')}>
                  管理端
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
