import type { Department } from '@/features/admin/departments/departmentShared';

/**
 * Shown only while the server address (EXPO_PUBLIC_API_URL) is not set, so the
 * page can be seen without a backend. Names are the ones visible on the web
 * page. Changes made in this mode stay on the phone and are not saved.
 */
const MANAGEMENT_TEXT =
  "The Management department is dedicated to guiding the organization's strategic direction and ensuring " +
  'operational efficiency. Our mission is to foster collaboration, drive innovation, and support the achievement ' +
  'of corporate goals. We prioritize effective leadership and resource management to enhance overall performance.';

export const OFFLINE_DEPARTMENTS: Department[] = [
  {
    _id: 'offline-all',
    departmentName: 'All Departments',
    isAll: true,
    description: 'Applies to every department. Anything added here is shared across all departments.',
  },
  { _id: 'offline-accounts', departmentName: 'Accounts', parentDepartment: 'Corporate', source: 'admin' },
  {
    _id: 'offline-corporate',
    departmentName: 'Corporate',
    parentDepartment: 'NO',
    description: 'Corporate department',
    source: 'master',
  },
  { _id: 'offline-strategy', departmentName: 'Corporate Strategy & Execution', source: 'admin' },
  {
    _id: 'offline-support',
    departmentName: 'Customer Support & Delivery',
    description: 'Customer Support & Delivery department',
    source: 'master',
  },
  {
    _id: 'offline-eg-engineering',
    departmentName: 'e.g. Engineering',
    parentDepartment: 'Corporate Services',
    description: 'Brief description of the department',
    missionsGoals: 'Drive innovation and product excellence',
    purpose: 'Build and maintain core platform',
    source: 'admin',
  },
  {
    _id: 'offline-forest',
    departmentName: 'Forest',
    parentDepartment: 'no',
    description: 'Maintain the forest life',
    missionsGoals: 'To protect Forest',
    purpose: 'naa',
    source: 'admin',
  },
  { _id: 'offline-hcm', departmentName: 'Human Capital Management', source: 'admin' },
  {
    _id: 'offline-hr',
    departmentName: 'Human Resources',
    parentDepartment: 'Corporate',
    description: 'Human Resources department',
    source: 'master',
  },
  {
    _id: 'offline-innovation',
    departmentName: 'Innovation',
    parentDepartment: 'Corporate',
    description: 'Innovation department',
    source: 'master',
  },
  {
    _id: 'offline-managment',
    departmentName: 'Managment',
    parentDepartment: 'no',
    description: MANAGEMENT_TEXT,
    missionsGoals: MANAGEMENT_TEXT,
    purpose: MANAGEMENT_TEXT,
    source: 'admin',
  },
  { _id: 'offline-products', departmentName: 'Products & Innovation', source: 'admin' },
  {
    _id: 'offline-sales',
    departmentName: 'Sales',
    parentDepartment: 'Corporate',
    description: 'Sales department',
    source: 'master',
  },
  { _id: 'offline-support-dept', departmentName: 'Support', source: 'admin' },
  {
    _id: 'offline-tech-science',
    departmentName: 'Technology and Science',
    description:
      'The Technology and Science department is dedicated to advancing innovative solutions and scientific research. ' +
      'We strive to integrate technology across various domains to enhance operational efficiency and drive progress. ' +
      'Our mission is to foster a culture of creativity and collaboration to address complex challenges through ' +
      'scientific inquiry and technological advancement.',
    source: 'admin',
  },
];
