import { getServerSession } from 'next-auth';
import { options } from '@/app/api/auth/[...nextauth]/options';
const DashboardPage = async () => {
  const sessions = await getServerSession(options);
  console.log(sessions, 111);
  return <div>测试DashboardPage</div>;
};
export default DashboardPage;
