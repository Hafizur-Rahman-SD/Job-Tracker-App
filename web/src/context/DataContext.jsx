import { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_DEMO_JOBS,
  INITIAL_DEMO_INTERVIEWS,
  INITIAL_DEMO_COURSES,
  INITIAL_ADMIN_USERS,
  INITIAL_ACTIVITY_LOGS,
} from '../data/demoData';
import { useAuth } from './AuthContext';
import { apiRequest } from '../lib/apiClient';

const DataContext = createContext();

export function DataProvider({ children }) {
  const { user, isDemo, isAdmin } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [courses, setCourses] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [systemHealth, setSystemHealth] = useState(null);
  const [globalRecords, setGlobalRecords] = useState({ jobs: [], courses: [] });
  const [dataLoading, setDataLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setJobs([]);
      setInterviews([]);
      setCourses([]);
      setAdminUsers([]);
      setLogs([]);
      setSystemHealth(null);
      setGlobalRecords({ jobs: [], courses: [] });
      return;
    }

    if (isDemo) {
      setJobs(INITIAL_DEMO_JOBS);
      setInterviews(INITIAL_DEMO_INTERVIEWS);
      setCourses(INITIAL_DEMO_COURSES);
      setAdminUsers(INITIAL_ADMIN_USERS);
      setLogs(INITIAL_ACTIVITY_LOGS);
      setSystemHealth(null);
      setGlobalRecords({
        jobs: INITIAL_DEMO_JOBS.map((j) => ({ ...j, user_email: 'demo@trackflow.dev' })),
        courses: INITIAL_DEMO_COURSES.map((c) => ({ ...c, user_email: 'demo@trackflow.dev' })),
      });
      return;
    }

    // Real user: clear any previous state first so demo data never leaks
    setJobs([]);
    setInterviews([]);
    setCourses([]);
    setAdminUsers([]);
    setLogs([]);
    setGlobalRecords({ jobs: [], courses: [] });

    const loadAll = async () => {
      setDataLoading(true);
      try {
        const [jobsData, ivData, crsData] = await Promise.all([
          apiRequest('/api/jobs'),
          apiRequest('/api/interviews'),
          apiRequest('/api/courses'),
        ]);
        setJobs(jobsData || []);
        setInterviews(ivData || []);
        setCourses(crsData || []);

        if (isAdmin) {
          const [usersData, logsData, healthData, recordsData] = await Promise.all([
            apiRequest('/api/admin/users'),
            apiRequest('/api/admin/logs'),
            apiRequest('/api/admin/system-health'),
            apiRequest('/api/admin/records'),
          ]);
          setAdminUsers(usersData || []);
          setLogs(logsData || []);
          setSystemHealth(healthData || null);
          setGlobalRecords(recordsData || { jobs: [], courses: [] });
        }
      } catch (err) {
        console.error('[DataContext] API sync error:', err.message);
      } finally {
        setDataLoading(false);
      }
    };
    loadAll();
  }, [user, isDemo, isAdmin]);

  const pushLog = (action, resource_type, severity = 'INFO') => {
    setLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        user_email: user?.email || 'demo@trackflow.dev',
        action,
        resource_type,
        severity,
        ip_address: '127.0.0.1',
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  // Jobs CRUD
  const addJob = async (job) => {
    if (isDemo) {
      const newJob = {
        ...job,
        id: `job-${Date.now()}`,
        date_applied: job.date_applied || new Date().toISOString().slice(0, 10),
      };
      setJobs((prev) => [newJob, ...prev]);
      pushLog('JOB_CREATED', 'job');
      return;
    }
    const created = await apiRequest('/api/jobs', { method: 'POST', body: job });
    setJobs((prev) => [created, ...prev]);
  };

  const updateJob = async (id, updates) => {
    if (isDemo) {
      setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, ...updates } : j)));
      pushLog('JOB_UPDATED', 'job');
      return;
    }
    const updated = await apiRequest(`/api/jobs/${id}`, { method: 'PATCH', body: updates });
    setJobs((prev) => prev.map((j) => (j.id === id ? updated : j)));
  };

  const deleteJob = async (id) => {
    if (isDemo) {
      setJobs((prev) => prev.filter((j) => j.id !== id));
      setInterviews((prev) => prev.filter((i) => i.job_id !== id));
      pushLog('JOB_DELETED', 'job', 'WARN');
      return;
    }
    await apiRequest(`/api/jobs/${id}`, { method: 'DELETE' });
    setJobs((prev) => prev.filter((j) => j.id !== id));
    setInterviews((prev) => prev.filter((i) => i.job_id !== id));
  };

  // Interviews CRUD
  const addInterview = async (iv) => {
    if (isDemo) {
      const linkedJob = jobs.find((j) => j.id === iv.job_id);
      const newIv = {
        ...iv,
        id: `int-${Date.now()}`,
        job_title: linkedJob?.title || iv.job_title || 'Unknown Role',
        company: linkedJob?.company || iv.company || 'Unknown Company',
      };
      setInterviews((prev) => [newIv, ...prev]);
      pushLog('INTERVIEW_SCHEDULED', 'interview');
      return;
    }
    const created = await apiRequest('/api/interviews', { method: 'POST', body: iv });
    setInterviews((prev) => [created, ...prev]);
  };

  const deleteInterview = async (id) => {
    if (isDemo) {
      setInterviews((prev) => prev.filter((i) => i.id !== id));
      pushLog('INTERVIEW_REMOVED', 'interview');
      return;
    }
    await apiRequest(`/api/interviews/${id}`, { method: 'DELETE' });
    setInterviews((prev) => prev.filter((i) => i.id !== id));
  };

  // Courses CRUD
  const addCourse = async (course) => {
    if (isDemo) {
      const newCourse = { ...course, id: `crs-${Date.now()}` };
      setCourses((prev) => [newCourse, ...prev]);
      pushLog('COURSE_ADDED', 'course');
      return;
    }
    const created = await apiRequest('/api/courses', { method: 'POST', body: course });
    setCourses((prev) => [created, ...prev]);
  };

  const updateCourse = async (id, updates) => {
    if (isDemo) {
      setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
      pushLog('COURSE_UPDATED', 'course');
      return;
    }
    const updated = await apiRequest(`/api/courses/${id}`, { method: 'PATCH', body: updates });
    setCourses((prev) => prev.map((c) => (c.id === id ? updated : c)));
  };

  const deleteCourse = async (id) => {
    if (isDemo) {
      setCourses((prev) => prev.filter((c) => c.id !== id));
      pushLog('COURSE_DELETED', 'course');
      return;
    }
    await apiRequest(`/api/courses/${id}`, { method: 'DELETE' });
    setCourses((prev) => prev.filter((c) => c.id !== id));
  };

  // Admin User Controls
  const toggleUserStatus = async (id) => {
    const target = adminUsers.find((u) => u.id === id);
    if (!target) return;
    const nextStatus = target.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';

    if (isDemo) {
      setAdminUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status: nextStatus } : u)));
      pushLog(`USER_${nextStatus}`, 'user', nextStatus === 'BLOCKED' ? 'SECURITY' : 'INFO');
      return;
    }
    const updated = await apiRequest(`/api/admin/users/${id}`, {
      method: 'PATCH',
      body: { status: nextStatus },
    });
    setAdminUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
  };

  const changeUserRole = async (id, role) => {
    if (isDemo) {
      setAdminUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
      pushLog(`ROLE_CHANGED_TO_${role}`, 'user', 'SECURITY');
      return;
    }
    const updated = await apiRequest(`/api/admin/users/${id}`, {
      method: 'PATCH',
      body: { role },
    });
    setAdminUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
  };

  const removeUser = async (id) => {
    if (isDemo) {
      setAdminUsers((prev) => prev.filter((u) => u.id !== id));
      pushLog('USER_REMOVED', 'user', 'SECURITY');
      return;
    }
    await apiRequest(`/api/admin/users/${id}`, { method: 'DELETE' });
    setAdminUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const deleteGlobalRecord = async (type, id) => {
    if (isDemo) {
      setGlobalRecords((prev) => ({
        ...prev,
        [type === 'job' ? 'jobs' : 'courses']: prev[type === 'job' ? 'jobs' : 'courses'].filter(
          (item) => item.id !== id
        ),
      }));
      pushLog(`ADMIN_DELETED_${type.toUpperCase()}`, type, 'SECURITY');
      return;
    }
    await apiRequest(`/api/admin/records/${type}/${id}`, { method: 'DELETE' });
    setGlobalRecords((prev) => ({
      ...prev,
      [type === 'job' ? 'jobs' : 'courses']: prev[type === 'job' ? 'jobs' : 'courses'].filter(
        (item) => item.id !== id
      ),
    }));
  };

  return (
    <DataContext.Provider
      value={{
        jobs,
        interviews,
        courses,
        adminUsers,
        logs,
        systemHealth,
        globalRecords,
        dataLoading,
        addJob,
        updateJob,
        deleteJob,
        addInterview,
        deleteInterview,
        addCourse,
        updateCourse,
        deleteCourse,
        toggleUserStatus,
        changeUserRole,
        removeUser,
        deleteGlobalRecord,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
