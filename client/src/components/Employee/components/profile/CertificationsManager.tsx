import React, { useState } from 'react';
import { Certification } from '../../../../types/employee';
import { Plus, X, FileText, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '../../../ui/button';

interface CertificationsManagerProps {
  certifications: Certification[];
  onCertificationsChange: (certifications: Certification[]) => void;
  readOnly?: boolean;
}

export const CertificationsManager: React.FC<CertificationsManagerProps> = ({
  certifications,
  onCertificationsChange,
  readOnly = false
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newCertification, setNewCertification] = useState<Partial<Certification>>({
    name: '',
    issuer: '',
    dateIssued: new Date(),
    verified: false
  });

  const handleAddCertification = () => {
    if (newCertification.name && newCertification.issuer && newCertification.dateIssued) {
      const certification: Certification = {
        _id: Date.now().toString(),
        name: newCertification.name,
        issuer: newCertification.issuer,
        dateIssued: new Date(newCertification.dateIssued),
        expiryDate: newCertification.expiryDate ? new Date(newCertification.expiryDate) : undefined,
        certificateNumber: newCertification.certificateNumber,
        verified: false
      };
      onCertificationsChange([...certifications, certification]);
      setNewCertification({
        name: '',
        issuer: '',
        dateIssued: new Date(),
        verified: false
      });
      setIsAdding(false);
    }
  };

  const handleRemoveCertification = (certId: string) => {
    onCertificationsChange(certifications.filter(cert => cert._id !== certId));
  };

  const handleVerifyCertification = (certId: string) => {
    onCertificationsChange(
      certifications.map(cert =>
        cert._id === certId ? { ...cert, verified: !cert.verified } : cert
      )
    );
  };

  const isExpired = (expiryDate?: Date) => {
    if (!expiryDate) return false;
    return new Date() > new Date(expiryDate);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <FileText className="w-5 h-5 mr-2" />
          Certifications
        </h3>
        {!readOnly && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsAdding(true)}
            disabled={isAdding}
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Certification
          </Button>
        )}
      </div>

      {isAdding && (
        <div className="bg-gray-50 p-4 rounded-lg border">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Certification Name
              </label>
              <input
                type="text"
                value={newCertification.name}
                onChange={(e) => setNewCertification({ ...newCertification, name: e.target.value })}
                placeholder="e.g., PMP, AWS Solutions Architect"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Issuing Organization
              </label>
              <input
                type="text"
                value={newCertification.issuer}
                onChange={(e) => setNewCertification({ ...newCertification, issuer: e.target.value })}
                placeholder="e.g., PMI, Amazon Web Services"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Issue Date
              </label>
              <input
                type="date"
                value={newCertification.dateIssued ? new Date(newCertification.dateIssued).toISOString().split('T')[0] : ''}
                onChange={(e) => setNewCertification({ ...newCertification, dateIssued: new Date(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Expiry Date (Optional)
              </label>
              <input
                type="date"
                value={newCertification.expiryDate ? new Date(newCertification.expiryDate).toISOString().split('T')[0] : ''}
                onChange={(e) => setNewCertification({ ...newCertification, expiryDate: e.target.value ? new Date(e.target.value) : undefined })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Certificate Number (Optional)
              </label>
              <input
                type="text"
                value={newCertification.certificateNumber || ''}
                onChange={(e) => setNewCertification({ ...newCertification, certificateNumber: e.target.value })}
                placeholder="Certificate ID or number"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setIsAdding(false);
                setNewCertification({
                  name: '',
                  issuer: '',
                  dateIssued: new Date(),
                  verified: false
                });
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleAddCertification}
              disabled={!newCertification.name || !newCertification.issuer}
            >
              Add Certification
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {certifications.map((cert) => (
          <div key={cert._id} className="p-4 bg-white border border-gray-200 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h4 className="font-medium text-gray-900">{cert.name}</h4>
                  {cert.verified ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <XCircle className="w-4 h-4 text-gray-400" />
                  )}
                  {cert.expiryDate && isExpired(cert.expiryDate) && (
                    <span className="px-2 py-1 text-xs font-medium text-red-800 bg-red-100 rounded-full">
                      Expired
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-2">Issued by {cert.issuer}</p>
                <div className="flex items-center space-x-4 text-xs text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-3 h-3" />
                    <span>Issued: {formatDate(cert.dateIssued)}</span>
                  </div>
                  {cert.expiryDate && (
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>Expires: {formatDate(cert.expiryDate)}</span>
                    </div>
                  )}
                </div>
                {cert.certificateNumber && (
                  <p className="text-xs text-gray-500 mt-1">
                    Certificate #: {cert.certificateNumber}
                  </p>
                )}
              </div>
              {!readOnly && (
                <div className="flex items-center space-x-2 ml-4">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleVerifyCertification(cert._id!)}
                    className="text-green-600 hover:text-green-700"
                  >
                    {cert.verified ? 'Unverify' : 'Verify'}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleRemoveCertification(cert._id!)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        ))}
        {certifications.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <FileText className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p>No certifications added yet</p>
          </div>
        )}
      </div>
    </div>
  );
};