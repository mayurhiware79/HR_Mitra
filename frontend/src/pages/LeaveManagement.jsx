import ComingSoon from './ComingSoon.jsx'

export default function LeaveManagement() {
  return (
    <ComingSoon
      title="Leave Management"
      icon="🏖️"
      description="Apply for leave, track balances, and manage your time off — all in one place."
      features={[
        { icon: '📅', name: 'Apply for Leave', desc: 'Quick application with calendar' },
        { icon: '📊', name: 'Balance Tracker', desc: 'Real-time leave balances' },
        { icon: '✅', name: 'Approval Workflow', desc: 'Manager approvals & notifications' },
        { icon: '🗓️', name: 'Team Calendar', desc: 'See who\'s out when' },
        { icon: '📧', name: 'Email Notifications', desc: 'Status updates via email' },
        { icon: '📄', name: 'Leave History', desc: 'All past leave records' }
      ]}
    />
  )
}
