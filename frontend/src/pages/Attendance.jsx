import ComingSoon from './ComingSoon.jsx'

export default function Attendance() {
  return (
    <ComingSoon
      title="Attendance Tracking"
      icon="📅"
      description="Mark attendance, view history, and manage your work hours seamlessly."
      features={[
        { icon: '✅', name: 'Quick Check-in', desc: 'One-click attendance marking' },
        { icon: '🕐', name: 'Work Hours', desc: 'Track in/out times' },
        { icon: '📊', name: 'Monthly Report', desc: 'Attendance summary' },
        { icon: '🏢', name: 'Remote Work', desc: 'Mark WFH days' },
        { icon: '⏰', name: 'Late Arrival', desc: 'View & manage late marks' },
        { icon: '📈', name: 'Analytics', desc: 'Attendance trends' }
      ]}
    />
  )
}
