import { useLeads } from '../../context/LeadsContext'
import { useToast } from '../../context/ToastContext'
import Modal from '../common/Modal'
import LeadForm from './LeadForm'

export default function AddLeadModal({ open, onClose }) {
  const { leads, addLead } = useLeads()
  const showToast = useToast()

  const handleSubmit = (values) => {
    const lead = addLead(values)
    showToast(`Lead "${lead.name}" added`)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Add new lead">
      {/* Modal unmounts its children when closed, so the form resets every time. */}
      <LeadForm existingLeads={leads} onSubmit={handleSubmit} onCancel={onClose} />
    </Modal>
  )
}
