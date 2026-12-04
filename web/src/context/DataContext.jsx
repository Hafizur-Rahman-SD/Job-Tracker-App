import { createContext, useContext, useState } from 'react';
import {
  INITIAL_DEMO_JOBS,
  INITIAL_DEMO_INTERVIEWS,
  INITIAL_DEMO_COURSES,
  INITIAL_ADMIN_USERS,
  INITIAL_ACTIVITY_LOGS,
} from '../data/demoData';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [jobs, setJobs] = useState(INITIAL_DEMO_JOBS);
  const [interviews, setInterviews] = useState(INITIAL_DEMO_INTERVIEWS);
  const [courses, setCourses] = useState(INITIAL_DEMO_COURSES);
  const [adminUsers, setAdminUsers] = useState(INITIAL_ADMIN_USERS);
  const [logs, setLogs] = useState(INITIAL_ACTIVITY_LOGS);

  const pushLog = (action, resource_type, severity = 'INFO') => {
    setLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        user_email: 'active.session@trackflow.dev',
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
  const addJob = (job) => {
    const newJob = {
      ...job,
      id: `job-${Date.now()}`,
      date_applied: job.date_applied || new Date().toISOString().slice(0, 10),
    };
    setJobs((prev) => [newJob, ...prev]);
    pushLog('JOB_CREATED', 'job');
  };

  const updateJob = (id, updates) => {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, ...updates } : j)));
    pushLog('JOB_UPDATED', 'job');
  };

  const deleteJob = (id) => {
    setJobs((prev) => prev.filter((j) => j.id !== id));
    setInterviews((prev) => prev.filter((i) => i.job_id !== id));
    pushLog('JOB_DELETED', 'job', 'WARN');
  };

  // Interviews CRUD
  const addInterview = (iv) => {
    const linkedJob = jobs.find((j) => j.id === iv.job_id);
    const newIv = {
      ...iv,
      id: `int-${Date.now()}`,
      job_title: linkedJob?.title || iv.job_title || 'Unknown Role',
      company: linkedJob?.company || iv.company || 'Unknown Company',
    };
    setInterviews((prev) => [newIv, ...prev]);
    pushLog('INTERVIEW_SCHEDULED', 'interview');
  };

  const deleteInterview = (id) => {
    setInterviews((prev) => prev.filter((i) => i.id !== id));
    pushLog('INTERVIEW_REMOVED', 'interview');
  };

  // Courses CRUD (from course-track)
  const addCourse = (course) => {
    const newCourse = { ...course, id: `crs-${Date.now()}` };
    setCourses((prev) => [newCourse, ...prev]);
    pushLog('COURSE_ADDED', 'course');
  };

  const updateCourse = (id, updates) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
    pushLog('COURSE_UPDATED', 'course');
  };

  const deleteCourse = (id) => {
    setCourses((prev) => prev.filter((c) => c.id !== id));
    pushLog('COURSE_DELETED', 'course');
  };

  // Admin User Controls
  const toggleUserStatus = (id) => {
    setAdminUsers((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        const nextStatus = u.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
        pushLog(`USER_${nextStatus}`, 'user', nextStatus === 'BLOCKED' ? 'SECURITY' : 'INFO');
        return { ...u, status: nextStatus };
      })
    );
  };

  const changeUserRole = (id, role) => {
    setAdminUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
    pushLog(`ROLE_CHANGED_TO_${role}`, 'user', 'SECURITY');
  };

  const removeUser = (id) => {
    setAdminUsers((prev) => prev.filter((u) => u.id !== id));
    pushLog('USER_REMOVED', 'user', 'SECURITY');
  };

  return (
    <DataContext.Provider
      value={{
        jobs,
        interviews,
        courses,
        adminUsers,
        logs,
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
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
