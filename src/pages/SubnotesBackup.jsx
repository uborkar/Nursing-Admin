import React, { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Eye, Edit, Trash2, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import LoadingSpinner from '../components/LoadingSpinner'
import { useFirebase } from '../contexts/FirebaseContext'

const SubnotesBackup = () => {
  const navigate = useNavigate()
  const { id: alertId } = useParams()
  const { getAlertSubnotes, updateAlertSubnote, deleteAlertSubnote, getAlerts, addAlertSubnote, uploadFile } = useFirebase()

  const [loading, setLoading] = useState(true)
  const [alertMeta, setAlertMeta] = useState(null)
  const [subnotes, setSubnotes] = useState([])

  useEffect(() => {
    load()
  }, [alertId])

  const load = async () => {
    try {
      setLoading(true)
      const [allAlerts, subs] = await Promise.all([
        getAlerts().catch(() => []),
        getAlertSubnotes(alertId).catch(() => [])
      ])
      const found = (allAlerts || []).find(a => a.id === alertId)
      setAlertMeta(found || null)
      setSubnotes(subs || [])
    } catch (e) {
      console.error('Failed to load subnotes:', e)
      toast.error('Failed to load subnotes')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button onClick={() => navigate('/alerts')} className="p-2 hover:bg-gray-100 rounded-lg">
            <ArrowLeft className="h-6 w-6 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Subnotes (Simplified)</h1>
            {alertMeta && (
              <div className="text-sm text-gray-600 truncate max-w-xl">For: {alertMeta.title || alertId}</div>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Subnotes ({subnotes.length})</h3>
        </div>
        <div className="card-body p-0">
          {subnotes.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {subnotes.map(sn => (
                    <tr key={sn.id} className="hover:bg-gray-50">
                      <td className="max-w-xl">
                        <div className="text-gray-900 whitespace-pre-wrap truncate">{sn.message || ''}</div>
                      </td>
                      <td className="text-sm text-gray-600">
                        {sn.createdAt ? (sn.createdAt.toDate ? new Date(sn.createdAt.toDate()).toLocaleDateString() : new Date(sn.createdAt).toLocaleDateString()) : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600">No subnotes yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SubnotesBackup;