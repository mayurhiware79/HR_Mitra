import ComingSoon from './ComingSoon.jsx'

export default function UsersManagement() {
  return (
    <ComingSoon
      title="User Management"
      icon="👥"
      description="Manage employee accounts, roles, and permissions from a central dashboard."
      features={[
        { icon: '➕', name: 'Add Users', desc: 'Bulk or individual creation' },
        { icon: '🔐', name: 'Role Assignment', desc: 'HR admin, manager, employee' },
        { icon: '🏢', name: 'Departments', desc: 'Organize by department' },
        { icon: '📧', name: 'Email Invites', desc: 'Send welcome emails' },
        { icon: '🔒', name: 'Deactivate', desc: 'Suspend or remove access' },
        { icon: '📊', name: 'User Analytics', desc: 'Activity & engagement stats' }
      ]}
    />
  )
}
