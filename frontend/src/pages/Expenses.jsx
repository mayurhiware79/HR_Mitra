import ComingSoon from './ComingSoon.jsx'

export default function Expenses() {
  return (
    <ComingSoon
      title="Expense Claims"
      icon="💰"
      description="Submit expense claims, attach receipts, and track reimbursement status."
      features={[
        { icon: '📸', name: 'Receipt Upload', desc: 'Photo upload from mobile' },
        { icon: '💵', name: 'Multiple Categories', desc: 'Travel, food, supplies' },
        { icon: '✅', name: 'Approval Flow', desc: 'Manager & finance approval' },
        { icon: '💳', name: 'Reimbursement', desc: 'Direct bank transfer' },
        { icon: '📊', name: 'Expense Reports', desc: 'Monthly summaries' },
        { icon: '🔔', name: 'Status Alerts', desc: 'Real-time notifications' }
      ]}
    />
  )
}
