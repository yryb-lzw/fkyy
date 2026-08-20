import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-300">404</h1>
        <p className="text-lg text-gray-500 mt-4">页面不存在</p>
        <Button className="mt-6" onClick={() => navigate('/appointment')}>返回首页</Button>
      </div>
    </div>
  );
}
