import React, { useState } from 'react';
import { EmployeeDocument } from '../../../../types/employee';
import { Plus, X, FileText, Download, Upload, Calendar, AlertTriangle } from 'lucide-react';
import { Button } from '../../../ui/button';

interface DocumentManagerProps {
  documents: EmployeeDocument[];
  onDocumentsChange: (documents: EmployeeDocument[]) => void;
  readOnly?: boolean;
}

export const DocumentManager: React.FC<DocumentManagerProps> = ({
  documents,
  onDocumentsChange,
  readOnly = false
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [newDocument, setNewDocument] = useState<Partial<EmployeeDocument>>({
    name: '',
    type: 'Other',
    uploadDate: new Date()
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setNewDocument(prev => ({
        ...prev,
        name: prev.name || file.name
      }));
    }
  };

  const handleAddDocument = async () => {
    if (newDocument.name && newDocument.type && selectedFile) {
      const mockFileUrl = URL.createObjectURL(selectedFile);

      const document: EmployeeDocument = {
        _id: Date.now().toString(),
        name: newDocument.name,
        type: newDocument.type as EmployeeDocument['type'],
        url: mockFileUrl,
        uploadDate: new Date(newDocument.uploadDate!),
        expiryDate: newDocument.expiryDate ? new Date(newDocument.expiryDate) : undefined
      };

      onDocumentsChange([...documents, document]);
      setNewDocument({
        name: '',
        type: 'Other',
        uploadDate: new Date()
      });
      setSelectedFile(null);
      setIsAdding(false);
    }
  };

  const handleRemoveDocument = (docId: string) => {
    onDocumentsChange(documents.filter(doc => doc._id !== docId));
  };

  const handleDownload = (doc: EmployeeDocument) => {
    const link = document.createElement('a');
    link.href = doc.url;
    link.download = doc.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isExpired = (expiryDate?: Date) => {
    if (!expiryDate) return false;
    return new Date() > new Date(expiryDate);
  };

  const isExpiringSoon = (expiryDate?: Date) => {
    if (!expiryDate) return false;
    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);
    return new Date(expiryDate) <= thirtyDaysFromNow && new Date(expiryDate) > today;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString();
  };

  const getDocumentIcon = (type: EmployeeDocument['type']) => {
    switch (type) {
      case 'Contract': return '📄';
      case 'ID Copy': return '🆔';
      case 'Resume': return '📋';
      case 'Certificate': return '🏆';
      default: return '📁';
    }
  };

  const getTypeColor = (type: EmployeeDocument['type']) => {
    switch (type) {
      case 'Contract': return 'bg-blue-100 text-blue-800';
      case 'ID Copy': return 'bg-green-100 text-green-800';
      case 'Resume': return 'bg-purple-100 text-purple-800';
      case 'Certificate': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <FileText className="w-5 h-5 mr-2" />
          Documents & Files
        </h3>
        {!readOnly && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsAdding(true)}
            disabled={isAdding}
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Document
          </Button>
        )}
      </div>

      {isAdding && (
        <div className="bg-gray-50 p-4 rounded-lg border">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Document Name
              </label>
              <input
                type="text"
                value={newDocument.name}
                onChange={(e) => setNewDocument({ ...newDocument, name: e.target.value })}
                placeholder="Document name or title"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Document Type
              </label>
              <select
                value={newDocument.type}
                onChange={(e) => setNewDocument({ ...newDocument, type: e.target.value as EmployeeDocument['type'] })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              >
                <option value="Contract">Contract</option>
                <option value="ID Copy">ID Copy</option>
                <option value="Resume">Resume</option>
                <option value="Certificate">Certificate</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Upload Date
              </label>
              <input
                type="date"
                value={newDocument.uploadDate ? new Date(newDocument.uploadDate).toISOString().split('T')[0] : ''}
                onChange={(e) => setNewDocument({ ...newDocument, uploadDate: new Date(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Expiry Date (Optional)
              </label>
              <input
                type="date"
                value={newDocument.expiryDate ? new Date(newDocument.expiryDate).toISOString().split('T')[0] : ''}
                onChange={(e) => setNewDocument({ ...newDocument, expiryDate: e.target.value ? new Date(e.target.value) : undefined })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                File Upload
              </label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
                <div className="space-y-1 text-center">
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="flex text-sm text-gray-600">
                    <label className="relative cursor-pointer bg-white rounded-md font-medium text-gray-900 hover:text-gray-700">
                      <span>Upload a file</span>
                      <input
                        type="file"
                        onChange={handleFileChange}
                        className="sr-only"
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
                      />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-gray-500">
                    PDF, DOC, DOCX, JPG, PNG up to 10MB
                  </p>
                  {selectedFile && (
                    <p className="text-sm text-gray-900 font-medium">
                      Selected: {selectedFile.name}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setIsAdding(false);
                setSelectedFile(null);
                setNewDocument({
                  name: '',
                  type: 'Other',
                  uploadDate: new Date()
                });
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleAddDocument}
              disabled={!newDocument.name || !selectedFile}
            >
              Add Document
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {documents.map((document) => (
          <div key={document._id} className="p-4 bg-white border border-gray-200 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3 flex-1">
                <div className="text-2xl">
                  {getDocumentIcon(document.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <h4 className="font-medium text-gray-900 truncate">{document.name}</h4>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(document.type)}`}>
                      {document.type}
                    </span>
                  </div>

                  <div className="flex items-center space-x-4 text-sm text-gray-500 mb-2">
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>Uploaded: {formatDate(document.uploadDate)}</span>
                    </div>
                    {document.expiryDate && (
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>Expires: {formatDate(document.expiryDate)}</span>
                      </div>
                    )}
                  </div>

                  {/* Status indicators */}
                  <div className="flex items-center space-x-2">
                    {document.expiryDate && isExpired(document.expiryDate) && (
                      <div className="flex items-center px-2 py-1 text-xs font-medium text-red-800 bg-red-100 rounded-full">
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        Expired
                      </div>
                    )}
                    {document.expiryDate && isExpiringSoon(document.expiryDate) && !isExpired(document.expiryDate) && (
                      <div className="flex items-center px-2 py-1 text-xs font-medium text-yellow-800 bg-yellow-100 rounded-full">
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        Expires Soon
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 ml-4">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDownload(document)}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <Download className="w-4 h-4" />
                </Button>
                {!readOnly && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleRemoveDocument(document._id!)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
        {documents.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <FileText className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p>No documents uploaded yet</p>
          </div>
        )}
      </div>
    </div>
  );
};